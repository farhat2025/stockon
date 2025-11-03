-- ============================================================================
-- INVESTMENT PODS SCHEMA
-- Social Investing Platform for Collective AI Agent Investments
-- ============================================================================

-- Drop existing tables if they exist (in correct order)
DROP TABLE IF EXISTS social_interactions CASCADE;
DROP TABLE IF EXISTS voting_sessions CASCADE;
DROP TABLE IF EXISTS pod_investments CASCADE;
DROP TABLE IF EXISTS pod_members CASCADE;
DROP TABLE IF EXISTS pod_performance CASCADE;
DROP TABLE IF EXISTS investment_pods CASCADE;

-- ============================================================================
-- INVESTMENT PODS TABLE
-- Core table for managing investment groups
-- ============================================================================
CREATE TABLE investment_pods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    creator_id VARCHAR(255) NOT NULL,
    
    -- Pod settings
    pod_type VARCHAR(50) DEFAULT 'public' CHECK (pod_type IN ('public', 'private', 'invite-only')),
    investment_strategy VARCHAR(100), -- 'aggressive', 'moderate', 'conservative', 'balanced', 'custom'
    min_investment_amount DECIMAL(15, 2) DEFAULT 1000.00,
    max_members INTEGER DEFAULT 50,
    
    -- Decision making rules
    voting_threshold DECIMAL(5, 2) DEFAULT 51.00, -- % of votes needed to pass
    voting_period_hours INTEGER DEFAULT 48,
    require_unanimous BOOLEAN DEFAULT FALSE,
    allow_member_proposals BOOLEAN DEFAULT TRUE,
    
    -- Financial metrics
    total_capital DECIMAL(15, 2) DEFAULT 0.00,
    current_value DECIMAL(15, 2) DEFAULT 0.00,
    total_return DECIMAL(10, 2) DEFAULT 0.00, -- percentage
    member_count INTEGER DEFAULT 1,
    
    -- Performance tracking
    sharpe_ratio DECIMAL(10, 4),
    win_rate DECIMAL(5, 2),
    avg_return_per_investment DECIMAL(10, 2),
    total_investments INTEGER DEFAULT 0,
    successful_investments INTEGER DEFAULT 0,
    
    -- Social features
    is_featured BOOLEAN DEFAULT FALSE,
    leaderboard_rank INTEGER,
    achievement_badges JSONB DEFAULT '[]',
    social_score INTEGER DEFAULT 0, -- engagement metric
    
    -- Status
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed', 'archived')),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for investment_pods
CREATE INDEX idx_pods_creator ON investment_pods(creator_id);
CREATE INDEX idx_pods_type ON investment_pods(pod_type);
CREATE INDEX idx_pods_status ON investment_pods(status);
CREATE INDEX idx_pods_featured ON investment_pods(is_featured);
CREATE INDEX idx_pods_rank ON investment_pods(leaderboard_rank);
CREATE INDEX idx_pods_strategy ON investment_pods(investment_strategy);

-- ============================================================================
-- POD MEMBERS TABLE
-- Track membership and individual member performance
-- ============================================================================
CREATE TABLE pod_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL,
    username VARCHAR(255),
    
    -- Membership details
    role VARCHAR(50) DEFAULT 'member' CHECK (role IN ('creator', 'admin', 'member', 'pending')),
    investment_amount DECIMAL(15, 2) DEFAULT 0.00,
    ownership_percentage DECIMAL(5, 2) DEFAULT 0.00,
    
    -- Performance metrics
    personal_return DECIMAL(10, 2) DEFAULT 0.00,
    votes_cast INTEGER DEFAULT 0,
    proposals_submitted INTEGER DEFAULT 0,
    engagement_score INTEGER DEFAULT 0,
    
    -- Status
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'pending', 'inactive', 'removed')),
    invited_by VARCHAR(255),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    left_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(pod_id, user_id)
);

-- Indexes for pod_members
CREATE INDEX idx_members_pod ON pod_members(pod_id);
CREATE INDEX idx_members_user ON pod_members(user_id);
CREATE INDEX idx_members_role ON pod_members(role);
CREATE INDEX idx_members_status ON pod_members(status);

