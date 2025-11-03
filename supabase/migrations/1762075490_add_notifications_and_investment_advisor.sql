-- Migration: add_notifications_and_investment_advisor
-- Created at: 1762075490

-- Migration: Add notifications and investment advisor tables
-- Created: 2025-11-02

-- ==========================================
-- Table 1: Real-Time Notifications
-- ==========================================
CREATE TABLE IF NOT EXISTS real_time_notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    agent_id TEXT NOT NULL,
    notification_type TEXT NOT NULL CHECK (notification_type IN ('info', 'success', 'warning', 'alert', 'recommendation')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}'::jsonb,
    priority INTEGER DEFAULT 0 CHECK (priority BETWEEN 0 AND 10),
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON real_time_notifications(user_id);
CREATE INDEX idx_notifications_agent_id ON real_time_notifications(agent_id);
CREATE INDEX idx_notifications_type ON real_time_notifications(notification_type);
CREATE INDEX idx_notifications_is_read ON real_time_notifications(is_read);
CREATE INDEX idx_notifications_created_at ON real_time_notifications(created_at DESC);
CREATE INDEX idx_notifications_priority ON real_time_notifications(priority DESC);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE real_time_notifications;

-- ==========================================
-- Table 2: Investment Advisor Profiles
-- ==========================================
CREATE TABLE IF NOT EXISTS investment_advisor_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE,
    risk_tolerance TEXT NOT NULL CHECK (risk_tolerance IN ('conservative', 'moderate', 'aggressive')),
    investment_goals TEXT[] NOT NULL,
    time_horizon INTEGER NOT NULL CHECK (time_horizon > 0),
    portfolio_size NUMERIC(15, 2) DEFAULT 0,
    preferred_sectors TEXT[] DEFAULT ARRAY[]::TEXT[],
    excluded_sectors TEXT[] DEFAULT ARRAY[]::TEXT[],
    preferences JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_advisor_profiles_user_id ON investment_advisor_profiles(user_id);
CREATE INDEX idx_advisor_profiles_risk_tolerance ON investment_advisor_profiles(risk_tolerance);

