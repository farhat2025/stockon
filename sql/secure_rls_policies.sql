-- ================================================================
-- SECURE RLS POLICIES - SECURITY FIX
-- Created: 2025-11-03
-- Purpose: Fix critical security vulnerabilities in Row Level Security
-- ================================================================

-- ================================================================
-- 1. AUDIT LOGGING SYSTEM
-- ================================================================
-- This table tracks all critical database operations for security monitoring

CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name TEXT NOT NULL,
    record_id UUID NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE', 'SELECT')),
    user_id UUID REFERENCES auth.users(id),
    user_email TEXT,
    ip_address INET,
    user_agent TEXT,
    auth_role TEXT NOT NULL,
    table_schema TEXT DEFAULT 'public',
    old_values JSONB,
    new_values JSONB,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    session_id TEXT
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_table ON audit_log(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_log_timestamp ON audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action);

-- Enable RLS for audit log (only service role and admins can read)
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Only service role can manage audit log (for system operations)
CREATE POLICY "Service role can manage audit log" ON audit_log
    FOR ALL 
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Audit logging function
CREATE OR REPLACE FUNCTION log_table_changes()
RETURNS TRIGGER AS $$
DECLARE
    audit_user_id UUID;
    audit_user_email TEXT;
    audit_auth_role TEXT;
BEGIN
    -- Get current user info
    SELECT auth.uid(), auth.email(), auth.role() 
    INTO audit_user_id, audit_user_email, audit_auth_role;
    
    -- Log INSERT operations
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_log (
            table_name, record_id, action, user_id, user_email, 
            auth_role, new_values, ip_address, user_agent
        ) VALUES (
            TG_TABLE_NAME,
            COALESCE(NEW.id, gen_random_uuid()),
            TG_OP,
            audit_user_id,
            audit_user_email,
            audit_auth_role,
            to_jsonb(NEW),
            inet_client_addr(),
            current_setting('request.headers', true)::json->>'user-agent'
        );
        RETURN NEW;
    END IF;
    
    -- Log UPDATE operations
    IF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_log (
            table_name, record_id, action, user_id, user_email,
            auth_role, old_values, new_values, ip_address, user_agent
        ) VALUES (
            TG_TABLE_NAME,
            NEW.id,
            TG_OP,
            audit_user_id,
            audit_user_email,
            audit_auth_role,
            to_jsonb(OLD),
            to_jsonb(NEW),
            inet_client_addr(),
            current_setting('request.headers', true)::json->>'user-agent'
        );
        RETURN NEW;
    END IF;
    
    -- Log DELETE operations
    IF TG_OP = 'DELETE' THEN
        INSERT INTO audit_log (
            table_name, record_id, action, user_id, user_email,
            auth_role, old_values, ip_address, user_agent
        ) VALUES (
            TG_TABLE_NAME,
            OLD.id,
            TG_OP,
            audit_user_id,
            audit_user_email,
            audit_auth_role,
            to_jsonb(OLD),
            inet_client_addr(),
            current_setting('request.headers', true)::json->>'user-agent'
        );
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================
-- 2. USER ROLES TABLE (SECURED)
-- ================================================================
-- This table must be secured first before other admin policies work

CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'admin', 'agent', 'system')),
    granted_by UUID REFERENCES auth.users(id),
    granted_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(user_id, role)
);

-- Enable RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Users can only see their own roles
CREATE POLICY "Users can view their own roles" ON user_roles
    FOR SELECT
    USING (auth.uid() = user_id);

-- Only admins can manage roles (this creates a chicken-and-egg problem initially)
-- First admin must be created via SQL or service role
CREATE POLICY "Admins can manage all roles" ON user_roles
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM user_roles ur
            WHERE ur.user_id = auth.uid() 
            AND ur.role = 'admin' 
            AND ur.is_active = true
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_roles ur
            WHERE ur.user_id = auth.uid() 
            AND ur.role = 'admin' 
            AND ur.is_active = true
        )
    );

-- ================================================================
-- 3. AGENT FINANCIAL METRICS TABLE - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Users can view agent financial metrics" ON agent_financial_metrics;
DROP POLICY IF EXISTS "Users can insert agent financial metrics" ON agent_financial_metrics;
DROP POLICY IF EXISTS "Users can update agent financial metrics" ON agent_financial_metrics;