-- ============================================================================
-- POD INVESTMENTS TABLE
-- Track collective investments made by pods
-- ============================================================================
CREATE TABLE pod_investments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    
    -- Investment details
    agent_id VARCHAR(255), -- reference to AI agent
    agent_name VARCHAR(255),
    investment_type VARCHAR(100), -- 'ai_agent', 'bundle', 'portfolio'
    
    -- Financial details
    investment_amount DECIMAL(15, 2) NOT NULL,
    current_value DECIMAL(15, 2),
    return_amount DECIMAL(15, 2) DEFAULT 0.00,
    return_percentage DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Investment metadata
    proposed_by VARCHAR(255),
    voting_session_id UUID,
    votes_for INTEGER DEFAULT 0,
    votes_against INTEGER DEFAULT 0,
    total_votes INTEGER DEFAULT 0,
    
    -- Performance tracking
    performance_score DECIMAL(5, 2),
    roi DECIMAL(10, 2),
    time_held_days INTEGER,
    
    -- Status
    status VARCHAR(50) DEFAULT 'proposed' CHECK (status IN ('proposed', 'voting', 'approved', 'rejected', 'active', 'closed', 'exited')),
    
    invested_at TIMESTAMP WITH TIME ZONE,
    exited_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for pod_investments
CREATE INDEX idx_investments_pod ON pod_investments(pod_id);
CREATE INDEX idx_investments_agent ON pod_investments(agent_id);
CREATE INDEX idx_investments_status ON pod_investments(status);
CREATE INDEX idx_investments_proposed_by ON pod_investments(proposed_by);
CREATE INDEX idx_investments_voting_session ON pod_investments(voting_session_id);

-- ============================================================================
-- VOTING SESSIONS TABLE
-- Manage collective decision making for investment proposals
-- ============================================================================
CREATE TABLE voting_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    investment_id UUID REFERENCES pod_investments(id) ON DELETE CASCADE,
    
    -- Voting details
    proposal_title VARCHAR(500) NOT NULL,
    proposal_description TEXT,
    proposal_type VARCHAR(100) DEFAULT 'investment' CHECK (proposal_type IN ('investment', 'exit', 'rule_change', 'member_action', 'other')),
    proposed_by VARCHAR(255) NOT NULL,
    
    -- Vote counts
    votes_for INTEGER DEFAULT 0,
    votes_against INTEGER DEFAULT 0,
    votes_abstain INTEGER DEFAULT 0,
    total_eligible_voters INTEGER DEFAULT 0,
    
    -- Voting rules
    threshold_percentage DECIMAL(5, 2),
    requires_unanimous BOOLEAN DEFAULT FALSE,
    
    -- Voter tracking
    voters JSONB DEFAULT '[]', -- [{user_id, vote, timestamp, comment}]
    
    -- Status and timing
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'passed', 'rejected', 'cancelled', 'expired')),
    result VARCHAR(50), -- 'approved', 'rejected', 'cancelled'
    
    starts_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ends_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for voting_sessions
CREATE INDEX idx_voting_pod ON voting_sessions(pod_id);
CREATE INDEX idx_voting_investment ON voting_sessions(investment_id);
CREATE INDEX idx_voting_proposed_by ON voting_sessions(proposed_by);
CREATE INDEX idx_voting_status ON voting_sessions(status);
CREATE INDEX idx_voting_ends_at ON voting_sessions(ends_at);

-- ============================================================================
-- SOCIAL INTERACTIONS TABLE
-- Track discussions, recommendations, and social engagement
-- ============================================================================
CREATE TABLE social_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    
    -- Interaction details
    interaction_type VARCHAR(100) NOT NULL CHECK (interaction_type IN ('discussion', 'comment', 'recommendation', 'share', 'like', 'achievement', 'announcement')),
    user_id VARCHAR(255) NOT NULL,
    username VARCHAR(255),
    
    -- Content
    title VARCHAR(500),
    content TEXT,
    metadata JSONB DEFAULT '{}', -- flexible storage for additional data
    
    -- Related entities
    related_investment_id UUID REFERENCES pod_investments(id) ON DELETE CASCADE,
    related_voting_id UUID REFERENCES voting_sessions(id) ON DELETE CASCADE,
    parent_interaction_id UUID REFERENCES social_interactions(id) ON DELETE CASCADE, -- for comments/replies
    
    -- Engagement metrics
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    shares_count INTEGER DEFAULT 0,
    
    -- Status
    is_pinned BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for social_interactions
