-- Migration: add_notifications_and_investment_advisor
-- Created at: 1762070800
-- Adds notification system and Agent #16 (Investment Advisor) tables

-- Real-time Notifications Table
CREATE TABLE real_time_notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    agent_id TEXT,
    notification_type TEXT NOT NULL CHECK (notification_type IN ('info', 'success', 'warning', 'error', 'investment_alert', 'agent_update', 'market_change')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Additional notification data
    is_read BOOLEAN DEFAULT FALSE,
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ
);

-- Investment Advisor User Profiles Table
CREATE TABLE investment_advisor_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    risk_tolerance TEXT CHECK (risk_tolerance IN ('conservative', 'moderate', 'aggressive', 'very_aggressive')) DEFAULT 'moderate',
    investment_horizon TEXT CHECK (investment_horizon IN ('short_term', 'medium_term', 'long_term')) DEFAULT 'medium_term',
    preferred_assets JSONB, -- Array of preferred asset types
    portfolio_size_category TEXT CHECK (portfolio_size_category IN ('small', 'medium', 'large', 'institutional')) DEFAULT 'medium',
    investment_goals JSONB, -- Array of investment objectives
    monthly_budget_min DECIMAL(15,2),
    monthly_budget_max DECIMAL(15,2),
    diversification_preference TEXT DEFAULT 'balanced' CHECK (diversification_preference IN ('conservative', 'balanced', 'aggressive')),
    sector_preferences JSONB, -- Preferred sectors
    geographic_preference TEXT DEFAULT 'global' CHECK (geographic_preference IN ('domestic', 'global', 'emerging_markets')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Investment Recommendations Table (Agent #16)
CREATE TABLE investment_recommendations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    recommendation_type TEXT NOT NULL CHECK (recommendation_type IN ('asset_allocation', 'portfolio_rebalance', 'new_investment', 'risk_adjustment', 'opportunity')),
    recommendation_data JSONB NOT NULL, -- Contains AI-generated recommendation details
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    reasoning TEXT, -- AI reasoning for the recommendation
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
    total_portfolio_value DECIMAL(15,2) DEFAULT 0,
    daily_change DECIMAL(15,2) DEFAULT 0,
    daily_change_percentage DECIMAL(5,2) DEFAULT 0,
    monthly_return DECIMAL(5,2) DEFAULT 0,
    ytd_return DECIMAL(5,2) DEFAULT 0,
    portfolio_risk_score DECIMAL(3,2) DEFAULT 0,
    diversification_score DECIMAL(3,2) DEFAULT 0,
    performance_metrics JSONB, -- Detailed performance breakdown
    last_rebalancing_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Market Intelligence Data Table
CREATE TABLE market_intelligence_data (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    market_indicator TEXT NOT NULL,
    current_value DECIMAL(15,4),
    previous_value DECIMAL(15,4),
    change_percentage DECIMAL(5,2),
    data_source TEXT NOT NULL,
    category TEXT, -- stocks, crypto, forex, commodities, etc.
    region TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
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
    priority_threshold TEXT DEFAULT 'normal' CHECK (priority_threshold IN ('low', 'normal', 'high', 'urgent')),
    notification_frequency TEXT DEFAULT 'immediate' CHECK (notification_frequency IN ('immediate', 'hourly', 'daily', 'weekly')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Investment Opportunities Table (for Agent #16 to discover)
CREATE TABLE investment_opportunities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('stock', 'crypto', 'etf', 'bond', 'real_estate', 'commodity', 'alternative')),
    symbol TEXT,
    company_name TEXT,
    sector TEXT,
    current_price DECIMAL(15,4),
    target_price DECIMAL(15,4),
    recommendation_score INTEGER CHECK (recommendation_score >= 0 AND recommendation_score <= 100),
    reasoning TEXT,
    risk_assessment TEXT,
    expected_return DECIMAL(5,2),
    time_horizon TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all new tables
ALTER TABLE real_time_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_advisor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_portfolio_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_intelligence_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_opportunities ENABLE ROW LEVEL SECURITY;

-- RLS Policies for real_time_notifications
CREATE POLICY "Users can read their own notifications" ON real_time_notifications FOR SELECT TO anon USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own notifications" ON real_time_notifications FOR INSERT TO anon WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own notifications" ON real_time_notifications FOR UPDATE TO anon USING (auth.uid() = user_id);
CREATE POLICY "Service role full access notifications" ON real_time_notifications FOR ALL TO service_role USING (true);

-- RLS Policies for investment_advisor_profiles
CREATE POLICY "Users can read their own investment profile" ON investment_advisor_profiles FOR SELECT TO anon USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own investment profile" ON investment_advisor_profiles FOR INSERT TO anon WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own investment profile" ON investment_advisor_profiles FOR UPDATE TO anon USING (auth.uid() = user_id);
CREATE POLICY "Service role full access investment profiles" ON investment_advisor_profiles FOR ALL TO service_role USING (true);

-- RLS Policies for investment_recommendations
CREATE POLICY "Users can read their own recommendations" ON investment_recommendations FOR SELECT TO anon USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own recommendations" ON investment_recommendations FOR INSERT TO anon WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own recommendations" ON investment_recommendations FOR UPDATE TO anon USING (auth.uid() = user_id);
CREATE POLICY "Service role full access recommendations" ON investment_recommendations FOR ALL TO service_role USING (true);

-- RLS Policies for investment_portfolio_analytics
CREATE POLICY "Users can read their own portfolio analytics" ON investment_portfolio_analytics FOR SELECT TO anon USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own portfolio analytics" ON investment_portfolio_analytics FOR INSERT TO anon WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own portfolio analytics" ON investment_portfolio_analytics FOR UPDATE TO anon USING (auth.uid() = user_id);
CREATE POLICY "Service role full access portfolio analytics" ON investment_portfolio_analytics FOR ALL TO service_role USING (true);

-- RLS Policies for market_intelligence_data (public read, service role write)
CREATE POLICY "Public read access market intelligence" ON market_intelligence_data FOR SELECT TO anon USING (true);
CREATE POLICY "Service role full access market intelligence" ON market_intelligence_data FOR ALL TO service_role USING (true);

-- RLS Policies for user_notification_preferences
CREATE POLICY "Users can read their own notification preferences" ON user_notification_preferences FOR SELECT TO anon USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own notification preferences" ON user_notification_preferences FOR INSERT TO anon WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own notification preferences" ON user_notification_preferences FOR UPDATE TO anon USING (auth.uid() = user_id);
CREATE POLICY "Service role full access notification preferences" ON user_notification_preferences FOR ALL TO service_role USING (true);

-- RLS Policies for investment_opportunities
CREATE POLICY "Users can read their own opportunities" ON investment_opportunities FOR SELECT TO anon USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own opportunities" ON investment_opportunities FOR INSERT TO anon WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own opportunities" ON investment_opportunities FOR UPDATE TO anon USING (auth.uid() = user_id);
CREATE POLICY "Service role full access opportunities" ON investment_opportunities FOR ALL TO service_role USING (true);

-- Create indexes for better performance
CREATE INDEX idx_notifications_user_id_created_at ON real_time_notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_is_read ON real_time_notifications(user_id, is_read);
CREATE INDEX idx_investment_recommendations_user_id_created_at ON investment_recommendations(user_id, created_at DESC);
CREATE INDEX idx_investment_recommendations_priority_score ON investment_recommendations(priority_score DESC, created_at DESC);
CREATE INDEX idx_market_intelligence_timestamp ON market_intelligence_data(timestamp DESC);
CREATE INDEX idx_investment_opportunities_user_id_score ON investment_opportunities(user_id, recommendation_score DESC);
CREATE INDEX idx_investment_portfolio_analytics_user_id_updated_at ON investment_portfolio_analytics(user_id, updated_at DESC);

-- Enable Realtime on tables for real-time notifications
ALTER PUBLICATION supabase_realtime ADD TABLE real_time_notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE investment_recommendations;
ALTER PUBLICATION supabase_realtime ADD TABLE investment_portfolio_analytics;
ALTER PUBLICATION supabase_realtime ADD TABLE market_intelligence_data;
ALTER PUBLICATION supabase_realtime ADD TABLE investment_opportunities;