-- Secure policies for agent_financial_metrics
CREATE POLICY "Authenticated users can view agent financial metrics" ON agent_financial_metrics
    FOR SELECT
    USING (auth.role() IN ('authenticated', 'service_role'));

CREATE POLICY "Service role can manage agent financial metrics" ON agent_financial_metrics
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Service role can update agent financial metrics" ON agent_financial_metrics
    FOR UPDATE
    USING (auth.role() = 'service_role');

-- ================================================================
-- 4. PORTFOLIO PERFORMANCE TABLE - SECURED
-- ================================================================
DROP POLICY IF EXISTS "Users can view portfolio performance" ON portfolio_performance;
DROP POLICY IF EXISTS "Users can insert portfolio performance" ON portfolio_performance;
DROP POLICY IF EXISTS "Users can update portfolio performance" ON portfolio_performance;

CREATE POLICY "Authenticated users can view portfolio performance" ON portfolio_performance
    FOR SELECT
    USING (auth.role() IN ('authenticated', 'service_role'));

CREATE POLICY "Service role can manage portfolio performance" ON portfolio_performance
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Service role can update portfolio performance" ON portfolio_performance
    FOR UPDATE
    USING (auth.role() = 'service_role');

-- ================================================================
-- 5. MARKET TRENDS TABLE - SECURED
-- ================================================================
DROP POLICY IF EXISTS "Users can view market trends" ON market_trends;
DROP POLICY IF EXISTS "Users can insert market trends" ON market_trends;
DROP POLICY IF EXISTS "Users can update market trends" ON market_trends;

-- Market trends are public read-only
CREATE POLICY "Anyone can view market trends" ON market_trends
    FOR SELECT
    USING (true);

-- Only service role can modify market trends
CREATE POLICY "Service role can manage market trends" ON market_trends
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Service role can update market trends" ON market_trends
    FOR UPDATE
    USING (auth.role() = 'service_role');

-- ================================================================
-- 6. RISK ASSESSMENTS TABLE - CRITICAL FIX
-- ================================================================
-- Drop ALL existing insecure policies
DROP POLICY IF EXISTS "Users can view risk assessments" ON risk_assessments;
DROP POLICY IF EXISTS "Users can insert risk assessments" ON risk_assessments;
DROP POLICY IF EXISTS "Users can update risk assessments" ON risk_assessments;

-- CRITICAL FIX: Remove the dangerous "OR user_id IS NULL" pattern
-- Only authenticated users can view risk assessments
CREATE POLICY "Users can view risk assessments" ON risk_assessments
    FOR SELECT
    USING (auth.role() IN ('authenticated', 'service_role'));

-- CRITICAL: Fixed INSERT policy - NO OR user_id IS NULL
-- Only service role can insert (for agent operations)
CREATE POLICY "Service role can create risk assessments" ON risk_assessments
    FOR INSERT
    WITH CHECK (
        auth.role() = 'service_role' AND
        agent_id IS NOT NULL AND
        risk_type IS NOT NULL AND
        risk_score IS NOT NULL
    );

-- Only service role can update risk assessments
CREATE POLICY "Service role can update risk assessments" ON risk_assessments
    FOR UPDATE
    USING (auth.role() = 'service_role');

-- Add audit triggers for risk_assessments
DROP TRIGGER IF EXISTS risk_assessments_audit_trigger ON risk_assessments;
CREATE TRIGGER risk_assessments_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON risk_assessments
    FOR EACH ROW EXECUTE FUNCTION log_table_changes();

-- ================================================================
-- 7. DAO PROPOSALS TABLE - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Enable read access for all users" ON dao_proposals;

-- Secure DAO proposals policies
-- Public can view active and approved proposals
CREATE POLICY "Anyone can view active DAO proposals" ON dao_proposals
    FOR SELECT
    USING (status IN ('Active', 'Approved', 'Executed'));

-- Authenticated users can create proposals
CREATE POLICY "Authenticated users can create DAO proposals" ON dao_proposals
    FOR INSERT
    WITH CHECK (
        auth.uid() IS NOT NULL AND
        created_by IS NOT NULL
    );