CREATE INDEX idx_interactions_pod ON social_interactions(pod_id);
CREATE INDEX idx_interactions_user ON social_interactions(user_id);
CREATE INDEX idx_interactions_type ON social_interactions(interaction_type);
CREATE INDEX idx_interactions_investment ON social_interactions(related_investment_id);
CREATE INDEX idx_interactions_voting ON social_interactions(related_voting_id);
CREATE INDEX idx_interactions_parent ON social_interactions(parent_interaction_id);
CREATE INDEX idx_interactions_pinned ON social_interactions(is_pinned);
CREATE INDEX idx_interactions_created ON social_interactions(created_at DESC);

-- ============================================================================
-- POD PERFORMANCE TABLE
-- Historical performance tracking for leaderboards and analytics
-- ============================================================================
CREATE TABLE pod_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id UUID NOT NULL REFERENCES investment_pods(id) ON DELETE CASCADE,
    
    -- Time period
    period_type VARCHAR(50) NOT NULL CHECK (period_type IN ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Financial metrics
    starting_value DECIMAL(15, 2),
    ending_value DECIMAL(15, 2),
    net_change DECIMAL(15, 2),
    percentage_return DECIMAL(10, 2),
    
    -- Performance metrics
    sharpe_ratio DECIMAL(10, 4),
    volatility DECIMAL(10, 4),
    max_drawdown DECIMAL(10, 2),
    win_rate DECIMAL(5, 2),
    
    -- Activity metrics
    new_investments INTEGER DEFAULT 0,
    closed_investments INTEGER DEFAULT 0,
    voting_sessions_held INTEGER DEFAULT 0,
    new_members INTEGER DEFAULT 0,
    social_interactions INTEGER DEFAULT 0,
    
    -- Ranking
    category_rank INTEGER,
    overall_rank INTEGER,
    percentile DECIMAL(5, 2),
    
    -- Achievements
    achievements_earned JSONB DEFAULT '[]',
    milestones_reached JSONB DEFAULT '[]',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(pod_id, period_type, period_start)
);

-- Indexes for pod_performance
CREATE INDEX idx_performance_pod ON pod_performance(pod_id);
CREATE INDEX idx_performance_period ON pod_performance(period_type, period_start DESC);
CREATE INDEX idx_performance_rank ON pod_performance(overall_rank);

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to update pod metrics
CREATE OR REPLACE FUNCTION update_pod_metrics()
RETURNS TRIGGER AS $$
BEGIN
    -- Update member count
    UPDATE investment_pods
    SET member_count = (
        SELECT COUNT(*)
        FROM pod_members
        WHERE pod_id = NEW.pod_id AND status = 'active'
    ),
    updated_at = NOW()
    WHERE id = NEW.pod_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate ownership percentages
CREATE OR REPLACE FUNCTION calculate_ownership_percentages(p_pod_id UUID)
RETURNS VOID AS $$
DECLARE
    total_investment DECIMAL(15, 2);
BEGIN
    -- Get total investment
    SELECT SUM(investment_amount)
    INTO total_investment
    FROM pod_members
    WHERE pod_id = p_pod_id AND status = 'active';
    
    -- Update ownership percentages
    IF total_investment > 0 THEN
        UPDATE pod_members
        SET ownership_percentage = (investment_amount / total_investment) * 100,
            updated_at = NOW()
        WHERE pod_id = p_pod_id AND status = 'active';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to update leaderboard rankings
CREATE OR REPLACE FUNCTION update_leaderboard_rankings()
RETURNS VOID AS $$
BEGIN
    -- Update rankings based on total return
    WITH ranked_pods AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY total_return DESC, current_value DESC) as rank
        FROM investment_pods
        WHERE status = 'active'
    )
    UPDATE investment_pods p
    SET leaderboard_rank = r.rank,
        updated_at = NOW()
    FROM ranked_pods r
    WHERE p.id = r.id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger to update pod metrics when members change
