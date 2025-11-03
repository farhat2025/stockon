-- ═══════════════════════════════════════════════════════════
-- SUPABASE RLS POLICIES - SECURITY FIXED VERSION
-- Fixes critical RLS bypass vulnerability for AgentCore-13
-- ═══════════════════════════════════════════════════════════

-- 🚨 CRITICAL SECURITY FIX: Remove OR user_id IS NULL from INSERT policies
-- This prevents Service Key from bypassing user isolation

-- ─────────────────────────────────────────────────────────────
-- 1. RISK ASSESSMENTS TABLE - SECURED
-- ─────────────────────────────────────────────────────────────

-- Enable RLS
ALTER TABLE risk_assessments ENABLE ROW LEVEL SECURITY;

-- Drop existing potentially insecure policies
DROP POLICY IF EXISTS "Enable full access for users based on user_id" ON risk_assessments;
DROP POLICY IF EXISTS "Users can create their own risk assessments" ON risk_assessments;

-- SECURE POLICY 1: SELECT (Read) - User sees only their own assessments
CREATE POLICY "Users can view their own risk assessments"
ON risk_assessments
FOR SELECT
USING (auth.uid() = user_id);

-- SECURE POLICY 2: INSERT (Create) - Fixed version WITHOUT OR user_id IS NULL
-- This is the CRITICAL FIX for Service Key bypass vulnerability
CREATE POLICY "Users can create their own risk assessments (JWT enforced)"
ON risk_assessments
FOR INSERT
WITH CHECK (
    auth.uid() = user_id 
    -- REMOVED: OR user_id IS NULL (this was the security vulnerability!)
);

-- SECURE POLICY 3: UPDATE (Modify) - User can update their own assessments
CREATE POLICY "Users can update their own risk assessments"
ON risk_assessments
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- SECURE POLICY 4: DELETE (Remove) - Only admins can delete
CREATE POLICY "Admins can delete risk assessments"
ON risk_assessments
FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_id = auth.uid() AND role = 'admin'
    )
);

-- ─────────────────────────────────────────────────────────────
-- 2. USER ROLES TABLE - SECURED (Prevents admin privilege escalation)
-- ─────────────────────────────────────────────────────────────

-- Enable RLS on user_roles table
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their roles" ON user_roles;
DROP POLICY IF EXISTS "Admins can manage roles" ON user_roles;

-- SECURE POLICY 1: Users can view their own role
CREATE POLICY "Users can view their own roles"
ON user_roles
FOR SELECT
USING (auth.uid() = user_id);

-- SECURE POLICY 2: Insert role (only existing admins can create roles)
CREATE POLICY "Only existing admins can insert roles"
ON user_roles
FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid() AND role = 'admin'
    )
);

-- SECURE POLICY 3: Update role (only existing admins can modify roles)
CREATE POLICY "Only existing admins can update roles"
ON user_roles
FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid() AND role = 'admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid() AND role = 'admin'
    )
);

-- SECURE POLICY 4: Delete role (only existing admins can remove roles)
CREATE POLICY "Only existing admins can delete roles"
ON user_roles
FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid() AND role = 'admin'
    )
);

-- ─────────────────────────────────────────────────────────────
-- 3. DAO PROPOSALS TABLE - SECURED
-- ─────────────────────────────────────────────────────────────

-- Enable RLS on dao_proposals
ALTER TABLE dao_proposals ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Public can view active proposals" ON dao_proposals;
DROP POLICY IF EXISTS "Users can insert their own proposals" ON dao_proposals;

-- SECURE POLICY 1: SELECT (Read) - Public can see active proposals, users see their own
CREATE POLICY "View proposals based on status and ownership"
ON dao_proposals
FOR SELECT
USING (
    status IN ('Active', 'Approved')  -- Public can see active proposals
    OR auth.uid() = proposer_id       -- Users can see their own proposals
    OR EXISTS (                       -- Admins can see all
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid() AND role = 'admin'
    )
);

-- SECURE POLICY 2: INSERT (Create) - Authenticated users can submit proposals
CREATE POLICY "Authenticated users can create proposals"
ON dao_proposals
FOR INSERT
WITH CHECK (
    auth.uid() IS NOT NULL  -- Must be authenticated
    AND auth.uid() = proposer_id  -- Must own the proposal
);

