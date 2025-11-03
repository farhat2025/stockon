-- ============================================================================
-- IMPROVEMENT #20: PREMIUM INTELLIGENCE TIERS (FREEMIUM MODEL)
-- ============================================================================
-- Purpose: Comprehensive subscription system with multiple tiers offering 
--          different levels of AI intelligence and platform features
-- Created: 2025-10-30
-- Tables: 5 (subscription_tiers, user_subscriptions, usage_tracking, 
--            billing_history, premium_features)
-- ============================================================================

-- Drop existing tables if they exist (for clean reinstall)
DROP TABLE IF EXISTS billing_history CASCADE;
DROP TABLE IF EXISTS usage_tracking CASCADE;
DROP TABLE IF EXISTS user_subscriptions CASCADE;
DROP TABLE IF EXISTS premium_features CASCADE;
DROP TABLE IF EXISTS subscription_tiers CASCADE;

-- ============================================================================
-- TABLE 1: SUBSCRIPTION_TIERS
-- Purpose: Define available subscription tiers with features and limits
-- ============================================================================
CREATE TABLE subscription_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tier_name VARCHAR(50) NOT NULL UNIQUE,
    tier_slug VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10, 2) NOT NULL DEFAULT 0,
    price_yearly DECIMAL(10, 2) NOT NULL DEFAULT 0,
    
    -- Feature Limits
    ai_model_access JSONB NOT NULL DEFAULT '[]', -- ["gpt-3.5-turbo", "gpt-4", "claude-3"]
    monthly_ai_requests INTEGER NOT NULL DEFAULT 100,
    monthly_agent_deployments INTEGER NOT NULL DEFAULT 5,
    monthly_marketplace_listings INTEGER NOT NULL DEFAULT 3,
    max_portfolio_agents INTEGER NOT NULL DEFAULT 10,
    max_concurrent_validations INTEGER NOT NULL DEFAULT 2,
    max_investment_pods INTEGER NOT NULL DEFAULT 1,
    
    -- Advanced Features Access
    has_portfolio_rebalancing BOOLEAN DEFAULT false,
    has_market_intelligence BOOLEAN DEFAULT false,
    has_creator_studio BOOLEAN DEFAULT false,
    has_investment_pods BOOLEAN DEFAULT false,
    has_advanced_analytics BOOLEAN DEFAULT false,
    has_white_label BOOLEAN DEFAULT false,
    has_api_access BOOLEAN DEFAULT false,
    has_priority_support BOOLEAN DEFAULT false,
    has_custom_branding BOOLEAN DEFAULT false,
    
    -- Premium AI Features
    ai_intelligence_level VARCHAR(20) DEFAULT 'basic', -- basic, advanced, expert, custom
    can_use_gpt4 BOOLEAN DEFAULT false,
    can_use_claude3 BOOLEAN DEFAULT false,
    can_use_gemini_pro BOOLEAN DEFAULT false,
    
    -- Business Features
    team_seats_included INTEGER DEFAULT 1,
    storage_gb INTEGER DEFAULT 5,
    api_rate_limit_per_minute INTEGER DEFAULT 60,
    
    -- Display Order & Status
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_popular BOOLEAN DEFAULT false,
    badge_text VARCHAR(50), -- "Most Popular", "Best Value", etc.
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX idx_subscription_tiers_slug ON subscription_tiers(tier_slug);
CREATE INDEX idx_subscription_tiers_active ON subscription_tiers(is_active);

-- ============================================================================
-- TABLE 2: PREMIUM_FEATURES
-- Purpose: Feature flag management for granular control
-- ============================================================================
CREATE TABLE premium_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_key VARCHAR(100) NOT NULL UNIQUE,
    feature_name VARCHAR(200) NOT NULL,
    feature_description TEXT,
    feature_category VARCHAR(50), -- ai_models, platform, analytics, automation
    
    -- Access Control
    minimum_tier_required VARCHAR(50) NOT NULL,
    requires_addon BOOLEAN DEFAULT false,
    addon_price_monthly DECIMAL(10, 2),
    
    -- Usage Limits
    has_usage_limit BOOLEAN DEFAULT false,
    usage_limit_type VARCHAR(50), -- requests, executions, storage, etc.
    
    -- Status
    is_enabled BOOLEAN DEFAULT true,
    is_beta BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_premium_features_category ON premium_features(feature_category);
