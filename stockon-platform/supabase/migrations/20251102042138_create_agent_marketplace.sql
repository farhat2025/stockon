-- ================================================================
-- STOCKON Agent Marketplace - Database Migration
-- Created: 2025-11-02 04:21:38
-- Description: Complete database schema for Agent Marketplace
-- ================================================================

-- ================================================================
-- EXTENSIONS
-- ================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ================================================================
-- CUSTOM TYPES
-- ================================================================

-- Agent Status Types
CREATE TYPE agent_status AS ENUM ('LIVE', 'BETA', 'Q1_2026', 'Q2_2026', 'NEEDED');

-- Agent Tier Types
CREATE TYPE agent_tier AS ENUM ('CORE', 'ORCHESTRATOR', 'SPECIALIZED');

-- Risk Level Types
CREATE TYPE risk_level AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- Bounty Status Types
CREATE TYPE bounty_status AS ENUM ('OPEN', 'IN_PROGRESS', 'UNDER_REVIEW', 'COMPLETED', 'CANCELLED');

-- Application Status Types
CREATE TYPE application_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN');

-- Project Status Types
CREATE TYPE project_status AS ENUM ('ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED');

-- Transaction Types
CREATE TYPE transaction_type AS ENUM ('INVESTMENT', 'PROFIT_DISTRIBUTION', 'BOUNTY_PAYMENT', 'REFUND');

-- ================================================================
-- TABLE: agents
-- ================================================================
CREATE TABLE agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Basic Information
    name VARCHAR(255) NOT NULL,
    primary_role VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    key_function TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    
    -- Classification
    status agent_status NOT NULL DEFAULT 'NEEDED',
    tier agent_tier NOT NULL,
    risk_level risk_level NOT NULL DEFAULT 'MEDIUM',
    
    -- Financial Metrics
    funding_goal DECIMAL(15, 2) NOT NULL,
    current_funding DECIMAL(15, 2) NOT NULL DEFAULT 0,
    min_investment DECIMAL(15, 2) NOT NULL DEFAULT 100,
    roi_potential DECIMAL(5, 2), -- Percentage (e.g., 45.2 for 45.2%)
    monthly_revenue DECIMAL(15, 2) DEFAULT 0,
    total_revenue DECIMAL(15, 2) DEFAULT 0,
    
    -- User Metrics
    total_users INTEGER DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    
    -- Investment Details
    investment_share DECIMAL(5, 2) NOT NULL, -- Percentage of revenue shared with investors
    total_investors INTEGER DEFAULT 0,
    
    -- Technical Details
    tech_stack TEXT[], -- Array of technologies
    tags TEXT[], -- Array of tags
    dependencies TEXT[], -- Array of dependent agent IDs or names
    
    -- Media
    icon_url VARCHAR(500),
    demo_url VARCHAR(500),
    documentation_url VARCHAR(500),
    
    -- Bounty Information (if applicable)
    has_bounty BOOLEAN DEFAULT FALSE,
    bounty_title VARCHAR(255),
    bounty_reward DECIMAL(15, 2),
    bounty_deadline TIMESTAMP WITH TIME ZONE,
    bounty_tech_stack TEXT[],
    bounty_requirements TEXT,
    bounty_deliverables TEXT,
    bounty_status bounty_status DEFAULT 'OPEN',
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    -- Constraints
    CONSTRAINT funding_goal_positive CHECK (funding_goal > 0),
    CONSTRAINT current_funding_non_negative CHECK (current_funding >= 0),
    CONSTRAINT current_funding_not_exceed_goal CHECK (current_funding <= funding_goal),
    CONSTRAINT min_investment_positive CHECK (min_investment > 0),
    CONSTRAINT investment_share_valid CHECK (investment_share >= 0 AND investment_share <= 100),
    CONSTRAINT roi_potential_valid CHECK (roi_potential IS NULL OR (roi_potential >= 0 AND roi_potential <= 1000))
);

-- Indexes for agents table
CREATE INDEX idx_agents_status ON agents(status);
CREATE INDEX idx_agents_category ON agents(category);
CREATE INDEX idx_agents_tier ON agents(tier);
CREATE INDEX idx_agents_risk_level ON agents(risk_level);
CREATE INDEX idx_agents_has_bounty ON agents(has_bounty);
CREATE INDEX idx_agents_bounty_status ON agents(bounty_status) WHERE has_bounty = TRUE;
CREATE INDEX idx_agents_created_at ON agents(created_at DESC);
CREATE INDEX idx_agents_funding_progress ON agents((current_funding / funding_goal)) WHERE status = 'NEEDED';