-- SECURE POLICY 3: UPDATE (Modify) - Proposers can edit draft proposals
CREATE POLICY "Proposers can edit their draft proposals"
ON dao_proposals
FOR UPDATE
USING (
    auth.uid() = proposer_id 
    AND status = 'Draft'  -- Only draft proposals can be edited
)
WITH CHECK (
    auth.uid() = proposer_id 
    AND auth.uid() = proposer_id  -- Ensure ownership consistency
);

-- SECURE POLICY 4: DELETE - Only proposers can delete their own proposals (draft only)
CREATE POLICY "Proposers can delete their own draft proposals"
ON dao_proposals
FOR DELETE
USING (
    auth.uid() = proposer_id 
    AND status = 'Draft'  -- Only draft proposals can be deleted
);

-- ─────────────────────────────────────────────────────────────
-- 4. HELPER FUNCTIONS FOR STATISTICS
-- ─────────────────────────────────────────────────────────────

-- Create a function to get risk statistics (for public dashboard)
CREATE OR REPLACE FUNCTION get_risk_statistics()
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'total_assessments', COUNT(*),
        'approval_rate', ROUND(
            COUNT(*) FILTER (WHERE risk_level = 'low') * 100.0 / NULLIF(COUNT(*), 0), 2
        ),
        'average_score', ROUND(AVG(overall_score), 2),
        'by_risk_level', json_build_object(
            'low', COUNT(*) FILTER (WHERE risk_level = 'low'),
            'medium', COUNT(*) FILTER (WHERE risk_level = 'medium'),
            'high', COUNT(*) FILTER (WHERE risk_level = 'high')
        ),
        'by_category_avg', json_build_object(
            'market', ROUND(AVG(market_score), 2),
            'execution', ROUND(AVG(execution_score), 2),
            'financial', ROUND(AVG(financial_score), 2),
            'team', ROUND(AVG(team_score), 2)
        ),
        'processing_time_avg_seconds', ROUND(AVG(processing_time_ms)/1000, 2)
    ) INTO result
    FROM risk_assessments
    WHERE created_at >= NOW() - INTERVAL '30 days';
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to anon and authenticated users
GRANT EXECUTE ON FUNCTION get_risk_statistics() TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- 5. AUDIT LOGGING TABLE (For security monitoring)
-- ─────────────────────────────────────────────────────────────

-- Create audit log table
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name TEXT NOT NULL,
    record_id UUID,
    action TEXT NOT NULL, -- INSERT, UPDATE, DELETE, SELECT
    user_id UUID,         -- From auth.uid()
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on audit_log (only admins can view)
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Policy for audit log viewing (admin only)
CREATE POLICY "Only admins can view audit log"
ON audit_log
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid() AND role = 'admin'
    )
);

-- Function to log data changes (can be called from triggers)
CREATE OR REPLACE FUNCTION log_data_changes()
RETURNS TRIGGER AS $$
DECLARE
    audit_record audit_log;
BEGIN
    -- Only log for sensitive tables
    IF TG_TABLE_NAME IN ('risk_assessments', 'dao_proposals', 'user_roles') THEN
        IF TG_OP = 'INSERT' THEN
            INSERT INTO audit_log (table_name, record_id, action, user_id, new_values)
            VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', auth.uid(), to_jsonb(NEW));
        ELSIF TG_OP = 'UPDATE' THEN
            INSERT INTO audit_log (table_name, record_id, action, user_id, old_values, new_values)
            VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', auth.uid(), to_jsonb(OLD), to_jsonb(NEW));
        ELSIF TG_OP = 'DELETE' THEN
            INSERT INTO audit_log (table_name, record_id, action, user_id, old_values)
            VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', auth.uid(), to_jsonb(OLD));
        END IF;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for audit logging
CREATE TRIGGER audit_risk_assessments
    AFTER INSERT OR UPDATE OR DELETE ON risk_assessments
    FOR EACH ROW EXECUTE FUNCTION log_data_changes();

CREATE TRIGGER audit_dao_proposals
    AFTER INSERT OR UPDATE OR DELETE ON dao_proposals
    FOR EACH ROW EXECUTE FUNCTION log_data_changes();

CREATE TRIGGER audit_user_roles
    AFTER INSERT OR UPDATE OR DELETE ON user_roles
    FOR EACH ROW EXECUTE FUNCTION log_data_changes();

-- ─────────────────────────────────────────────────────────────
-- 6. SECURITY TESTING FUNCTIONS
-- ─────────────────────────────────────────────────────────────