-- ==========================================
-- Table 3: Investment Recommendations
-- ==========================================
CREATE TABLE IF NOT EXISTS investment_recommendations (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    agent_id TEXT DEFAULT 'agent-16-investment-advisor',
    recommendation_type TEXT NOT NULL CHECK (recommendation_type IN ('buy', 'sell', 'hold', 'rebalance')),
    asset_type TEXT NOT NULL,
    asset_name TEXT NOT NULL,
    asset_symbol TEXT,
    recommended_allocation NUMERIC(5, 2) CHECK (recommended_allocation BETWEEN 0 AND 100),
    current_price NUMERIC(15, 2),
    target_price NUMERIC(15, 2),
    reasoning TEXT NOT NULL,
    confidence_score NUMERIC(3, 2) CHECK (confidence_score BETWEEN 0 AND 1),
    risk_score NUMERIC(3, 2) CHECK (risk_score BETWEEN 0 AND 1),
    expected_return NUMERIC(5, 2),
    time_horizon INTEGER,
    metadata JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_recommendations_user_id ON investment_recommendations(user_id);
CREATE INDEX idx_recommendations_agent_id ON investment_recommendations(agent_id);
CREATE INDEX idx_recommendations_type ON investment_recommendations(recommendation_type);
CREATE INDEX idx_recommendations_asset_symbol ON investment_recommendations(asset_symbol);
CREATE INDEX idx_recommendations_is_active ON investment_recommendations(is_active);
CREATE INDEX idx_recommendations_created_at ON investment_recommendations(created_at DESC);

-- Enable realtime for recommendations
ALTER PUBLICATION supabase_realtime ADD TABLE investment_recommendations;

-- ==========================================
-- Table 4: Investment Portfolio Analytics
-- ==========================================
CREATE TABLE IF NOT EXISTS investment_portfolio_analytics (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    portfolio_value NUMERIC(15, 2) NOT NULL,
    total_return NUMERIC(15, 2),
    return_percentage NUMERIC(5, 2),
    risk_score NUMERIC(3, 2) CHECK (risk_score BETWEEN 0 AND 1),
    diversification_score NUMERIC(3, 2) CHECK (diversification_score BETWEEN 0 AND 1),
    asset_allocation JSONB NOT NULL,
    performance_metrics JSONB DEFAULT '{}'::jsonb,
    recommendations_summary JSONB DEFAULT '{}'::jsonb,
    analysis_date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_portfolio_analytics_user_id ON investment_portfolio_analytics(user_id);
CREATE INDEX idx_portfolio_analytics_analysis_date ON investment_portfolio_analytics(analysis_date DESC);

-- ==========================================
-- Table 5: Market Intelligence Data
-- ==========================================
CREATE TABLE IF NOT EXISTS market_intelligence_data (
    id BIGSERIAL PRIMARY KEY,
    category TEXT NOT NULL,
    subcategory TEXT,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    content TEXT,
    source TEXT,
    sentiment TEXT CHECK (sentiment IN ('positive', 'negative', 'neutral')),
    impact_score NUMERIC(3, 2) CHECK (impact_score BETWEEN 0 AND 1),
    affected_sectors TEXT[],
    affected_assets TEXT[],
    metadata JSONB DEFAULT '{}'::jsonb,
    published_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_market_intelligence_category ON market_intelligence_data(category);
CREATE INDEX idx_market_intelligence_sentiment ON market_intelligence_data(sentiment);
CREATE INDEX idx_market_intelligence_impact_score ON market_intelligence_data(impact_score DESC);
CREATE INDEX idx_market_intelligence_published_at ON market_intelligence_data(published_at DESC);

-- ==========================================
-- Table 6: Investment Opportunities
-- ==========================================
CREATE TABLE IF NOT EXISTS investment_opportunities (
    id BIGSERIAL PRIMARY KEY,
    opportunity_type TEXT NOT NULL,
    asset_type TEXT NOT NULL,
    asset_name TEXT NOT NULL,
    asset_symbol TEXT,
    description TEXT NOT NULL,
    entry_price NUMERIC(15, 2),
    target_price NUMERIC(15, 2),
    stop_loss NUMERIC(15, 2),
    expected_return NUMERIC(5, 2),
    risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')),
    time_horizon INTEGER,
    sectors TEXT[],
    criteria JSONB DEFAULT '{}'::jsonb,
    analysis JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    discovered_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_opportunities_type ON investment_opportunities(opportunity_type);
CREATE INDEX idx_opportunities_asset_symbol ON investment_opportunities(asset_symbol);
CREATE INDEX idx_opportunities_risk_level ON investment_opportunities(risk_level);
CREATE INDEX idx_opportunities_is_active ON investment_opportunities(is_active);
CREATE INDEX idx_opportunities_discovered_at ON investment_opportunities(discovered_at DESC);

-- Enable realtime for opportunities
ALTER PUBLICATION supabase_realtime ADD TABLE investment_opportunities;

-- ==========================================
-- Table 7: Advisor Agent Logs
-- ==========================================
CREATE TABLE IF NOT EXISTS advisor_agent_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    agent_id TEXT NOT NULL,
    action TEXT NOT NULL,
    request_data JSONB,
    response_data JSONB,
    status TEXT NOT NULL CHECK (status IN ('success', 'error', 'pending')),
    error_message TEXT,
    execution_time_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_advisor_logs_user_id ON advisor_agent_logs(user_id);
CREATE INDEX idx_advisor_logs_agent_id ON advisor_agent_logs(agent_id);
CREATE INDEX idx_advisor_logs_action ON advisor_agent_logs(action);
CREATE INDEX idx_advisor_logs_status ON advisor_agent_logs(status);
CREATE INDEX idx_advisor_logs_created_at ON advisor_agent_logs(created_at DESC);

-- ==========================================
-- Row Level Security (RLS) Policies
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE real_time_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_advisor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_portfolio_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_intelligence_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE advisor_agent_logs ENABLE ROW LEVEL SECURITY;

-- Notifications: Users can view their own notifications
CREATE POLICY notifications_select_policy ON real_time_notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY notifications_insert_policy ON real_time_notifications
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY notifications_update_policy ON real_time_notifications
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY notifications_delete_policy ON real_time_notifications
    FOR DELETE USING (auth.uid() = user_id);

-- Advisor Profiles: Users can manage their own profiles
CREATE POLICY advisor_profiles_select_policy ON investment_advisor_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY advisor_profiles_insert_policy ON investment_advisor_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY advisor_profiles_update_policy ON investment_advisor_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Recommendations: Users can view their own recommendations
CREATE POLICY recommendations_select_policy ON investment_recommendations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY recommendations_insert_policy ON investment_recommendations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY recommendations_update_policy ON investment_recommendations
    FOR UPDATE USING (auth.uid() = user_id);

-- Portfolio Analytics: Users can view their own analytics
CREATE POLICY portfolio_analytics_select_policy ON investment_portfolio_analytics
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY portfolio_analytics_insert_policy ON investment_portfolio_analytics
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Market Intelligence: Public read access
CREATE POLICY market_intelligence_select_policy ON market_intelligence_data
    FOR SELECT USING (true);

-- Investment Opportunities: Public read access
CREATE POLICY opportunities_select_policy ON investment_opportunities
    FOR SELECT USING (true);

-- Advisor Logs: Users can view their own logs
CREATE POLICY advisor_logs_select_policy ON advisor_agent_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY advisor_logs_insert_policy ON advisor_agent_logs
    FOR INSERT WITH CHECK (auth.uid() = user_id);;