-- ================================================================
-- TABLE: agent_investments
-- ================================================================
CREATE TABLE agent_investments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- References
    agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    investor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Investment Details
    amount DECIMAL(15, 2) NOT NULL,
    shares_percentage DECIMAL(10, 6) NOT NULL, -- Percentage of agent ownership
    
    -- Financial Tracking
    total_profit_received DECIMAL(15, 2) DEFAULT 0,
    last_profit_date TIMESTAMP WITH TIME ZONE,
    
    -- Performance Metrics
    current_value DECIMAL(15, 2), -- Current estimated value
    roi_percentage DECIMAL(10, 2), -- Return on investment percentage
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    invested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT amount_positive CHECK (amount > 0),
    CONSTRAINT shares_percentage_valid CHECK (shares_percentage > 0 AND shares_percentage <= 100),
    CONSTRAINT unique_investor_agent UNIQUE(agent_id, investor_id)
);

-- Indexes for agent_investments table
CREATE INDEX idx_investments_agent ON agent_investments(agent_id);
CREATE INDEX idx_investments_investor ON agent_investments(investor_id);
CREATE INDEX idx_investments_invested_at ON agent_investments(invested_at DESC);
CREATE INDEX idx_investments_active ON agent_investments(is_active) WHERE is_active = TRUE;

-- ================================================================
-- TABLE: bounty_applications
-- ================================================================
CREATE TABLE bounty_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- References
    agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    developer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Application Details
    cover_letter TEXT NOT NULL,
    portfolio_url VARCHAR(500),
    github_url VARCHAR(500),
    estimated_completion_weeks INTEGER NOT NULL,
    
    -- Status Tracking
    status application_status NOT NULL DEFAULT 'PENDING',
    reviewed_at TIMESTAMP WITH TIME ZONE,
    approved_at TIMESTAMP WITH TIME ZONE,
    
    -- Work Progress (if approved)
    progress_percentage INTEGER DEFAULT 0,
    milestones_completed INTEGER DEFAULT 0,
    total_milestones INTEGER,
    
    -- Completion & Payment
    completed_at TIMESTAMP WITH TIME ZONE,
    payment_released BOOLEAN DEFAULT FALSE,
    payment_amount DECIMAL(15, 2),
    payment_date TIMESTAMP WITH TIME ZONE,
    
    -- Vesting Schedule (for token-based rewards)
    vesting_start_date DATE,
    vesting_cliff_months INTEGER,
    vesting_total_months INTEGER,
    tokens_vested DECIMAL(15, 2) DEFAULT 0,
    
    -- Metadata
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT estimated_completion_positive CHECK (estimated_completion_weeks > 0),
    CONSTRAINT progress_percentage_valid CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    CONSTRAINT unique_developer_bounty UNIQUE(agent_id, developer_id)
);

-- Indexes for bounty_applications table
CREATE INDEX idx_applications_agent ON bounty_applications(agent_id);
CREATE INDEX idx_applications_developer ON bounty_applications(developer_id);
CREATE INDEX idx_applications_status ON bounty_applications(status);
CREATE INDEX idx_applications_applied_at ON bounty_applications(applied_at DESC);
CREATE INDEX idx_applications_active_work ON bounty_applications(developer_id, status) 
    WHERE status IN ('APPROVED', 'IN_PROGRESS');

-- ================================================================
-- TABLE: profit_distributions
-- ================================================================
CREATE TABLE profit_distributions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- References
    agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    investment_id UUID NOT NULL REFERENCES agent_investments(id) ON DELETE CASCADE,
    investor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Distribution Details
    amount DECIMAL(15, 2) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Agent Performance for Period
    agent_revenue_for_period DECIMAL(15, 2) NOT NULL,
    investor_share_percentage DECIMAL(10, 6) NOT NULL,
    
    -- Transaction Details
    transaction_id UUID,
    transaction_type transaction_type DEFAULT 'PROFIT_DISTRIBUTION',
    
    -- Status
    is_paid BOOLEAN DEFAULT FALSE,
    paid_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    distributed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT amount_positive CHECK (amount > 0),
    CONSTRAINT period_valid CHECK (period_end > period_start),
    CONSTRAINT agent_revenue_non_negative CHECK (agent_revenue_for_period >= 0)
);

-- Indexes for profit_distributions table
CREATE INDEX idx_distributions_agent ON profit_distributions(agent_id);
CREATE INDEX idx_distributions_investor ON profit_distributions(investor_id);
CREATE INDEX idx_distributions_investment ON profit_distributions(investment_id);
CREATE INDEX idx_distributions_period ON profit_distributions(period_start, period_end);
CREATE INDEX idx_distributions_unpaid ON profit_distributions(is_paid) WHERE is_paid = FALSE;
CREATE INDEX idx_distributions_distributed_at ON profit_distributions(distributed_at DESC);