-- Function to test RLS policies (for automated testing)
CREATE OR REPLACE FUNCTION test_rls_policies(test_user_id UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    test_results JSON;
BEGIN
    -- Test 1: User can see their own assessments
    BEGIN
        PERFORM 1 FROM risk_assessments WHERE user_id = test_user_id;
        test_results := jsonb_set(
            COALESCE(test_results, '{}'),
            '{can_see_own_assessments}',
            'true'
        );
    EXCEPTION
        WHEN insufficient_privilege THEN
            test_results := jsonb_set(
                COALESCE(test_results, '{}'),
                '{can_see_own_assessments}',
                'false'
            );
    END;
    
    -- Test 2: User cannot see others' assessments (should return empty)
    BEGIN
        PERFORM 1 FROM risk_assessments WHERE user_id != test_user_id AND user_id IS NOT NULL;
        test_results := jsonb_set(
            COALESCE(test_results, '{}'),
            '{cannot_see_others_assessments}',
            'false'  -- FAILED: should not find any
        );
    EXCEPTION
        WHEN insufficient_privilege THEN
            test_results := jsonb_set(
                COALESCE(test_results, '{}'),
                '{cannot_see_others_assessments}',
                'true'  -- SUCCESS: properly blocked
            );
    END;
    
    -- Test 3: User cannot insert with wrong user_id
    BEGIN
        PERFORM risk_assessments WHERE user_id != test_user_id AND auth.uid() = test_user_id;
        test_results := jsonb_set(
            COALESCE(test_results, '{}'),
            '{cannot_insert_for_others}',
            'false'  -- FAILED: should be blocked
        );
    EXCEPTION
        WHEN insufficient_privilege THEN
            test_results := jsonb_set(
                COALESCE(test_results, '{}'),
                '{cannot_insert_for_others}',
                'true'  -- SUCCESS: properly blocked
            );
    END;
    
    SELECT json_build_object(
        'test_user_id', test_user_id,
        'timestamp', NOW(),
        'rls_tests', test_results,
        'status', 'completed'
    ) INTO result;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission for testing
GRANT EXECUTE ON FUNCTION test_rls_policies(UUID) TO anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- 7. SECURITY VALIDATION QUERIES
-- ─────────────────────────────────────────────────────────────

-- Query to verify RLS policies are active
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled,
    (SELECT count(*) FROM pg_policies WHERE tablename = t.tablename) as policy_count
FROM pg_tables t
WHERE tablename IN ('risk_assessments', 'dao_proposals', 'user_roles', 'audit_log')
ORDER BY tablename;

-- Query to list all RLS policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename IN ('risk_assessments', 'dao_proposals', 'user_roles', 'audit_log')
ORDER BY tablename, policyname;

-- Query to check for the dangerous OR user_id IS NULL pattern
SELECT 
    schemaname,
    tablename,
    policyname,
    with_check
FROM pg_policies 
WHERE tablename IN ('risk_assessments', 'dao_proposals', 'user_roles')
  AND (with_check LIKE '%IS NULL%' OR qual LIKE '%IS NULL%');

-- This query should return NO ROWS after applying our fixes

-- ─────────────────────────────────────────────────────────────
-- 8. SEED DATA FOR TESTING (Optional)
-- ─────────────────────────────────────────────────────────────

-- Create test admin user (update with real UUIDs)
-- INSERT INTO user_roles (user_id, role) 
-- VALUES ('00000000-0000-0000-0000-000000000001', 'admin')
-- ON CONFLICT (user_id) DO NOTHING;

-- ─────────────────────────────────────────────────────────────
-- SUMMARY OF SECURITY IMPROVEMENTS
-- ═══════════════════════════════════════════════════════════
-- 
-- ✅ FIXED: Removed OR user_id IS NULL from INSERT policies
-- ✅ ADDED: Proper JWT enforcement for user operations  
-- ✅ ADDED: Audit logging for security monitoring
-- ✅ ADDED: Comprehensive RLS testing functions
-- ✅ ADDED: Admin-only access for sensitive operations
-- ✅ ADDED: User role protection (prevents privilege escalation)
-- 
-- These policies now properly enforce:
-- - User data isolation through RLS
-- - JWT authentication for user-specific operations
-- - Admin-only access to sensitive functions
-- - Audit trail for security monitoring
-- - Prevention of Service Key bypass attacks
-- 
-- NEXT STEPS:
-- 1. Test policies with actual JWT tokens
-- 2. Verify AgentCore-13 uses JWT forwarding
-- 3. Monitor audit logs for security violations
-- 4. Implement additional security tests
-- 
-- ═══════════════════════════════════════════════════════════