CREATE INDEX idx_premium_features_tier ON premium_features(minimum_tier_required);

-- ============================================================================
-- TABLE 3: USER_SUBSCRIPTIONS
-- Purpose: Track user subscription status and history
-- ============================================================================
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    tier_id UUID NOT NULL REFERENCES subscription_tiers(id),
    
    -- Subscription Details
    subscription_status VARCHAR(20) DEFAULT 'active', -- active, canceled, expired, past_due
    billing_cycle VARCHAR(20) DEFAULT 'monthly', -- monthly, yearly
    
    -- Payment Integration (Stripe)
    stripe_customer_id VARCHAR(100),
    stripe_subscription_id VARCHAR(100),
    stripe_payment_method_id VARCHAR(100),
    
    -- Billing Dates
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    trial_ends_at TIMESTAMP WITH TIME ZONE,
    canceled_at TIMESTAMP WITH TIME ZONE,
    
    -- Usage Tracking
    current_ai_requests INTEGER DEFAULT 0,
    current_agent_deployments INTEGER DEFAULT 0,
    current_marketplace_listings INTEGER DEFAULT 0,
    current_validations INTEGER DEFAULT 0,
    
    -- Subscription Changes
    pending_tier_id UUID REFERENCES subscription_tiers(id), -- For scheduled upgrades/downgrades
    scheduled_change_date TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    metadata JSONB DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_active_user_subscription UNIQUE (user_id, subscription_status)
);

-- Create indexes
CREATE INDEX idx_user_subscriptions_user ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(subscription_status);
CREATE INDEX idx_user_subscriptions_stripe ON user_subscriptions(stripe_customer_id);
CREATE INDEX idx_user_subscriptions_period_end ON user_subscriptions(current_period_end);

-- ============================================================================
-- TABLE 4: USAGE_TRACKING
-- Purpose: Monitor feature usage against limits
-- ============================================================================
CREATE TABLE usage_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    subscription_id UUID REFERENCES user_subscriptions(id),
    
    -- Usage Details
    feature_key VARCHAR(100) NOT NULL,
    usage_type VARCHAR(50) NOT NULL, -- api_request, deployment, validation, etc.
    usage_count INTEGER DEFAULT 1,
    
    -- Resource Details
    resource_id UUID,
    resource_type VARCHAR(50), -- agent, validation, marketplace_listing, etc.
    
    -- AI Model Specific
    ai_model_used VARCHAR(50), -- gpt-4, claude-3, etc.
    tokens_consumed INTEGER,
    
    -- Metadata
    metadata JSONB DEFAULT '{}',
    
    -- Status
    was_within_limit BOOLEAN DEFAULT true,
    exceeded_limit BOOLEAN DEFAULT false,
    
    -- Timestamps
    tracked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX idx_usage_tracking_user ON usage_tracking(user_id);
CREATE INDEX idx_usage_tracking_subscription ON usage_tracking(subscription_id);
CREATE INDEX idx_usage_tracking_feature ON usage_tracking(feature_key);
CREATE INDEX idx_usage_tracking_date ON usage_tracking(tracked_at);
CREATE INDEX idx_usage_tracking_model ON usage_tracking(ai_model_used);