CREATE TRIGGER trigger_update_pod_metrics
AFTER INSERT OR UPDATE ON pod_members
FOR EACH ROW
EXECUTE FUNCTION update_pod_metrics();

-- Trigger to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pods_updated_at BEFORE UPDATE ON investment_pods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON pod_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_investments_updated_at BEFORE UPDATE ON pod_investments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_voting_updated_at BEFORE UPDATE ON voting_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_interactions_updated_at BEFORE UPDATE ON social_interactions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SAMPLE DATA FOR TESTING
-- ============================================================================

-- Insert sample investment pods
INSERT INTO investment_pods (name, description, creator_id, pod_type, investment_strategy, min_investment_amount, max_members, total_capital, current_value, total_return, member_count, sharpe_ratio, win_rate, avg_return_per_investment, total_investments, successful_investments, is_featured, leaderboard_rank, social_score, status) VALUES
('AI Pioneers Pod', 'Early adopters investing in cutting-edge AI agents with high growth potential. Focus on innovation and disruption.', 'user_001', 'public', 'aggressive', 5000.00, 20, 150000.00, 195000.00, 30.00, 8, 2.45, 75.00, 12.50, 20, 15, TRUE, 1, 950, 'active'),
('Steady Growth Alliance', 'Conservative investors seeking stable returns through proven AI agents. Risk-averse strategy with focus on consistency.', 'user_002', 'public', 'conservative', 2000.00, 50, 280000.00, 322000.00, 15.00, 15, 1.85, 85.00, 6.30, 35, 30, TRUE, 2, 720, 'active'),
('Tech Titans Collective', 'Mid-sized pod focusing on B2B AI agents serving enterprise clients. Balanced risk-reward approach.', 'user_003', 'private', 'balanced', 10000.00, 10, 95000.00, 109250.00, 15.00, 7, 2.10, 78.00, 8.90, 15, 12, TRUE, 3, 650, 'active'),
('Niche Masters Pod', 'Specialized pod targeting AI agents in healthcare, finance, and legal verticals. Deep domain expertise.', 'user_004', 'invite-only', 'moderate', 3000.00, 30, 72000.00, 79920.00, 11.00, 12, 1.65, 70.00, 5.50, 18, 13, FALSE, 8, 480, 'active'),
('Moon Shot Investors', 'High-risk, high-reward pod investing in experimental and unproven AI agents. For experienced investors only.', 'user_005', 'public', 'aggressive', 1000.00, 100, 45000.00, 53100.00, 18.00, 25, 1.95, 65.00, 15.20, 12, 8, FALSE, 5, 820, 'active');

-- Insert pod members
INSERT INTO pod_members (pod_id, user_id, username, role, investment_amount, ownership_percentage, personal_return, votes_cast, proposals_submitted, engagement_score, status) VALUES
-- AI Pioneers Pod members
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'user_001', 'Sarah_Tech', 'creator', 30000.00, 20.00, 32.00, 18, 8, 95, 'active'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'user_006', 'Mike_Investor', 'admin', 25000.00, 16.67, 28.50, 16, 4, 82, 'active'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'user_007', 'Alice_Ventures', 'member', 20000.00, 13.33, 31.20, 14, 3, 76, 'active'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'user_008', 'Bob_Capital', 'member', 15000.00, 10.00, 29.00, 12, 2, 68, 'active'),

-- Steady Growth Alliance members
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'user_002', 'David_Stable', 'creator', 40000.00, 14.29, 16.00, 32, 12, 88, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'user_009', 'Emily_Safe', 'admin', 35000.00, 12.50, 14.80, 30, 8, 85, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'user_010', 'Frank_Conservative', 'member', 25000.00, 8.93, 15.50, 28, 5, 72, 'active'),

-- Tech Titans Collective members
((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'), 'user_003', 'Grace_Enterprise', 'creator', 25000.00, 26.32, 17.00, 14, 6, 90, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'), 'user_011', 'Henry_B2B', 'admin', 20000.00, 21.05, 15.50, 12, 4, 78, 'active'),