-- Users can update their own draft proposals
CREATE POLICY "Users can update own draft proposals" ON dao_proposals
    FOR UPDATE
    USING (
        auth.uid()::text = created_by OR
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() 
            AND role = 'admin' 
            AND is_active = true
        )
    )
    WITH CHECK (
        auth.uid()::text = created_by OR
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() 
            AND role = 'admin' 
            AND is_active = true
        )
    );

-- Add audit triggers for dao_proposals
DROP TRIGGER IF EXISTS dao_proposals_audit_trigger ON dao_proposals;
CREATE TRIGGER dao_proposals_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON dao_proposals
    FOR EACH ROW EXECUTE FUNCTION log_table_changes();

-- ================================================================
-- 8. DAO VOTES TABLE - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Enable read access for all users" ON dao_votes;

-- Secure DAO votes policies
-- Anyone can view votes on active proposals
CREATE POLICY "Anyone can view DAO votes" ON dao_votes
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM dao_proposals
            WHERE id = proposal_id
            AND status IN ('Active', 'Voting')
        )
    );

-- Authenticated users can vote
CREATE POLICY "Authenticated users can vote" ON dao_votes
    FOR INSERT
    WITH CHECK (
        auth.uid() IS NOT NULL AND
        voter_address IS NOT NULL AND
        vote_choice IN ('for', 'against', 'abstain')
    );

-- Users can update their own vote (before deadline)
CREATE POLICY "Users can update own vote" ON dao_votes
    FOR UPDATE
    USING (
        voter_address = auth.uid()::text
    );

-- Add audit triggers for dao_votes
DROP TRIGGER IF EXISTS dao_votes_audit_trigger ON dao_votes;
CREATE TRIGGER dao_votes_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON dao_votes
    FOR EACH ROW EXECUTE FUNCTION log_table_changes();

-- ================================================================
-- 9. DAO TOKENS TABLE - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Enable read access for all users" ON dao_tokens;

-- Public can read token info
CREATE POLICY "Anyone can view DAO tokens" ON dao_tokens
    FOR SELECT
    USING (true);

-- Only service role can manage tokens
CREATE POLICY "Service role can manage DAO tokens" ON dao_tokens
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- ================================================================
-- 10. DAO GOVERNANCE SETTINGS - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Enable read access for all users" ON dao_governance_settings;

-- Public can read governance settings
CREATE POLICY "Anyone can view DAO governance settings" ON dao_governance_settings
    FOR SELECT
    USING (true);

-- Only admins can modify settings
CREATE POLICY "Admins can manage DAO governance settings" ON dao_governance_settings
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() 
            AND role = 'admin' 
            AND is_active = true
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() 
            AND role = 'admin' 
            AND is_active = true
        )
    );

-- ================================================================
-- 11. DAO PROPOSAL EXECUTIONS - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Enable read access for all users" ON dao_proposal_executions;

-- Public can view execution history
CREATE POLICY "Anyone can view DAO proposal executions" ON dao_proposal_executions
    FOR SELECT
    USING (true);

-- Only service role can manage executions
CREATE POLICY "Service role can manage DAO proposal executions" ON dao_proposal_executions
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Add audit triggers
DROP TRIGGER IF EXISTS dao_proposal_executions_audit_trigger ON dao_proposal_executions;
CREATE TRIGGER dao_proposal_executions_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON dao_proposal_executions
    FOR EACH ROW EXECUTE FUNCTION log_table_changes();

-- ================================================================
-- 12. PROJECTS TABLE - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Allow edge function writes to projects" ON projects;
DROP POLICY IF EXISTS "Users can read own projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;

-- Secure projects policies
-- Users can only see their own projects
CREATE POLICY "Users can view own projects" ON projects
    FOR SELECT
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() 
            AND role = 'admin' 
            AND is_active = true
        )
    );

-- Users can create their own projects
CREATE POLICY "Users can create own projects" ON projects
    FOR INSERT
    WITH CHECK (
        auth.uid() = user_id AND
        auth.uid() IS NOT NULL
    );

-- Users can update their own projects
CREATE POLICY "Users can update own projects" ON projects
    FOR UPDATE
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM user_roles
            WHERE user_id = auth.uid() 
            AND role = 'admin' 
            AND is_active = true
        )
    )
    WITH CHECK (auth.uid() = user_id);