-- ============================================================================
-- TABLE 5: BILLING_HISTORY
-- Purpose: Complete billing transaction history
-- ============================================================================
CREATE TABLE billing_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    subscription_id UUID REFERENCES user_subscriptions(id),
    
    -- Transaction Details
    transaction_type VARCHAR(50) NOT NULL, -- charge, refund, upgrade, downgrade
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    
    -- Payment Gateway
    stripe_invoice_id VARCHAR(100),
    stripe_charge_id VARCHAR(100),
    stripe_payment_intent_id VARCHAR(100),
    
    -- Status
    payment_status VARCHAR(20) DEFAULT 'pending', -- pending, succeeded, failed, refunded
    failure_reason TEXT,
    
    -- Billing Period
    billing_period_start TIMESTAMP WITH TIME ZONE,
    billing_period_end TIMESTAMP WITH TIME ZONE,
    
    -- Invoice Details
    invoice_number VARCHAR(50),
    invoice_url TEXT,
    receipt_url TEXT,
    
    -- Metadata
    description TEXT,
    metadata JSONB DEFAULT '{}',
    
    -- Timestamps
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_billing_history_user ON billing_history(user_id);
CREATE INDEX idx_billing_history_subscription ON billing_history(subscription_id);
CREATE INDEX idx_billing_history_status ON billing_history(payment_status);
CREATE INDEX idx_billing_history_stripe_invoice ON billing_history(stripe_invoice_id);
CREATE INDEX idx_billing_history_date ON billing_history(created_at);

-- ============================================================================
-- SEED DATA: SUBSCRIPTION TIERS
-- ============================================================================

-- Free Tier
INSERT INTO subscription_tiers (
    tier_name, tier_slug, display_name, description,
    price_monthly, price_yearly,
    ai_model_access, monthly_ai_requests, monthly_agent_deployments,
    monthly_marketplace_listings, max_portfolio_agents, max_concurrent_validations,
    max_investment_pods,
    has_portfolio_rebalancing, has_market_intelligence, has_creator_studio,
    has_investment_pods, has_advanced_analytics, has_white_label,
    has_api_access, has_priority_support, has_custom_branding,
    ai_intelligence_level, can_use_gpt4, can_use_claude3, can_use_gemini_pro,
    team_seats_included, storage_gb, api_rate_limit_per_minute,
    display_order, is_active, is_popular
) VALUES (
    'Free', 'free', 'Free Tier', 
    'Perfect for getting started with AI agent development. Basic features and limited AI model access.',
    0, 0,
    '["gpt-3.5-turbo"]', 100, 3, 1, 5, 1, 0,
    false, false, false, false, false, false, false, false, false,
    'basic', false, false, false,
    1, 2, 20,
    1, true, false
);

-- Pro Tier (Most Popular)
INSERT INTO subscription_tiers (
    tier_name, tier_slug, display_name, description,
    price_monthly, price_yearly,
    ai_model_access, monthly_ai_requests, monthly_agent_deployments,
    monthly_marketplace_listings, max_portfolio_agents, max_concurrent_validations,
    max_investment_pods,
    has_portfolio_rebalancing, has_market_intelligence, has_creator_studio,
    has_investment_pods, has_advanced_analytics, has_white_label,
    has_api_access, has_priority_support, has_custom_branding,
    ai_intelligence_level, can_use_gpt4, can_use_claude3, can_use_gemini_pro,
    team_seats_included, storage_gb, api_rate_limit_per_minute,
    display_order, is_active, is_popular, badge_text
) VALUES (
    'Pro', 'pro', 'Pro Tier', 
    'For professional AI developers. Access to GPT-4 and advanced features with higher limits.',
    49.99, 479.90, -- Save ~20% on yearly
    '["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo"]', 1000, 20, 10, 25, 5, 3,
    true, true, true, true, true, false, true, false, false,
    'advanced', true, false, false,
    3, 50, 100,
    2, true, true, 'Most Popular'
);

-- Business Tier
INSERT INTO subscription_tiers (
    tier_name, tier_slug, display_name, description,
    price_monthly, price_yearly,
    ai_model_access, monthly_ai_requests, monthly_agent_deployments,
    monthly_marketplace_listings, max_portfolio_agents, max_concurrent_validations,
    max_investment_pods,
    has_portfolio_rebalancing, has_market_intelligence, has_creator_studio,
    has_investment_pods, has_advanced_analytics, has_white_label,
    has_api_access, has_priority_support, has_custom_branding,
    ai_intelligence_level, can_use_gpt4, can_use_claude3, can_use_gemini_pro,
    team_seats_included, storage_gb, api_rate_limit_per_minute,
    display_order, is_active, is_popular
) VALUES (
    'Business', 'business', 'Business Tier', 
    'For growing teams and businesses. All AI models, white-label features, and priority support.',
    149.99, 1439.90, -- Save ~20% on yearly
    '["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo", "claude-3-opus", "claude-3-sonnet"]', 5000, 100, 50, 100, 20, 10,
    true, true, true, true, true, true, true, true, false,
    'expert', true, true, false,
    10, 200, 300,
    3, true, false
);

