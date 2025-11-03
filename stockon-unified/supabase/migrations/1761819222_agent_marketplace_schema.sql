-- Migration: agent_marketplace_schema
-- Created at: 1761819222

-- =====================================================
-- Agent-as-a-Service (AaaS) API Marketplace Schema
-- =====================================================
-- This schema supports a complete API marketplace where high-performing 
-- agents can be offered as APIs for third-party developers with:
-- - API key generation and management
-- - Usage tracking and billing
-- - Rate limiting and quota management
-- - Revenue sharing for agent owners
-- =====================================================

-- =====================================================
-- TABLE: developer_accounts
-- Purpose: Manages developer accounts in the marketplace
-- =====================================================
CREATE TABLE IF NOT EXISTS developer_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    company_name VARCHAR(255),
    website_url TEXT,
    contact_email VARCHAR(255) NOT NULL,
    developer_type VARCHAR(50) DEFAULT 'individual', -- individual, startup, enterprise
    tier VARCHAR(50) DEFAULT 'free', -- free, pro, enterprise
    total_spent DECIMAL(12, 2) DEFAULT 0.00,
    total_api_calls INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active', -- active, suspended, cancelled
    is_verified BOOLEAN DEFAULT FALSE,
    verification_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_endpoints
-- Purpose: Published agent APIs available in the marketplace
-- =====================================================
CREATE TABLE IF NOT EXISTS api_endpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- API Details
    endpoint_slug VARCHAR(255) UNIQUE NOT NULL,
    api_name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100), -- analytics, automation, research, content, etc.
    
    -- Documentation
    documentation TEXT, -- Full API documentation in markdown
    sample_code_curl TEXT,
    sample_code_javascript TEXT,
    sample_code_python TEXT,
    input_schema JSONB, -- JSON schema for request validation
    output_schema JSONB, -- JSON schema for response
    
    -- Pricing & Limits
    pricing_model VARCHAR(50) DEFAULT 'per_call', -- per_call, subscription, freemium
    price_per_call DECIMAL(10, 4) DEFAULT 0.01, -- Price in dollars per API call
    free_tier_limit INTEGER DEFAULT 100, -- Free calls per month
    
    -- Rate Limiting
    rate_limit_per_minute INTEGER DEFAULT 60,
    rate_limit_per_hour INTEGER DEFAULT 1000,
    rate_limit_per_day INTEGER DEFAULT 10000,
    
    -- Performance & Stats
    total_calls INTEGER DEFAULT 0,
    total_revenue DECIMAL(12, 2) DEFAULT 0.00,
    avg_response_time_ms INTEGER,
    success_rate DECIMAL(5, 2) DEFAULT 100.00,
    active_subscribers INTEGER DEFAULT 0,
    
    -- Metadata
    version VARCHAR(50) DEFAULT '1.0.0',
    status VARCHAR(50) DEFAULT 'draft', -- draft, published, deprecated
    is_featured BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_keys
-- Purpose: API key management for developer access
-- =====================================================
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    
    -- Key Details
    key_hash VARCHAR(255) UNIQUE NOT NULL, -- SHA-256 hash of the actual key
    key_prefix VARCHAR(20) NOT NULL, -- First 8 chars for display (e.g., "sk_live_")
    key_name VARCHAR(255), -- User-friendly name for the key
    
    -- Permissions & Limits
    allowed_endpoints JSONB, -- Array of endpoint IDs or null for all
    monthly_quota INTEGER DEFAULT 10000,
    current_month_usage INTEGER DEFAULT 0,
    quota_reset_date DATE DEFAULT (CURRENT_DATE + INTERVAL '1 month'),
    
    -- Security
    last_used_at TIMESTAMP WITH TIME ZONE,
    last_used_ip VARCHAR(45),
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_usage_logs
-- Purpose: Detailed logging of all API calls for billing and analytics
-- =====================================================
CREATE TABLE IF NOT EXISTS api_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key_id UUID REFERENCES api_keys(id) ON DELETE CASCADE,
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    
    -- Request Details
    request_method VARCHAR(10),
    request_path TEXT,
    request_params JSONB,
    request_body JSONB,
    
    -- Response Details
    response_status INTEGER,
    response_time_ms INTEGER,
    response_size_bytes INTEGER,
    
    -- Billing
    cost DECIMAL(10, 4), -- Cost of this specific call
    is_billable BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    ip_address VARCHAR(45),
    user_agent TEXT,
    error_message TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster querying by date range
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_created_at ON api_usage_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_developer_id ON api_usage_logs(developer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_endpoint_id ON api_usage_logs(endpoint_id, created_at DESC);

-- =====================================================
-- TABLE: revenue_shares
-- Purpose: Track revenue sharing between platform and agent owners
-- =====================================================
CREATE TABLE IF NOT EXISTS revenue_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Revenue Details
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_calls INTEGER DEFAULT 0,
    gross_revenue DECIMAL(12, 2) DEFAULT 0.00,
    
    -- Revenue Split (default: 70% owner, 30% platform)
    platform_fee_percentage DECIMAL(5, 2) DEFAULT 30.00,
    platform_fee_amount DECIMAL(12, 2) DEFAULT 0.00,
    owner_share_amount DECIMAL(12, 2) DEFAULT 0.00,
    
    -- Payout Status
    payout_status VARCHAR(50) DEFAULT 'pending', -- pending, processing, paid, failed
    payout_method VARCHAR(50), -- stripe, paypal, wire_transfer
    payout_date TIMESTAMP WITH TIME ZONE,
    payout_transaction_id VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_subscriptions
-- Purpose: Manage subscription-based API access
-- =====================================================
CREATE TABLE IF NOT EXISTS api_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    
    -- Subscription Details
    plan_type VARCHAR(50) DEFAULT 'basic', -- basic, pro, enterprise
    billing_cycle VARCHAR(50) DEFAULT 'monthly', -- monthly, annual
    monthly_price DECIMAL(10, 2),
    monthly_quota INTEGER,
    
    -- Status
    status VARCHAR(50) DEFAULT 'active', -- active, cancelled, expired
    current_period_start DATE,
    current_period_end DATE,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    
    -- Billing
    stripe_subscription_id VARCHAR(255),
    last_billing_date DATE,
    next_billing_date DATE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_reviews
-- Purpose: Developer reviews and ratings for APIs
-- =====================================================
CREATE TABLE IF NOT EXISTS api_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    review_text TEXT,
    
    -- Helpfulness
    helpful_count INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Prevent duplicate reviews
    UNIQUE(endpoint_id, developer_id)
);

