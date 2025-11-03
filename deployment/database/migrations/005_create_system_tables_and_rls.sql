-- Migration: 005_create_system_tables_and_rls
-- System Tables and Row Level Security Policies
-- Multi-Agent Database System

-- Real-time Notifications Table
CREATE TABLE real_time_notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    agent_id INTEGER,
    notification_type notification_type_enum NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    is_read BOOLEAN DEFAULT FALSE,
    priority priority_enum DEFAULT 'normal',
    expires_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT title_not_empty CHECK (length(title) > 0),
    CONSTRAINT message_not_empty CHECK (length(message) > 0)
);

-- Investment Advisor User Profiles Table
CREATE TABLE investment_advisor_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    risk_tolerance risk_tolerance_enum DEFAULT 'moderate',
    investment_horizon investment_horizon_enum DEFAULT 'medium_term',
    preferred_assets JSONB,
    portfolio_size_category portfolio_size_enum DEFAULT 'medium',
    investment_goals JSONB,
    monthly_budget_min DECIMAL(15, 2),
    monthly_budget_max DECIMAL(15, 2),
    diversification_preference diversification_enum DEFAULT 'balanced',
    sector_preferences JSONB,
    geographic_preference geographic_enum DEFAULT 'global',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_budget_range CHECK (monthly_budget_max >= monthly_budget_min OR monthly_budget_min IS NULL)
);