-- Enterprise Tier
INSERT INTO subscription_tiers (
    tier_name, tier_slug, display_name, description,
    price_monthly, price_yearly,
    ai_model_access, monthly_ai_requests, monthly_agent_deployments,
    monthly_marketplace_listings, max_portfolio_agents, max_concurrent_validations,
    max_investment_pods,
    has_portfolio_rebalancing, has_market_intelligence, has_creator_studio,
    has_investment_pods, has_advanced_analytics, has_white_label,
    has_api_access, has_priority_support, has_custom_branding,
    ai_intelligence_level, can_use_gpt4, can_use_claude3, can_use_gemini_pro,
    team_seats_included, storage_gb, api_rate_limit_per_minute,
    display_order, is_active, is_popular, badge_text
) VALUES (
    'Enterprise', 'enterprise', 'Enterprise Tier', 
    'For large organizations. Unlimited access, custom AI models, dedicated support, and custom branding.',
    499.99, 4799.90, -- Save ~20% on yearly
    '["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo", "claude-3-opus", "claude-3-sonnet", "gemini-pro", "custom"]', 
    999999, 999999, 999999, 999999, 999999, 999999,
    true, true, true, true, true, true, true, true, true,
    'custom', true, true, true,
    999999, 1000, 1000,
    4, true, false, 'Best Value'
);

-- ============================================================================
-- SEED DATA: PREMIUM FEATURES
-- ============================================================================

INSERT INTO premium_features (feature_key, feature_name, feature_description, feature_category, minimum_tier_required, is_enabled) VALUES
-- AI Models
('ai_model_gpt4', 'GPT-4 Access', 'Access to OpenAI GPT-4 for advanced reasoning', 'ai_models', 'pro', true),
('ai_model_gpt4_turbo', 'GPT-4 Turbo Access', 'Access to OpenAI GPT-4 Turbo for faster responses', 'ai_models', 'pro', true),
('ai_model_claude3_opus', 'Claude 3 Opus', 'Access to Anthropic Claude 3 Opus', 'ai_models', 'business', true),
('ai_model_claude3_sonnet', 'Claude 3 Sonnet', 'Access to Anthropic Claude 3 Sonnet', 'ai_models', 'business', true),
('ai_model_gemini_pro', 'Gemini Pro', 'Access to Google Gemini Pro', 'ai_models', 'enterprise', true),

-- Platform Features
('portfolio_rebalancing', 'Portfolio Rebalancing', 'Automated portfolio optimization with Modern Portfolio Theory', 'platform', 'pro', true),
('market_intelligence', 'Market Intelligence Scanner', 'AI-powered market trend analysis and predictions', 'platform', 'pro', true),
('creator_studio', 'Agent Builder Studio', 'No-code visual agent builder with templates', 'platform', 'pro', true),
('investment_pods', 'Investment Pods', 'Social investment features with collaborative decision-making', 'platform', 'pro', true),
('white_label', 'White Label', 'Custom branding and white-label deployment options', 'platform', 'business', true),

-- Analytics
('advanced_analytics', 'Advanced Analytics', 'Deep performance insights and predictive analytics', 'analytics', 'pro', true),
('custom_reports', 'Custom Reports', 'Build and schedule custom analytics reports', 'analytics', 'business', true),
('data_export', 'Data Export', 'Export all data in multiple formats (CSV, JSON, Excel)', 'analytics', 'business', true),

-- Automation
('auto_scaling', 'Auto-Scaling', 'Automatic resource scaling based on demand', 'automation', 'pro', true),
('advanced_kill_rules', 'Advanced Kill Rules', 'Sophisticated automation rules for portfolio management', 'automation', 'pro', true),
('batch_operations', 'Batch Operations', 'Perform bulk operations on multiple agents', 'automation', 'business', true),