-- ================================================================
-- TABLE: founder_projects
-- ================================================================
CREATE TABLE founder_projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- References
    founder_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Project Details
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    industry VARCHAR(100),
    target_audience TEXT,
    
    -- Status
    status project_status NOT NULL DEFAULT 'ACTIVE',
    
    -- Agents Configuration
    selected_agents UUID[] DEFAULT '{}', -- Array of agent IDs
    total_agents_used INTEGER DEFAULT 0,
    
    -- Financial Tracking
    total_invested DECIMAL(15, 2) DEFAULT 0,
    monthly_savings DECIMAL(15, 2) DEFAULT 0, -- Savings from using agents vs hiring
    roi_percentage DECIMAL(10, 2) DEFAULT 0,
    
    -- Timeline
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expected_completion_date DATE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT total_invested_non_negative CHECK (total_invested >= 0),
    CONSTRAINT total_agents_used_non_negative CHECK (total_agents_used >= 0)
);

-- Indexes for founder_projects table
CREATE INDEX idx_projects_founder ON founder_projects(founder_id);
CREATE INDEX idx_projects_status ON founder_projects(status);
CREATE INDEX idx_projects_created_at ON founder_projects(created_at DESC);

-- ================================================================
-- FUNCTIONS
-- ================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate funding progress percentage
CREATE OR REPLACE FUNCTION get_funding_progress(agent_id_param UUID)
RETURNS DECIMAL AS $$
DECLARE
    progress DECIMAL;
BEGIN
    SELECT (current_funding / funding_goal * 100)
    INTO progress
    FROM agents
    WHERE id = agent_id_param;
    
    RETURN COALESCE(progress, 0);
END;
$$ LANGUAGE plpgsql;

-- Function to calculate portfolio metrics for an investor
CREATE OR REPLACE FUNCTION get_investor_portfolio_metrics(investor_id_param UUID)
RETURNS TABLE (
    total_invested DECIMAL,
    total_profit DECIMAL,
    total_value DECIMAL,
    average_roi DECIMAL,
    active_investments INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(SUM(amount), 0) as total_invested,
        COALESCE(SUM(total_profit_received), 0) as total_profit,
        COALESCE(SUM(current_value), 0) as total_value,
        COALESCE(AVG(roi_percentage), 0) as average_roi,
        COUNT(*)::INTEGER as active_investments
    FROM agent_investments
    WHERE investor_id = investor_id_param AND is_active = TRUE;
END;
$$ LANGUAGE plpgsql;

-- Function to distribute profits for an agent
CREATE OR REPLACE FUNCTION distribute_agent_profits(
    agent_id_param UUID,
    revenue_amount DECIMAL,
    period_start_param DATE,
    period_end_param DATE
)
RETURNS TABLE (
    investment_id UUID,
    investor_id UUID,
    distribution_amount DECIMAL
) AS $$
DECLARE
    agent_share DECIMAL;
BEGIN
    -- Get the investment share percentage for the agent
    SELECT investment_share INTO agent_share
    FROM agents
    WHERE id = agent_id_param;
    
    -- Create profit distribution records for all investors
    RETURN QUERY
    INSERT INTO profit_distributions (
        agent_id,
        investment_id,
        investor_id,
        amount,
        period_start,
        period_end,
        agent_revenue_for_period,
        investor_share_percentage
    )
    SELECT 
        agent_id_param,
        ai.id,
        ai.investor_id,
        (revenue_amount * agent_share / 100) * (ai.shares_percentage / 100),
        period_start_param,
        period_end_param,
        revenue_amount,
        ai.shares_percentage
    FROM agent_investments ai
    WHERE ai.agent_id = agent_id_param 
      AND ai.is_active = TRUE
    RETURNING investment_id, investor_id, amount;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- TRIGGERS
-- ================================================================

-- Trigger: Update updated_at for agents
CREATE TRIGGER update_agents_updated_at
    BEFORE UPDATE ON agents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger: Update updated_at for agent_investments
CREATE TRIGGER update_investments_updated_at
    BEFORE UPDATE ON agent_investments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger: Update updated_at for bounty_applications
CREATE TRIGGER update_applications_updated_at
    BEFORE UPDATE ON bounty_applications
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger: Update updated_at for founder_projects
CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON founder_projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger: Update agent total_investors count
CREATE OR REPLACE FUNCTION update_agent_investors_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE agents
        SET total_investors = total_investors + 1
        WHERE id = NEW.agent_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE agents
        SET total_investors = total_investors - 1
        WHERE id = OLD.agent_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_agent_investors_count_trigger
    AFTER INSERT OR DELETE ON agent_investments
    FOR EACH ROW
    EXECUTE FUNCTION update_agent_investors_count();

-- Trigger: Update agent current_funding
CREATE OR REPLACE FUNCTION update_agent_funding()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE agents
        SET current_funding = current_funding + NEW.amount
        WHERE id = NEW.agent_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE agents
        SET current_funding = current_funding - OLD.amount
        WHERE id = OLD.agent_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_agent_funding_trigger
    AFTER INSERT OR DELETE ON agent_investments
    FOR EACH ROW
    EXECUTE FUNCTION update_agent_funding();

-- ================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ================================================================

-- Enable RLS on all tables
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bounty_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE profit_distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE founder_projects ENABLE ROW LEVEL SECURITY;

-- ================================================================
-- RLS POLICIES: agents
-- ================================================================

-- Anyone can view live and beta agents
CREATE POLICY "Public agents are viewable by everyone"
    ON agents FOR SELECT
    USING (status IN ('LIVE', 'BETA'));

-- Authenticated users can view all agents
CREATE POLICY "Authenticated users can view all agents"
    ON agents FOR SELECT
    TO authenticated
    USING (true);

-- Only creators can insert agents
CREATE POLICY "Users can create their own agents"
    ON agents FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = created_by);