-- Investment Recommendations Table (Agent #16)
CREATE TABLE investment_recommendations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    recommendation_type recommendation_type_enum NOT NULL,
    recommendation_data JSONB NOT NULL,
    confidence_score DECIMAL(3, 2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    reasoning TEXT,
    priority_score INTEGER DEFAULT 50 CHECK (priority_score >= 0 AND priority_score <= 100),
    is_acted_upon BOOLEAN DEFAULT FALSE,
    acted_upon_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Investment Portfolio Analytics Table
CREATE TABLE investment_portfolio_analytics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    total_portfolio_value DECIMAL(15, 2) DEFAULT 0,
    daily_change DECIMAL(15, 2) DEFAULT 0,
    daily_change_percentage DECIMAL(5, 2) DEFAULT 0,
    monthly_return DECIMAL(5, 2) DEFAULT 0,
    ytd_return DECIMAL(5, 2) DEFAULT 0,
    portfolio_risk_score DECIMAL(3, 2) DEFAULT 0,
    diversification_score DECIMAL(3, 2) DEFAULT 0,
    performance_metrics JSONB,
    last_rebalancing_date TIMESTAMPTZ,
    benchmark_comparison JSONB,
    asset_allocation JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT positive_portfolio_value CHECK (total_portfolio_value >= 0),
    CONSTRAINT valid_risk_score CHECK (portfolio_risk_score >= 0 AND portfolio_risk_score <= 1),
    CONSTRAINT valid_diversification CHECK (diversification_score >= 0 AND diversification_score <= 1)
);

-- Market Intelligence Data Table
CREATE TABLE market_intelligence_data (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    market_indicator VARCHAR(100) NOT NULL,
    current_value DECIMAL(15, 4),
    previous_value DECIMAL(15, 4),
    change_percentage DECIMAL(5, 2),
    data_source VARCHAR(255) NOT NULL,
    category VARCHAR(50),
    region VARCHAR(100),
    currency VARCHAR(10) DEFAULT 'USD',
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_current_value CHECK (current_value IS NULL OR current_value >= 0)
);

-- User Notification Preferences Table
CREATE TABLE user_notification_preferences (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    email_notifications BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    investment_alerts BOOLEAN DEFAULT TRUE,
    market_updates BOOLEAN DEFAULT FALSE,
    agent_updates BOOLEAN DEFAULT TRUE,
    weekly_summary BOOLEAN DEFAULT TRUE,
    priority_threshold priority_enum DEFAULT 'normal',
    notification_frequency VARCHAR(20) DEFAULT 'immediate' CHECK (notification_frequency IN ('immediate', 'hourly', 'daily', 'weekly')),
    quiet_hours_start TIME,
    quiet_hours_end TIME,
    timezone VARCHAR(50) DEFAULT 'UTC',
    language_preference VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Investment Opportunities Table (for Agent #16 to discover)
CREATE TABLE investment_opportunities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    opportunity_type VARCHAR(50) NOT NULL,
    symbol VARCHAR(20),
    company_name VARCHAR(255),
    sector VARCHAR(100),
    current_price DECIMAL(15, 4),
    target_price DECIMAL(15, 4),
    recommendation_score INTEGER CHECK (recommendation_score >= 0 AND recommendation_score <= 100),
    reasoning TEXT,
    risk_assessment VARCHAR(50),
    expected_return DECIMAL(5, 2),
    time_horizon VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    expiry_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_prices CHECK (target_price IS NULL OR target_price > 0),
    CONSTRAINT valid_recommendation CHECK (recommendation_score >= 0 AND recommendation_score <= 100)
);

-- Enable RLS on all system tables
ALTER TABLE real_time_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_advisor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_portfolio_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_intelligence_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_opportunities ENABLE ROW LEVEL SECURITY;

-- Create indexes for system tables
CREATE INDEX idx_notifications_user_id_created_at ON real_time_notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_is_read ON real_time_notifications(user_id, is_read);
CREATE INDEX idx_notifications_priority ON real_time_notifications(priority, created_at DESC);
CREATE INDEX idx_notifications_agent ON real_time_notifications(agent_id, created_at DESC);
CREATE INDEX idx_notifications_expires ON real_time_notifications(expires_at);

CREATE INDEX idx_investment_advisor_profiles_user ON investment_advisor_profiles(user_id);
CREATE INDEX idx_investment_advisor_profiles_risk ON investment_advisor_profiles(risk_tolerance);
CREATE INDEX idx_investment_advisor_profiles_horizon ON investment_advisor_profiles(investment_horizon);

CREATE INDEX idx_investment_recommendations_user_created ON investment_recommendations(user_id, created_at DESC);
CREATE INDEX idx_investment_recommendations_priority ON investment_recommendations(priority_score DESC, created_at DESC);
CREATE INDEX idx_investment_recommendations_type ON investment_recommendations(recommendation_type);
CREATE INDEX idx_investment_recommendations_acted ON investment_recommendations(is_acted_upon, created_at DESC);
CREATE INDEX idx_investment_recommendations_confidence ON investment_recommendations(confidence_score DESC);
CREATE INDEX idx_investment_recommendations_expires ON investment_recommendations(expires_at);

CREATE INDEX idx_investment_portfolio_analytics_user ON investment_portfolio_analytics(user_id);
CREATE INDEX idx_investment_portfolio_analytics_updated ON investment_portfolio_analytics(user_id, updated_at DESC);
CREATE INDEX idx_investment_portfolio_analytics_value ON investment_portfolio_analytics(total_portfolio_value DESC);

CREATE INDEX idx_market_intelligence_indicator ON market_intelligence_data(market_indicator, timestamp DESC);
CREATE INDEX idx_market_intelligence_category ON market_intelligence_data(category, timestamp DESC);
CREATE INDEX idx_market_intelligence_source ON market_intelligence_data(data_source, timestamp DESC);
CREATE INDEX idx_market_intelligence_timestamp ON market_intelligence_data(timestamp DESC);

CREATE INDEX idx_user_notification_preferences_user ON user_notification_preferences(user_id);

CREATE INDEX idx_investment_opportunities_user ON investment_opportunities(user_id);
CREATE INDEX idx_investment_opportunities_score ON investment_opportunities(recommendation_score DESC, created_at DESC);
CREATE INDEX idx_investment_opportunities_active ON investment_opportunities(is_active, created_at DESC);
CREATE INDEX idx_investment_opportunities_expiry ON investment_opportunities(expiry_date);

-- Create triggers for updated_at
CREATE TRIGGER update_investment_advisor_profiles_updated_at 
    BEFORE UPDATE ON investment_advisor_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_investment_recommendations_updated_at 
    BEFORE UPDATE ON investment_recommendations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_investment_portfolio_analytics_updated_at 
    BEFORE UPDATE ON investment_portfolio_analytics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_notification_preferences_updated_at 
    BEFORE UPDATE ON user_notification_preferences 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_investment_opportunities_updated_at 
    BEFORE UPDATE ON investment_opportunities 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();