-- API Access
('api_access', 'API Access', 'Full REST API access with authentication', 'platform', 'pro', true),
('webhooks', 'Webhooks', 'Real-time event notifications via webhooks', 'platform', 'business', true),
('custom_integrations', 'Custom Integrations', 'Build custom integrations with third-party services', 'platform', 'enterprise', true),

-- Support
('priority_support', 'Priority Support', '24/7 priority support with faster response times', 'platform', 'business', true),
('dedicated_account_manager', 'Dedicated Account Manager', 'Personal account manager for enterprise clients', 'platform', 'enterprise', true);

-- ============================================================================
-- SEED DATA: SAMPLE USER SUBSCRIPTIONS
-- ============================================================================

-- Create sample user subscriptions for testing (using mock user IDs)
INSERT INTO user_subscriptions (
    user_id, tier_id, subscription_status, billing_cycle,
    stripe_customer_id, stripe_subscription_id,
    current_period_start, current_period_end,
    current_ai_requests, current_agent_deployments
) VALUES
-- Free user
(
    gen_random_uuid(),
    (SELECT id FROM subscription_tiers WHERE tier_slug = 'free'),
    'active', 'monthly',
    'cus_free_sample_001', 'sub_free_sample_001',
    NOW(), NOW() + INTERVAL '30 days',
    45, 2
),
-- Pro user (Most Popular)
(
    gen_random_uuid(),
    (SELECT id FROM subscription_tiers WHERE tier_slug = 'pro'),
    'active', 'monthly',
    'cus_pro_sample_001', 'sub_pro_sample_001',
    NOW(), NOW() + INTERVAL '30 days',
    523, 12
),
-- Business user
(
    gen_random_uuid(),
    (SELECT id FROM subscription_tiers WHERE tier_slug = 'business'),
    'active', 'yearly',
    'cus_business_sample_001', 'sub_business_sample_001',
    NOW(), NOW() + INTERVAL '365 days',
    2341, 45
);

-- ============================================================================
-- SEED DATA: SAMPLE USAGE TRACKING
-- ============================================================================

-- Add sample usage data for the past 7 days
INSERT INTO usage_tracking (user_id, subscription_id, feature_key, usage_type, ai_model_used, tokens_consumed, tracked_at)
SELECT 
    us.user_id,
    us.id,
    'ai_model_gpt4',
    'api_request',
    'gpt-4',
    (random() * 1000 + 100)::INTEGER,
    NOW() - (random() * INTERVAL '7 days')
FROM user_subscriptions us
WHERE us.subscription_status = 'active'
    AND EXISTS (SELECT 1 FROM subscription_tiers st WHERE st.id = us.tier_id AND st.can_use_gpt4 = true)
ORDER BY random()
LIMIT 50;

-- ============================================================================
-- SEED DATA: SAMPLE BILLING HISTORY
-- ============================================================================

-- Add sample billing records
INSERT INTO billing_history (
    user_id, subscription_id, transaction_type, amount, currency,
    stripe_invoice_id, stripe_charge_id, payment_status,
    billing_period_start, billing_period_end,
    invoice_number, description, paid_at
)
SELECT
    us.user_id,
    us.id,
    'charge',
    CASE 
        WHEN st.tier_slug = 'free' THEN 0
        WHEN st.tier_slug = 'pro' THEN 49.99
        WHEN st.tier_slug = 'business' THEN 149.99
        WHEN st.tier_slug = 'enterprise' THEN 499.99
    END,
    'USD',
    'in_' || substr(md5(random()::text), 1, 24),
    'ch_' || substr(md5(random()::text), 1, 24),
    'succeeded',
    us.current_period_start,
    us.current_period_end,
    'INV-' || to_char(NOW(), 'YYYYMM') || '-' || lpad(row_number() OVER ()::text, 6, '0'),
    'Subscription payment for ' || st.display_name,
    NOW() - INTERVAL '1 day'