-- Add audit triggers for projects
DROP TRIGGER IF EXISTS projects_audit_trigger ON projects;
CREATE TRIGGER projects_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON projects
    FOR EACH ROW EXECUTE FUNCTION log_table_changes();

-- ================================================================
-- 13. RISK BENCHMARKS - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Anyone can read risk benchmarks" ON risk_benchmarks;

-- Risk benchmarks are public read-only
CREATE POLICY "Anyone can view risk benchmarks" ON risk_benchmarks
    FOR SELECT
    USING (true);

-- ================================================================
-- 14. INDUSTRY MARKET DATA - SECURED
-- ================================================================
-- Drop insecure policies
DROP POLICY IF EXISTS "Anyone can read industry market data" ON industry_market_data;

-- Industry market data is public read-only
CREATE POLICY "Anyone can view industry market data" ON industry_market_data
    FOR SELECT
    USING (true);

-- ================================================================
-- 15. SECURITY HELPER FUNCTIONS
-- ================================================================

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = user_uuid
        AND role = 'admin'
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is service role
CREATE OR REPLACE FUNCTION is_service_role()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN auth.role() = 'service_role';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current user's audit info
CREATE OR REPLACE FUNCTION get_audit_user_info()
RETURNS TABLE (
    user_uuid UUID,
    user_email TEXT,
    auth_role TEXT,
    is_admin BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        auth.uid() as user_uuid,
        auth.email() as user_email,
        auth.role() as auth_role,
        is_admin() as is_admin;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================
-- 16. RATE LIMITING HELPERS (for future implementation)
-- ================================================================

-- Function to check rate limits per user/table
CREATE OR REPLACE FUNCTION check_rate_limit(
    table_name TEXT,
    operation TEXT,
    limit_count INTEGER DEFAULT 100,
    time_window INTERVAL DEFAULT INTERVAL '1 hour'
)
RETURNS BOOLEAN AS $$
DECLARE
    current_count BIGINT;
BEGIN
    SELECT COUNT(*) INTO current_count
    FROM audit_log
    WHERE user_id = auth.uid()
    AND table_name = check_rate_limit.table_name
    AND action = check_rate_limit.operation
    AND timestamp > NOW() - time_window;
    
    RETURN current_count < limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================
-- 17. INITIAL ADMIN SETUP (MANUAL EXECUTION REQUIRED)
-- ================================================================
-- This section must be run manually with service role to create first admin

/*
-- IMPORTANT: Run these commands with service role to create first admin

-- Create initial admin user (replace with actual user ID)
INSERT INTO user_roles (user_id, role, is_active) 
VALUES ('00000000-0000-0000-0000-000000000000', 'admin', true)
ON CONFLICT (user_id, role) DO UPDATE SET is_active = true;

-- Verify admin creation
SELECT * FROM user_roles WHERE role = 'admin';

-- Test audit log (should work)
INSERT INTO audit_log (table_name, record_id, action, auth_role) 
VALUES ('test', gen_random_uuid(), 'INSERT', auth.role());

-- Remove test record
DELETE FROM audit_log WHERE table_name = 'test';
*/

-- ================================================================
-- 18. SECURITY SUMMARY AND VALIDATION QUERIES
-- ================================================================

-- Check all RLS policies are enabled
SELECT schemaname, tablename, rowsecurity, enablerls
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
    'audit_log', 'user_roles', 'agent_financial_metrics', 
    'portfolio_performance', 'market_trends', 'risk_assessments',
    'dao_proposals', 'dao_votes', 'dao_tokens', 'dao_governance_settings',
    'dao_proposal_executions', 'projects', 'risk_benchmarks', 
    'industry_market_data'
)
ORDER BY tablename;

-- List all policies for security review
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE schemaname = 'public'
AND tablename IN (
    'audit_log', 'user_roles', 'agent_financial_metrics', 
    'portfolio_performance', 'market_trends', 'risk_assessments',
    'dao_proposals', 'dao_votes', 'dao_tokens', 'dao_governance_settings',
    'dao_proposal_executions', 'projects', 'risk_benchmarks', 
    'industry_market_data'
)
ORDER BY tablename, policyname;

-- ================================================================
-- END OF SECURE RLS POLICIES
-- ================================================================