-- Only creators can update their agents
CREATE POLICY "Users can update their own agents"
    ON agents FOR UPDATE
    TO authenticated
    USING (auth.uid() = created_by)
    WITH CHECK (auth.uid() = created_by);

-- Only creators can delete their agents
CREATE POLICY "Users can delete their own agents"
    ON agents FOR DELETE
    TO authenticated
    USING (auth.uid() = created_by);

-- ================================================================
-- RLS POLICIES: agent_investments
-- ================================================================

-- Users can view their own investments
CREATE POLICY "Users can view their own investments"
    ON agent_investments FOR SELECT
    TO authenticated
    USING (auth.uid() = investor_id);

-- Agent creators can view investments in their agents
CREATE POLICY "Agent creators can view investments in their agents"
    ON agent_investments FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = agent_investments.agent_id
            AND agents.created_by = auth.uid()
        )
    );

-- Users can create investments
CREATE POLICY "Users can create investments"
    ON agent_investments FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = investor_id);

-- Users can update their own investments
CREATE POLICY "Users can update their own investments"
    ON agent_investments FOR UPDATE
    TO authenticated
    USING (auth.uid() = investor_id)
    WITH CHECK (auth.uid() = investor_id);

-- ================================================================
-- RLS POLICIES: bounty_applications
-- ================================================================

-- Developers can view their own applications
CREATE POLICY "Developers can view their own applications"
    ON bounty_applications FOR SELECT
    TO authenticated
    USING (auth.uid() = developer_id);

-- Agent creators can view applications for their agents
CREATE POLICY "Agent creators can view applications for their agents"
    ON bounty_applications FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = bounty_applications.agent_id
            AND agents.created_by = auth.uid()
        )
    );

-- Developers can create applications
CREATE POLICY "Developers can create applications"
    ON bounty_applications FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = developer_id);

-- Developers can update their own applications
CREATE POLICY "Developers can update their own applications"
    ON bounty_applications FOR UPDATE
    TO authenticated
    USING (auth.uid() = developer_id)
    WITH CHECK (auth.uid() = developer_id);

-- Agent creators can update applications (for approval/rejection)
CREATE POLICY "Agent creators can update applications for their agents"
    ON bounty_applications FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = bounty_applications.agent_id
            AND agents.created_by = auth.uid()
        )
    );

-- ================================================================
-- RLS POLICIES: profit_distributions
-- ================================================================

-- Investors can view their own profit distributions
CREATE POLICY "Investors can view their own profit distributions"
    ON profit_distributions FOR SELECT
    TO authenticated
    USING (auth.uid() = investor_id);

-- Agent creators can view distributions for their agents
CREATE POLICY "Agent creators can view distributions for their agents"
    ON profit_distributions FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = profit_distributions.agent_id
            AND agents.created_by = auth.uid()
        )
    );

-- Only system/admin can create profit distributions
-- (In production, this would be handled by a backend service or scheduled function)
CREATE POLICY "System can create profit distributions"
    ON profit_distributions FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM agents
            WHERE agents.id = profit_distributions.agent_id
            AND agents.created_by = auth.uid()
        )
    );

-- ================================================================
-- RLS POLICIES: founder_projects
-- ================================================================