FROM user_subscriptions us
JOIN subscription_tiers st ON us.tier_id = st.id
WHERE us.subscription_status = 'active';

-- ============================================================================
-- FUNCTIONS: AUTO-UPDATE TIMESTAMPS
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for all tables with updated_at
CREATE TRIGGER update_subscription_tiers_updated_at BEFORE UPDATE ON subscription_tiers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_premium_features_updated_at BEFORE UPDATE ON premium_features
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_billing_history_updated_at BEFORE UPDATE ON billing_history
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VIEWS: SUBSCRIPTION ANALYTICS
-- ============================================================================

-- View: Active Subscriptions Summary
CREATE OR REPLACE VIEW active_subscriptions_summary AS
SELECT 
    st.tier_name,
    st.tier_slug,
    COUNT(us.id) as active_users,
    SUM(CASE WHEN us.billing_cycle = 'monthly' THEN st.price_monthly ELSE st.price_yearly/12 END) as monthly_recurring_revenue,
    AVG(us.current_ai_requests) as avg_ai_requests,
    AVG(us.current_agent_deployments) as avg_agent_deployments
FROM subscription_tiers st
LEFT JOIN user_subscriptions us ON st.id = us.tier_id AND us.subscription_status = 'active'
GROUP BY st.tier_name, st.tier_slug, st.display_order
ORDER BY st.display_order;

-- View: User Subscription Details with Limits
CREATE OR REPLACE VIEW user_subscription_details AS
SELECT 
    us.id as subscription_id,
    us.user_id,
    st.tier_name,
    st.tier_slug,
    st.display_name,
    us.subscription_status,
    us.billing_cycle,
    
    -- Current Usage
    us.current_ai_requests,
    us.current_agent_deployments,
    us.current_marketplace_listings,
    us.current_validations,
    
    -- Limits
    st.monthly_ai_requests as limit_ai_requests,
    st.monthly_agent_deployments as limit_agent_deployments,
    st.monthly_marketplace_listings as limit_marketplace_listings,
    st.max_concurrent_validations as limit_validations,
    
    -- Usage Percentage
    ROUND((us.current_ai_requests::DECIMAL / NULLIF(st.monthly_ai_requests, 0) * 100), 2) as ai_requests_usage_pct,
    ROUND((us.current_agent_deployments::DECIMAL / NULLIF(st.monthly_agent_deployments, 0) * 100), 2) as deployments_usage_pct,
    
    -- Features
    st.has_portfolio_rebalancing,
    st.has_market_intelligence,
    st.has_creator_studio,
    st.has_investment_pods,
    st.has_advanced_analytics,
    st.has_white_label,
    st.has_api_access,
    
    -- AI Models
    st.ai_model_access,
    st.can_use_gpt4,
    st.can_use_claude3,
    st.can_use_gemini_pro,
    
    -- Billing
    us.current_period_start,
    us.current_period_end,
    EXTRACT(DAYS FROM (us.current_period_end - NOW())) as days_until_renewal
FROM user_subscriptions us
JOIN subscription_tiers st ON us.tier_id = st.id
WHERE us.subscription_status = 'active';

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE subscription_tiers IS 'Defines available subscription tiers with features and limits';
COMMENT ON TABLE premium_features IS 'Feature flag management for granular access control';
COMMENT ON TABLE user_subscriptions IS 'Tracks user subscription status and billing information';
COMMENT ON TABLE usage_tracking IS 'Monitors feature usage against subscription limits';
COMMENT ON TABLE billing_history IS 'Complete billing transaction history';

-- ============================================================================
-- COMPLETION
-- ============================================================================

SELECT 'Premium Intelligence Tiers schema created successfully!' as status,
       (SELECT COUNT(*) FROM subscription_tiers) as tiers_count,
       (SELECT COUNT(*) FROM premium_features) as features_count,
       (SELECT COUNT(*) FROM user_subscriptions) as sample_subscriptions,
       (SELECT COUNT(*) FROM usage_tracking) as sample_usage_records,
       (SELECT COUNT(*) FROM billing_history) as sample_billing_records;