-- =====================================================
-- INDEXES for Performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_api_endpoints_status ON api_endpoints(status) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_api_endpoints_category ON api_endpoints(category);
CREATE INDEX IF NOT EXISTS idx_api_endpoints_featured ON api_endpoints(is_featured) WHERE is_featured = TRUE;

CREATE INDEX IF NOT EXISTS idx_api_keys_developer ON api_keys(developer_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);

CREATE INDEX IF NOT EXISTS idx_revenue_shares_owner ON revenue_shares(owner_id, period_end DESC);
CREATE INDEX IF NOT EXISTS idx_revenue_shares_endpoint ON revenue_shares(endpoint_id, period_end DESC);

CREATE INDEX IF NOT EXISTS idx_subscriptions_developer ON api_subscriptions(developer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON api_subscriptions(status) WHERE status = 'active';

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_developer_accounts_updated_at ON developer_accounts;
CREATE TRIGGER update_developer_accounts_updated_at BEFORE UPDATE ON developer_accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_api_endpoints_updated_at ON api_endpoints;
CREATE TRIGGER update_api_endpoints_updated_at BEFORE UPDATE ON api_endpoints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_api_keys_updated_at ON api_keys;
CREATE TRIGGER update_api_keys_updated_at BEFORE UPDATE ON api_keys
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_revenue_shares_updated_at ON revenue_shares;
CREATE TRIGGER update_revenue_shares_updated_at BEFORE UPDATE ON revenue_shares
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_api_subscriptions_updated_at ON api_subscriptions;
CREATE TRIGGER update_api_subscriptions_updated_at BEFORE UPDATE ON api_subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically calculate revenue shares
CREATE OR REPLACE FUNCTION calculate_revenue_share()
RETURNS TRIGGER AS $$
BEGIN
    NEW.platform_fee_amount = NEW.gross_revenue * (NEW.platform_fee_percentage / 100.0);
    NEW.owner_share_amount = NEW.gross_revenue - NEW.platform_fee_amount;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS calculate_revenue_share_trigger ON revenue_shares;
CREATE TRIGGER calculate_revenue_share_trigger BEFORE INSERT OR UPDATE ON revenue_shares
    FOR EACH ROW EXECUTE FUNCTION calculate_revenue_share();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS
ALTER TABLE developer_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_endpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_reviews ENABLE ROW LEVEL SECURITY;

-- Developer Accounts Policies
DROP POLICY IF EXISTS "Developers can view their own account" ON developer_accounts;
CREATE POLICY "Developers can view their own account"
    ON developer_accounts FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Developers can update their own account" ON developer_accounts;
CREATE POLICY "Developers can update their own account"
    ON developer_accounts FOR UPDATE
    USING (auth.uid() = user_id);

-- API Endpoints Policies (Public read for published, owner write)
DROP POLICY IF EXISTS "Anyone can view published API endpoints" ON api_endpoints;
CREATE POLICY "Anyone can view published API endpoints"
    ON api_endpoints FOR SELECT
    USING (status = 'published' OR auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can manage their API endpoints" ON api_endpoints;
CREATE POLICY "Owners can manage their API endpoints"
    ON api_endpoints FOR ALL
    USING (auth.uid() = owner_id);

-- API Keys Policies
DROP POLICY IF EXISTS "Developers can view their own API keys" ON api_keys;
CREATE POLICY "Developers can view their own API keys"
    ON api_keys FOR SELECT
    USING (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Developers can manage their own API keys" ON api_keys;
CREATE POLICY "Developers can manage their own API keys"
    ON api_keys FOR ALL
    USING (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

-- Usage Logs Policies
DROP POLICY IF EXISTS "Developers can view their own usage logs" ON api_usage_logs;
CREATE POLICY "Developers can view their own usage logs"
    ON api_usage_logs FOR SELECT
    USING (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

-- Revenue Shares Policies
DROP POLICY IF EXISTS "Owners can view their revenue shares" ON revenue_shares;
CREATE POLICY "Owners can view their revenue shares"
    ON revenue_shares FOR SELECT
    USING (auth.uid() = owner_id);

-- Subscriptions Policies
DROP POLICY IF EXISTS "Developers can view their subscriptions" ON api_subscriptions;
CREATE POLICY "Developers can view their subscriptions"
    ON api_subscriptions FOR SELECT
    USING (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));

-- Reviews Policies
DROP POLICY IF EXISTS "Anyone can view reviews" ON api_reviews;
CREATE POLICY "Anyone can view reviews"
    ON api_reviews FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Developers can create reviews" ON api_reviews;
CREATE POLICY "Developers can create reviews"
    ON api_reviews FOR INSERT
    WITH CHECK (developer_id IN (SELECT id FROM developer_accounts WHERE user_id = auth.uid()));
;