-- Founders can view their own projects
CREATE POLICY "Founders can view their own projects"
    ON founder_projects FOR SELECT
    TO authenticated
    USING (auth.uid() = founder_id);

-- Founders can create projects
CREATE POLICY "Founders can create projects"
    ON founder_projects FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = founder_id);

-- Founders can update their own projects
CREATE POLICY "Founders can update their own projects"
    ON founder_projects FOR UPDATE
    TO authenticated
    USING (auth.uid() = founder_id)
    WITH CHECK (auth.uid() = founder_id);

-- Founders can delete their own projects
CREATE POLICY "Founders can delete their own projects"
    ON founder_projects FOR DELETE
    TO authenticated
    USING (auth.uid() = founder_id);

-- ================================================================
-- VIEWS FOR COMMON QUERIES
-- ================================================================

-- View: Active agents with funding progress
CREATE OR REPLACE VIEW active_agents_with_progress AS
SELECT 
    a.*,
    (a.current_funding / a.funding_goal * 100) as funding_progress_percentage,
    CASE 
        WHEN a.current_funding >= a.funding_goal THEN 'FULLY_FUNDED'
        WHEN a.current_funding >= (a.funding_goal * 0.75) THEN 'ALMOST_FUNDED'
        WHEN a.current_funding >= (a.funding_goal * 0.50) THEN 'HALF_FUNDED'
        ELSE 'SEEKING_FUNDING'
    END as funding_stage
FROM agents a
WHERE a.status IN ('LIVE', 'BETA', 'NEEDED');

-- View: Top performing agents by ROI
CREATE OR REPLACE VIEW top_performing_agents AS
SELECT 
    a.*,
    COALESCE(AVG(ai.roi_percentage), 0) as average_investor_roi,
    COUNT(DISTINCT ai.investor_id) as investor_count
FROM agents a
LEFT JOIN agent_investments ai ON a.id = ai.agent_id AND ai.is_active = TRUE
WHERE a.status = 'LIVE'
GROUP BY a.id
ORDER BY average_investor_roi DESC;

-- ================================================================
-- SAMPLE DATA (Optional - for development/testing)
-- ================================================================

-- Note: Uncomment below to insert sample data for testing
/*
INSERT INTO agents (name, primary_role, description, key_function, category, status, tier, risk_level, 
                   funding_goal, min_investment, investment_share, tech_stack, tags)
VALUES 
('Core Data Pipeline', 'Data Infrastructure', 'Foundation of all AI agent operations', 
 'Manages data ingestion, transformation, and storage', 'Infrastructure', 'LIVE', 'CORE', 'LOW',
 50000, 100, 15, ARRAY['Python', 'PostgreSQL', 'Redis'], ARRAY['infrastructure', 'data', 'core']),
 
('AI Task Router', 'Request Orchestration', 'Intelligently routes tasks to specialized agents',
 'Analyzes requests and delegates to optimal agents', 'Orchestration', 'LIVE', 'ORCHESTRATOR', 'MEDIUM',
 75000, 250, 20, ARRAY['TypeScript', 'Node.js', 'RabbitMQ'], ARRAY['orchestration', 'ai', 'routing']);
*/

-- ================================================================
-- INDEXES FOR PERFORMANCE
-- ================================================================

-- Additional composite indexes for complex queries
CREATE INDEX idx_agents_status_category ON agents(status, category);
CREATE INDEX idx_agents_tier_risk ON agents(tier, risk_level);
CREATE INDEX idx_investments_agent_active ON agent_investments(agent_id, is_active);
CREATE INDEX idx_applications_agent_status ON bounty_applications(agent_id, status);

-- ================================================================
-- COMMENTS (Documentation)
-- ================================================================

COMMENT ON TABLE agents IS 'Core table storing all AI agents in the marketplace';
COMMENT ON TABLE agent_investments IS 'Tracks investor investments in agents';
COMMENT ON TABLE bounty_applications IS 'Developer applications for agent development bounties';
COMMENT ON TABLE profit_distributions IS 'Records of profit distributions to investors';
COMMENT ON TABLE founder_projects IS 'Founder projects utilizing multiple agents';

COMMENT ON COLUMN agents.investment_share IS 'Percentage of revenue shared with investors (0-100)';
COMMENT ON COLUMN agents.roi_potential IS 'Estimated ROI potential as percentage';
COMMENT ON COLUMN agent_investments.shares_percentage IS 'Investors ownership percentage of the agent';
COMMENT ON COLUMN profit_distributions.investor_share_percentage IS 'Percentage of profit allocated to this investor';

-- ================================================================
-- END OF MIGRATION
-- ================================================================
