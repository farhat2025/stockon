-- Migration: agent_marketplace_schema_v2
-- Created at: 1761819290

-- =====================================================
-- Agent-as-a-Service (AaaS) API Marketplace Schema
-- =====================================================

-- =====================================================
-- TABLE: developer_accounts
-- =====================================================
CREATE TABLE IF NOT EXISTS developer_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    company_name VARCHAR(255),
    website_url TEXT,
    contact_email VARCHAR(255) NOT NULL,
    developer_type VARCHAR(50) DEFAULT 'individual',
    tier VARCHAR(50) DEFAULT 'free',
    total_spent DECIMAL(12, 2) DEFAULT 0.00,
    total_api_calls INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    is_verified BOOLEAN DEFAULT FALSE,
    verification_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_endpoints
-- =====================================================
CREATE TABLE IF NOT EXISTS api_endpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID,
    owner_id UUID,
    endpoint_slug VARCHAR(255) UNIQUE NOT NULL,
    api_name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    documentation TEXT,
    sample_code_curl TEXT,
    sample_code_javascript TEXT,
    sample_code_python TEXT,
    input_schema JSONB,
    output_schema JSONB,
    pricing_model VARCHAR(50) DEFAULT 'per_call',
    price_per_call DECIMAL(10, 4) DEFAULT 0.01,
    free_tier_limit INTEGER DEFAULT 100,
    rate_limit_per_minute INTEGER DEFAULT 60,
    rate_limit_per_hour INTEGER DEFAULT 1000,
    rate_limit_per_day INTEGER DEFAULT 10000,
    total_calls INTEGER DEFAULT 0,
    total_revenue DECIMAL(12, 2) DEFAULT 0.00,
    avg_response_time_ms INTEGER,
    success_rate DECIMAL(5, 2) DEFAULT 100.00,
    active_subscribers INTEGER DEFAULT 0,
    version VARCHAR(50) DEFAULT '1.0.0',
    status VARCHAR(50) DEFAULT 'draft',
    is_featured BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_keys
-- =====================================================
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    key_hash VARCHAR(255) UNIQUE NOT NULL,
    key_prefix VARCHAR(20) NOT NULL,
    key_name VARCHAR(255),
    allowed_endpoints JSONB,
    monthly_quota INTEGER DEFAULT 10000,
    current_month_usage INTEGER DEFAULT 0,
    quota_reset_date DATE DEFAULT (CURRENT_DATE + INTERVAL '1 month'),
    last_used_at TIMESTAMP WITH TIME ZONE,
    last_used_ip VARCHAR(45),
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_usage_logs
-- =====================================================
CREATE TABLE IF NOT EXISTS api_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key_id UUID REFERENCES api_keys(id) ON DELETE CASCADE,
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    request_method VARCHAR(10),
    request_path TEXT,
    request_params JSONB,
    request_body JSONB,
    response_status INTEGER,
    response_time_ms INTEGER,
    response_size_bytes INTEGER,
    cost DECIMAL(10, 4),
    is_billable BOOLEAN DEFAULT TRUE,
    ip_address VARCHAR(45),
    user_agent TEXT,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_usage_logs_created_at ON api_usage_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_developer_id ON api_usage_logs(developer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_endpoint_id ON api_usage_logs(endpoint_id, created_at DESC);

-- =====================================================
-- TABLE: revenue_shares
-- =====================================================
CREATE TABLE IF NOT EXISTS revenue_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    owner_id UUID,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_calls INTEGER DEFAULT 0,
    gross_revenue DECIMAL(12, 2) DEFAULT 0.00,
    platform_fee_percentage DECIMAL(5, 2) DEFAULT 30.00,
    platform_fee_amount DECIMAL(12, 2) DEFAULT 0.00,
    owner_share_amount DECIMAL(12, 2) DEFAULT 0.00,
    payout_status VARCHAR(50) DEFAULT 'pending',
    payout_method VARCHAR(50),
    payout_date TIMESTAMP WITH TIME ZONE,
    payout_transaction_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_subscriptions
-- =====================================================
CREATE TABLE IF NOT EXISTS api_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    plan_type VARCHAR(50) DEFAULT 'basic',
    billing_cycle VARCHAR(50) DEFAULT 'monthly',
    monthly_price DECIMAL(10, 2),
    monthly_quota INTEGER,
    status VARCHAR(50) DEFAULT 'active',
    current_period_start DATE,
    current_period_end DATE,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    stripe_subscription_id VARCHAR(255),
    last_billing_date DATE,
    next_billing_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE: api_reviews
-- =====================================================
CREATE TABLE IF NOT EXISTS api_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID REFERENCES api_endpoints(id) ON DELETE CASCADE,
    developer_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    review_text TEXT,
    helpful_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(endpoint_id, developer_id)
);

-- =====================================================
-- INDEXES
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
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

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
-- RLS POLICIES (Simplified - service role bypasses these)
-- =====================================================
ALTER TABLE developer_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_endpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_reviews ENABLE ROW LEVEL SECURITY;

-- Allow service role to bypass RLS
DROP POLICY IF EXISTS "Service role bypass" ON developer_accounts;
CREATE POLICY "Service role bypass" ON developer_accounts FOR ALL USING (true);

DROP POLICY IF EXISTS "Service role bypass" ON api_endpoints;
CREATE POLICY "Service role bypass" ON api_endpoints FOR ALL USING (true);

DROP POLICY IF EXISTS "Service role bypass" ON api_keys;
CREATE POLICY "Service role bypass" ON api_keys FOR ALL USING (true);

DROP POLICY IF EXISTS "Service role bypass" ON api_usage_logs;
CREATE POLICY "Service role bypass" ON api_usage_logs FOR ALL USING (true);

DROP POLICY IF EXISTS "Service role bypass" ON revenue_shares;
CREATE POLICY "Service role bypass" ON revenue_shares FOR ALL USING (true);

DROP POLICY IF EXISTS "Service role bypass" ON api_subscriptions;
CREATE POLICY "Service role bypass" ON api_subscriptions FOR ALL USING (true);

DROP POLICY IF EXISTS "Service role bypass" ON api_reviews;
CREATE POLICY "Service role bypass" ON api_reviews FOR ALL USING (true);
;