-- Niche Masters Pod members
((SELECT id FROM investment_pods WHERE name = 'Niche Masters Pod'), 'user_004', 'Irene_Healthcare', 'creator', 15000.00, 20.83, 12.50, 16, 7, 85, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Niche Masters Pod'), 'user_012', 'Jack_Finance', 'member', 12000.00, 16.67, 11.00, 14, 3, 70, 'active'),

-- Moon Shot Investors members
((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'), 'user_005', 'Kate_Risky', 'creator', 10000.00, 22.22, 22.00, 10, 5, 75, 'active'),
((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'), 'user_013', 'Leo_Crypto', 'member', 8000.00, 17.78, 16.50, 8, 2, 62, 'active');

-- Insert pod investments
INSERT INTO pod_investments (pod_id, agent_id, agent_name, investment_type, investment_amount, current_value, return_amount, return_percentage, proposed_by, votes_for, votes_against, total_votes, performance_score, roi, time_held_days, status, invested_at) VALUES
-- AI Pioneers Pod investments
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'agent_101', 'CodeCraft AI', 'ai_agent', 25000.00, 35000.00, 10000.00, 40.00, 'user_001', 7, 1, 8, 92.5, 40.00, 45, 'active', NOW() - INTERVAL '45 days'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'agent_102', 'DataMind Pro', 'ai_agent', 30000.00, 36000.00, 6000.00, 20.00, 'user_006', 8, 0, 8, 88.0, 20.00, 60, 'active', NOW() - INTERVAL '60 days'),
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'agent_103', 'ContentGen Suite', 'ai_agent', 20000.00, 22000.00, 2000.00, 10.00, 'user_007', 6, 2, 8, 75.5, 10.00, 30, 'active', NOW() - INTERVAL '30 days'),

-- Steady Growth Alliance investments
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'agent_201', 'SteadyBot Assistant', 'ai_agent', 35000.00, 40250.00, 5250.00, 15.00, 'user_002', 14, 1, 15, 85.0, 15.00, 90, 'active', NOW() - INTERVAL '90 days'),
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'agent_202', 'SafeChat AI', 'ai_agent', 40000.00, 45200.00, 5200.00, 13.00, 'user_009', 13, 2, 15, 82.5, 13.00, 75, 'active', NOW() - INTERVAL '75 days'),

-- Tech Titans Collective investments
((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'), 'agent_301', 'Enterprise Analyzer', 'ai_agent', 45000.00, 52650.00, 7650.00, 17.00, 'user_003', 6, 1, 7, 89.0, 17.00, 55, 'active', NOW() - INTERVAL '55 days'),

-- Moon Shot Investors investments
((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'), 'agent_501', 'Experimental AI X', 'ai_agent', 15000.00, 21000.00, 6000.00, 40.00, 'user_005', 18, 7, 25, 78.5, 40.00, 25, 'active', NOW() - INTERVAL '25 days');

-- Insert voting sessions
INSERT INTO voting_sessions (pod_id, investment_id, proposal_title, proposal_description, proposal_type, proposed_by, votes_for, votes_against, votes_abstain, total_eligible_voters, threshold_percentage, status, result, starts_at, ends_at) VALUES
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 
 (SELECT id FROM pod_investments WHERE agent_name = 'CodeCraft AI'),
 'Invest $25K in CodeCraft AI',
 'High-growth opportunity in code generation space. Strong traction with 500+ users and $15K MRR.',
 'investment',
 'user_001',
 7, 1, 0, 8, 51.00, 'passed', 'approved',
 NOW() - INTERVAL '47 days',
 NOW() - INTERVAL '45 days'),

((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'),
 (SELECT id FROM pod_investments WHERE agent_name = 'SteadyBot Assistant'),
 'Invest $35K in SteadyBot Assistant',
 'Conservative play with proven track record. 2 years in market, consistent 15% annual returns.',
 'investment',
 'user_002',
 14, 1, 0, 15, 51.00, 'passed', 'approved',
 NOW() - INTERVAL '92 days',
 NOW() - INTERVAL '90 days'),

((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'),
 (SELECT id FROM pod_investments WHERE agent_name = 'Experimental AI X'),
 'Invest $15K in Experimental AI X',
 'High-risk experimental agent using novel architecture. Could 10x or fail completely.',
 'investment',
 'user_005',
 18, 7, 0, 25, 51.00, 'passed', 'approved',
 NOW() - INTERVAL '27 days',
 NOW() - INTERVAL '25 days');

-- Insert social interactions
INSERT INTO social_interactions (pod_id, interaction_type, user_id, username, title, content, related_investment_id, likes_count, comments_count, is_pinned) VALUES
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 
 'discussion', 
 'user_001', 
 'Sarah_Tech',
 'CodeCraft AI showing strong momentum!',
 'Just reviewed the latest metrics - CodeCraft AI is exceeding projections. User growth up 35% this month. Great pick team! 🚀',
 (SELECT id FROM pod_investments WHERE agent_name = 'CodeCraft AI'),
 12, 5, TRUE),

((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'),
 'recommendation',
 'user_006',
 'Mike_Investor',
 'New opportunity: Vision AI Pro',
 'Found an interesting AI agent in computer vision space. Revenue growing 20% MoM. Should we evaluate for next investment?',
 NULL,
 8, 3, FALSE),

((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'),
 'announcement',
 'user_002',
 'David_Stable',
 'Q4 2025 Performance Update',
 'Steady Growth Alliance has achieved 15% returns this quarter. All our investments are performing within expected ranges. Well done everyone!',
 NULL,
 25, 8, TRUE),

((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'),
 'discussion',
 'user_003',
 'Grace_Enterprise',
 'Enterprise Analyzer hitting enterprise goals',
 'Our investment in Enterprise Analyzer is paying off. Just signed 3 new Fortune 500 clients. Revenue up 40%.',
 (SELECT id FROM pod_investments WHERE agent_name = 'Enterprise Analyzer'),
 15, 6, TRUE),

((SELECT id FROM investment_pods WHERE name = 'Moon Shot Investors'),
 'share',
 'user_005',
 'Kate_Risky',
 'We made it to top 5 pods!',
 'Moon Shot Investors jumped from rank #12 to #5 this week. Our risk is paying off! 💎🙌',
 NULL,
 32, 12, FALSE);

-- Insert performance history
INSERT INTO pod_performance (pod_id, period_type, period_start, period_end, starting_value, ending_value, net_change, percentage_return, sharpe_ratio, volatility, max_drawdown, win_rate, new_investments, closed_investments, voting_sessions_held, new_members, social_interactions, category_rank, overall_rank, percentile) VALUES
-- AI Pioneers Pod - Monthly performance
((SELECT id FROM investment_pods WHERE name = 'AI Pioneers Pod'), 'monthly', NOW() - INTERVAL '30 days', NOW(), 150000.00, 195000.00, 45000.00, 30.00, 2.45, 0.18, -5.20, 75.00, 3, 0, 3, 2, 15, 1, 1, 99.5),

-- Steady Growth Alliance - Monthly performance
((SELECT id FROM investment_pods WHERE name = 'Steady Growth Alliance'), 'monthly', NOW() - INTERVAL '30 days', NOW(), 280000.00, 322000.00, 42000.00, 15.00, 1.85, 0.08, -2.10, 85.00, 2, 1, 2, 3, 12, 1, 2, 98.0),

-- Tech Titans Collective - Monthly performance
((SELECT id FROM investment_pods WHERE name = 'Tech Titans Collective'), 'monthly', NOW() - INTERVAL '30 days', NOW(), 95000.00, 109250.00, 14250.00, 15.00, 2.10, 0.12, -3.50, 78.00, 1, 0, 1, 1, 8, 2, 3, 95.5);

-- Update leaderboard rankings
SELECT update_leaderboard_rankings();

-- ============================================================================
-- GRANTS (Enable RLS in production)
-- ============================================================================

-- Grant basic access (configure RLS policies in production)
-- ALTER TABLE investment_pods ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE pod_members ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE pod_investments ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE voting_sessions ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE social_interactions ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE pod_performance ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- SCHEMA COMPLETE
-- Total Tables: 6 (investment_pods, pod_members, pod_investments, voting_sessions, social_interactions, pod_performance)
-- Total Functions: 4 (update_pod_metrics, calculate_ownership_percentages, update_leaderboard_rankings, update_updated_at_column)
-- Total Triggers: 6 (update metrics and timestamps)
-- Sample Data: 5 pods, 13 members, 7 investments, 3 voting sessions, 5 social interactions, 3 performance records
-- ============================================================================
