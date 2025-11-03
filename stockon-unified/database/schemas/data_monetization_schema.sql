-- =====================================================
-- IMPROVEMENT #21: Data Monetization & API Access
-- =====================================================
-- Description: Monetize platform data through APIs and provide aggregated insights
-- Tables: 5 (data_products, data_consumers, data_access_logs, aggregated_insights, revenue_tracking)
-- Features: Data marketplace, API management, revenue tracking, quality metrics
-- Created: 2025-10-30

-- =====================================================
-- Table 1: data_products - Define available data offerings
-- =====================================================
CREATE TABLE IF NOT EXISTS data_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_name VARCHAR(255) NOT NULL,
    product_type VARCHAR(100) NOT NULL, -- market_insights, trading_signals, performance_metrics, agent_analytics, portfolio_data
    description TEXT NOT NULL,
    data_category VARCHAR(100) NOT NULL, -- real_time, historical, aggregated, raw
    pricing_model VARCHAR(50) NOT NULL, -- free, subscription, pay_per_call, tiered
    base_price_usd DECIMAL(10, 2) DEFAULT 0.00,
    price_per_call_usd DECIMAL(10, 4) DEFAULT 0.00,
    monthly_subscription_usd DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Data specifications
    data_format VARCHAR(50) NOT NULL DEFAULT 'json', -- json, csv, xml, parquet
    update_frequency VARCHAR(50) NOT NULL, -- real_time, hourly, daily, weekly, monthly
    data_retention_days INTEGER DEFAULT 365,
    sample_size INTEGER DEFAULT 1000,
    
    -- Quality metrics
    data_quality_score DECIMAL(5, 2) DEFAULT 95.00, -- 0-100
    freshness_score DECIMAL(5, 2) DEFAULT 100.00, -- 0-100
    completeness_percentage DECIMAL(5, 2) DEFAULT 100.00, -- 0-100
    accuracy_percentage DECIMAL(5, 2) DEFAULT 99.50, -- 0-100
    
    -- Access control
    requires_approval BOOLEAN DEFAULT false,
    access_tier VARCHAR(50) DEFAULT 'public', -- public, premium, enterprise
    rate_limit_per_hour INTEGER DEFAULT 100,
    rate_limit_per_day INTEGER DEFAULT 1000,
    
    -- Metadata
    total_consumers INTEGER DEFAULT 0,
    total_api_calls BIGINT DEFAULT 0,
    total_revenue_usd DECIMAL(12, 2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_quality_score CHECK (data_quality_score >= 0 AND data_quality_score <= 100),
    CONSTRAINT valid_freshness CHECK (freshness_score >= 0 AND freshness_score <= 100),
    CONSTRAINT valid_completeness CHECK (completeness_percentage >= 0 AND completeness_percentage <= 100),
    CONSTRAINT valid_accuracy CHECK (accuracy_percentage >= 0 AND accuracy_percentage <= 100)
);

-- =====================================================
-- Table 2: data_consumers - Manage enterprise clients
-- =====================================================
CREATE TABLE IF NOT EXISTS data_consumers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consumer_name VARCHAR(255) NOT NULL,
    consumer_type VARCHAR(100) NOT NULL, -- individual, startup, enterprise, research, hedge_fund
    email VARCHAR(255) NOT NULL UNIQUE,
    company_name VARCHAR(255),
    industry VARCHAR(100),
    
    -- API credentials
    api_key VARCHAR(255) NOT NULL UNIQUE,
    api_secret VARCHAR(255) NOT NULL,
    webhook_url VARCHAR(500),
    
    -- Subscription details
    subscription_tier VARCHAR(50) NOT NULL DEFAULT 'free', -- free, basic, professional, enterprise, custom
    monthly_quota INTEGER DEFAULT 1000,
    used_quota INTEGER DEFAULT 0,
    overage_allowed BOOLEAN DEFAULT false,
    
    -- Billing information
    billing_cycle VARCHAR(20) DEFAULT 'monthly', -- monthly, quarterly, annual
    next_billing_date DATE,
    payment_method VARCHAR(50), -- credit_card, wire_transfer, crypto
    auto_renew BOOLEAN DEFAULT true,
    
    -- Usage statistics
    total_api_calls BIGINT DEFAULT 0,
    total_spent_usd DECIMAL(12, 2) DEFAULT 0.00,
    average_daily_calls INTEGER DEFAULT 0,
    last_api_call_at TIMESTAMPTZ,
    
    -- Access control
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    approved_at TIMESTAMPTZ,
    approved_by UUID,
    
    -- Metadata
    notes TEXT,
    tags TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_used_quota CHECK (used_quota >= 0 AND used_quota <= monthly_quota + 10000)
);

-- =====================================================
-- Table 3: data_access_logs - Track API usage and billing
-- =====================================================
CREATE TABLE IF NOT EXISTS data_access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consumer_id UUID NOT NULL REFERENCES data_consumers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES data_products(id) ON DELETE CASCADE,
    
    -- Request details
    request_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    request_method VARCHAR(10) NOT NULL, -- GET, POST
    request_endpoint VARCHAR(500) NOT NULL,
    request_parameters JSONB,
    
    -- Response details
    response_status INTEGER NOT NULL, -- 200, 400, 401, 429, 500
    response_time_ms INTEGER NOT NULL,
    response_size_bytes INTEGER NOT NULL,
    data_records_returned INTEGER DEFAULT 0,
    
    -- Billing
    billable BOOLEAN DEFAULT true,
    cost_usd DECIMAL(10, 4) DEFAULT 0.00,
    billing_status VARCHAR(50) DEFAULT 'pending', -- pending, invoiced, paid, failed
    
    -- Quality metrics
    cache_hit BOOLEAN DEFAULT false,
    error_code VARCHAR(50),
    error_message TEXT,
    
    -- Metadata
    ip_address VARCHAR(45),
    user_agent TEXT,
    api_version VARCHAR(20),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- Table 4: aggregated_insights - Store processed market intelligence
-- =====================================================
CREATE TABLE IF NOT EXISTS aggregated_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    insight_type VARCHAR(100) NOT NULL, -- market_trends, agent_performance, portfolio_analytics, trading_signals, risk_analysis
    insight_category VARCHAR(100) NOT NULL, -- crypto, stocks, forex, commodities, ai_agents
    
    -- Insight data
    title VARCHAR(255) NOT NULL,
    summary TEXT NOT NULL,
    detailed_analysis TEXT,
    key_metrics JSONB NOT NULL, -- Flexible JSON structure for various metrics
    
    -- Time period
    time_period VARCHAR(50) NOT NULL, -- hourly, daily, weekly, monthly, quarterly
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    
    -- Data source
    data_sources TEXT[], -- List of source systems
    total_data_points INTEGER NOT NULL DEFAULT 0,
    confidence_level DECIMAL(5, 2) DEFAULT 85.00, -- 0-100
    
    -- Market impact
    market_impact VARCHAR(50), -- high, medium, low
    actionable_recommendations TEXT[],
    predicted_trend VARCHAR(50), -- bullish, bearish, neutral, volatile
    trend_confidence DECIMAL(5, 2) DEFAULT 75.00,
    
    -- Access control
    access_tier VARCHAR(50) DEFAULT 'premium', -- public, premium, enterprise
    is_published BOOLEAN DEFAULT true,
    views_count INTEGER DEFAULT 0,
    
    -- Metadata
    tags TEXT[],
    related_insights UUID[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_confidence CHECK (confidence_level >= 0 AND confidence_level <= 100),
    CONSTRAINT valid_trend_confidence CHECK (trend_confidence >= 0 AND trend_confidence <= 100)
);

-- =====================================================
-- Table 5: revenue_tracking - Monitor data monetization earnings
-- =====================================================
CREATE TABLE IF NOT EXISTS revenue_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    revenue_date DATE NOT NULL,
    revenue_type VARCHAR(100) NOT NULL, -- subscription, api_calls, overage, one_time, enterprise_deal
    
    -- Revenue details
    product_id UUID REFERENCES data_products(id) ON DELETE SET NULL,
    consumer_id UUID REFERENCES data_consumers(id) ON DELETE SET NULL,
    
    -- Amounts
    gross_revenue_usd DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    platform_fee_usd DECIMAL(12, 2) DEFAULT 0.00, -- 10% platform fee
    net_revenue_usd DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    
    -- Volume metrics
    api_calls_count INTEGER DEFAULT 0,
    unique_consumers_count INTEGER DEFAULT 1,
    
    -- Breakdown by tier
    free_tier_calls INTEGER DEFAULT 0,
    basic_tier_revenue_usd DECIMAL(10, 2) DEFAULT 0.00,
    professional_tier_revenue_usd DECIMAL(10, 2) DEFAULT 0.00,
    enterprise_tier_revenue_usd DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Payment details
    payment_status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed, refunded
    payment_method VARCHAR(50),
    transaction_id VARCHAR(255),
    payment_date DATE,
    
    -- Metadata
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_revenue CHECK (gross_revenue_usd >= 0),
    CONSTRAINT valid_net_revenue CHECK (net_revenue_usd >= 0)
);

-- =====================================================
-- Indexes for Performance
-- =====================================================

-- data_products indexes
CREATE INDEX IF NOT EXISTS idx_data_products_type ON data_products(product_type);
CREATE INDEX IF NOT EXISTS idx_data_products_category ON data_products(data_category);
CREATE INDEX IF NOT EXISTS idx_data_products_pricing ON data_products(pricing_model);
CREATE INDEX IF NOT EXISTS idx_data_products_active ON data_products(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_data_products_featured ON data_products(is_featured) WHERE is_featured = true;

-- data_consumers indexes
CREATE INDEX IF NOT EXISTS idx_data_consumers_api_key ON data_consumers(api_key);
CREATE INDEX IF NOT EXISTS idx_data_consumers_email ON data_consumers(email);
CREATE INDEX IF NOT EXISTS idx_data_consumers_tier ON data_consumers(subscription_tier);
CREATE INDEX IF NOT EXISTS idx_data_consumers_active ON data_consumers(is_active) WHERE is_active = true;

-- data_access_logs indexes
CREATE INDEX IF NOT EXISTS idx_data_access_consumer ON data_access_logs(consumer_id);
CREATE INDEX IF NOT EXISTS idx_data_access_product ON data_access_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_data_access_timestamp ON data_access_logs(request_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_data_access_billable ON data_access_logs(billable) WHERE billable = true;
CREATE INDEX IF NOT EXISTS idx_data_access_status ON data_access_logs(response_status);

-- aggregated_insights indexes
CREATE INDEX IF NOT EXISTS idx_insights_type ON aggregated_insights(insight_type);
CREATE INDEX IF NOT EXISTS idx_insights_category ON aggregated_insights(insight_category);
CREATE INDEX IF NOT EXISTS idx_insights_period ON aggregated_insights(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_insights_published ON aggregated_insights(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_insights_access_tier ON aggregated_insights(access_tier);

-- revenue_tracking indexes
CREATE INDEX IF NOT EXISTS idx_revenue_date ON revenue_tracking(revenue_date DESC);
CREATE INDEX IF NOT EXISTS idx_revenue_type ON revenue_tracking(revenue_type);
CREATE INDEX IF NOT EXISTS idx_revenue_product ON revenue_tracking(product_id);
CREATE INDEX IF NOT EXISTS idx_revenue_consumer ON revenue_tracking(consumer_id);
CREATE INDEX IF NOT EXISTS idx_revenue_status ON revenue_tracking(payment_status);

-- =====================================================
-- Functions and Triggers
-- =====================================================

-- Function to update data_products updated_at timestamp
CREATE OR REPLACE FUNCTION update_data_products_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_data_products_timestamp
    BEFORE UPDATE ON data_products
    FOR EACH ROW
    EXECUTE FUNCTION update_data_products_updated_at();

-- Function to update data_consumers updated_at timestamp
CREATE OR REPLACE FUNCTION update_data_consumers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_data_consumers_timestamp
    BEFORE UPDATE ON data_consumers
    FOR EACH ROW
    EXECUTE FUNCTION update_data_consumers_updated_at();

-- Function to calculate net revenue automatically
CREATE OR REPLACE FUNCTION calculate_net_revenue()
RETURNS TRIGGER AS $$
BEGIN
    NEW.platform_fee_usd = NEW.gross_revenue_usd * 0.10; -- 10% platform fee
    NEW.net_revenue_usd = NEW.gross_revenue_usd - NEW.platform_fee_usd;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_net_revenue
    BEFORE INSERT OR UPDATE ON revenue_tracking
    FOR EACH ROW
    EXECUTE FUNCTION calculate_net_revenue();

-- Function to update consumer quota usage
CREATE OR REPLACE FUNCTION update_consumer_quota()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.response_status = 200 AND NEW.billable = true THEN
        UPDATE data_consumers
        SET 
            used_quota = used_quota + 1,
            total_api_calls = total_api_calls + 1,
            last_api_call_at = NEW.request_timestamp
        WHERE id = NEW.consumer_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_consumer_quota
    AFTER INSERT ON data_access_logs
    FOR EACH ROW
    EXECUTE FUNCTION update_consumer_quota();

-- Function to update product statistics
CREATE OR REPLACE FUNCTION update_product_statistics()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.response_status = 200 AND NEW.billable = true THEN
        UPDATE data_products
        SET 
            total_api_calls = total_api_calls + 1,
            total_revenue_usd = total_revenue_usd + NEW.cost_usd
        WHERE id = NEW.product_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_product_statistics
    AFTER INSERT ON data_access_logs
    FOR EACH ROW
    EXECUTE FUNCTION update_product_statistics();

-- =====================================================
-- Sample Data for Testing
-- =====================================================

-- Insert sample data products
INSERT INTO data_products (product_name, product_type, description, data_category, pricing_model, base_price_usd, monthly_subscription_usd, data_format, update_frequency, data_quality_score, freshness_score, access_tier, rate_limit_per_hour, is_featured) VALUES
('Real-Time Market Insights API', 'market_insights', 'Live market data with AI-powered trend analysis and predictions', 'real_time', 'subscription', 0.00, 299.00, 'json', 'real_time', 98.50, 100.00, 'premium', 500, true),
('AI Agent Performance Metrics', 'agent_analytics', 'Comprehensive performance data for all AI agents on the platform', 'aggregated', 'pay_per_call', 0.00, 0.00, 'json', 'hourly', 99.20, 98.50, 'public', 1000, true),
('Historical Trading Signals', 'trading_signals', '5-year historical trading signals with backtested results', 'historical', 'tiered', 499.00, 0.00, 'csv', 'daily', 97.80, 95.00, 'premium', 100, false),
('Portfolio Analytics Dashboard Data', 'portfolio_data', 'Aggregated portfolio performance metrics and optimization insights', 'aggregated', 'subscription', 0.00, 499.00, 'json', 'daily', 99.50, 99.00, 'enterprise', 200, true),
('Market Sentiment Analysis', 'market_insights', 'Real-time sentiment analysis from social media and news sources', 'real_time', 'subscription', 0.00, 199.00, 'json', 'real_time', 96.50, 100.00, 'premium', 300, false);

-- Update product IDs for reference
DO $$
DECLARE
    product_1_id UUID;
    product_2_id UUID;
BEGIN
    SELECT id INTO product_1_id FROM data_products WHERE product_name = 'Real-Time Market Insights API' LIMIT 1;
    SELECT id INTO product_2_id FROM data_products WHERE product_name = 'AI Agent Performance Metrics' LIMIT 1;
    
    -- Insert sample data consumers
    INSERT INTO data_consumers (consumer_name, consumer_type, email, company_name, industry, api_key, api_secret, subscription_tier, monthly_quota, used_quota, total_api_calls, total_spent_usd, is_active, is_verified) VALUES
    ('TechVenture Analytics', 'enterprise', 'api@techventure.io', 'TechVenture Inc', 'Fintech', 'tvk_live_' || substr(md5(random()::text), 1, 32), 'secret_' || substr(md5(random()::text), 1, 32), 'enterprise', 100000, 45230, 145230, 14999.00, true, true),
    ('DataQuant Research', 'research', 'research@dataquant.edu', 'DataQuant University', 'Research', 'dqr_live_' || substr(md5(random()::text), 1, 32), 'secret_' || substr(md5(random()::text), 1, 32), 'professional', 10000, 7820, 27820, 1499.00, true, true),
    ('AlgoTrade Systems', 'startup', 'dev@algotrade.com', 'AlgoTrade', 'Trading', 'ats_live_' || substr(md5(random()::text), 1, 32), 'secret_' || substr(md5(random()::text), 1, 32), 'basic', 1000, 650, 3650, 299.00, true, true),
    ('HedgeFund Capital', 'hedge_fund', 'api@hedgefund.capital', 'HedgeFund Capital LLC', 'Investment', 'hfc_live_' || substr(md5(random()::text), 1, 32), 'secret_' || substr(md5(random()::text), 1, 32), 'enterprise', 50000, 28450, 78450, 7999.00, true, true);
    
    -- Insert sample access logs (last 7 days)
    INSERT INTO data_access_logs (consumer_id, product_id, request_method, request_endpoint, response_status, response_time_ms, response_size_bytes, data_records_returned, billable, cost_usd, request_timestamp)
    SELECT 
        c.id,
        product_1_id,
        'GET',
        '/api/v1/market-insights',
        200,
        floor(random() * 500 + 50)::INTEGER,
        floor(random() * 50000 + 5000)::INTEGER,
        floor(random() * 1000 + 100)::INTEGER,
        true,
        0.05,
        NOW() - (random() * interval '7 days')
    FROM data_consumers c
    CROSS JOIN generate_series(1, 10)
    WHERE c.is_active = true;
    
    -- Insert aggregated insights
    INSERT INTO aggregated_insights (insight_type, insight_category, title, summary, detailed_analysis, key_metrics, time_period, period_start, period_end, confidence_level, market_impact, predicted_trend, trend_confidence, access_tier, is_published) VALUES
    ('market_trends', 'crypto', 'Bitcoin Bullish Momentum Building', 'Strong buying pressure detected across major exchanges with increasing institutional interest', 'Technical analysis shows breakout above key resistance levels with volume confirmation. On-chain metrics indicate accumulation by long-term holders. Institutional flows remain positive with 24% increase in corporate treasury allocations.', '{"price_change_24h": 5.2, "volume_increase": 34, "institutional_flow": 245000000, "sentiment_score": 82}', 'daily', NOW() - interval '1 day', NOW(), 88.50, 'high', 'bullish', 85.00, 'premium', true),
    ('agent_performance', 'ai_agents', 'Top-Performing AI Agents Q4 2025', 'Analysis of best-performing AI agents with 95%+ accuracy rates', 'Comprehensive performance review identifies 12 AI agents exceeding benchmark metrics. Key success factors include advanced ML algorithms, real-time data integration, and adaptive learning capabilities. Average ROI improvement of 340% compared to baseline.', '{"top_agents_count": 12, "avg_accuracy": 96.7, "avg_roi": 340, "total_trades": 15680}', 'quarterly', NOW() - interval '90 days', NOW(), 94.00, 'medium', 'neutral', 90.00, 'public', true),
    ('trading_signals', 'forex', 'EUR/USD Technical Breakout Alert', 'Major currency pair showing strong technical setup for bullish reversal', 'Multiple timeframe analysis confirms bullish divergence on RSI and MACD. Price action formed higher lows while indicators showed higher lows, suggesting accumulation. Key resistance at 1.0950 with targets at 1.1100.', '{"current_price": 1.0875, "support": 1.0750, "resistance": 1.0950, "target": 1.1100, "stop_loss": 1.0820}', 'hourly', NOW() - interval '6 hours', NOW(), 82.00, 'medium', 'bullish', 78.50, 'premium', true);
    
    -- Insert revenue tracking records
    INSERT INTO revenue_tracking (revenue_date, revenue_type, product_id, consumer_id, gross_revenue_usd, api_calls_count, payment_status, payment_method)
    SELECT 
        CURRENT_DATE - (random() * 30)::INTEGER,
        'api_calls',
        product_1_id,
        c.id,
        floor(random() * 1000 + 100)::DECIMAL,
        floor(random() * 500 + 50)::INTEGER,
        'completed',
        'credit_card'
    FROM data_consumers c
    WHERE c.is_active = true;
    
    -- Add monthly subscription revenue
    INSERT INTO revenue_tracking (revenue_date, revenue_type, product_id, gross_revenue_usd, unique_consumers_count, payment_status, payment_method)
    VALUES
    (CURRENT_DATE, 'subscription', product_1_id, 2997.00, 10, 'completed', 'credit_card'),
    (CURRENT_DATE - 1, 'subscription', product_1_id, 1499.00, 5, 'completed', 'wire_transfer');
END $$;

-- =====================================================
-- Views for Analytics
-- =====================================================

-- View: Daily revenue summary
CREATE OR REPLACE VIEW daily_revenue_summary AS
SELECT 
    revenue_date,
    SUM(gross_revenue_usd) as total_gross_revenue,
    SUM(net_revenue_usd) as total_net_revenue,
    SUM(api_calls_count) as total_api_calls,
    COUNT(DISTINCT consumer_id) as unique_consumers,
    AVG(gross_revenue_usd) as avg_revenue_per_transaction
FROM revenue_tracking
WHERE payment_status = 'completed'
GROUP BY revenue_date
ORDER BY revenue_date DESC;

-- View: Product performance metrics
CREATE OR REPLACE VIEW product_performance_metrics AS
SELECT 
    dp.id,
    dp.product_name,
    dp.product_type,
    dp.pricing_model,
    dp.total_consumers,
    dp.total_api_calls,
    dp.total_revenue_usd,
    dp.data_quality_score,
    dp.freshness_score,
    COUNT(DISTINCT dal.consumer_id) as active_consumers_30d,
    AVG(dal.response_time_ms) as avg_response_time_ms,
    SUM(CASE WHEN dal.response_status = 200 THEN 1 ELSE 0 END)::FLOAT / NULLIF(COUNT(*), 0) * 100 as success_rate
FROM data_products dp
LEFT JOIN data_access_logs dal ON dp.id = dal.product_id 
    AND dal.request_timestamp > NOW() - interval '30 days'
GROUP BY dp.id, dp.product_name, dp.product_type, dp.pricing_model, 
         dp.total_consumers, dp.total_api_calls, dp.total_revenue_usd,
         dp.data_quality_score, dp.freshness_score
ORDER BY dp.total_revenue_usd DESC;

-- View: Consumer usage analytics
CREATE OR REPLACE VIEW consumer_usage_analytics AS
SELECT 
    dc.id,
    dc.consumer_name,
    dc.consumer_type,
    dc.subscription_tier,
    dc.monthly_quota,
    dc.used_quota,
    (dc.used_quota::FLOAT / NULLIF(dc.monthly_quota, 0) * 100) as quota_usage_percentage,
    dc.total_api_calls,
    dc.total_spent_usd,
    COUNT(DISTINCT dal.product_id) as products_accessed,
    MAX(dal.request_timestamp) as last_access_time,
    AVG(CASE WHEN dal.response_status = 200 THEN 1 ELSE 0 END)::FLOAT * 100 as success_rate
FROM data_consumers dc
LEFT JOIN data_access_logs dal ON dc.id = dal.consumer_id
    AND dal.request_timestamp > NOW() - interval '30 days'
GROUP BY dc.id, dc.consumer_name, dc.consumer_type, dc.subscription_tier,
         dc.monthly_quota, dc.used_quota, dc.total_api_calls, dc.total_spent_usd
ORDER BY dc.total_spent_usd DESC;

-- =====================================================
-- Grant Permissions (Adjust as needed for your setup)
-- =====================================================
-- Note: In production, configure RLS (Row Level Security) policies

-- GRANT SELECT, INSERT, UPDATE ON data_products TO authenticated;
-- GRANT SELECT ON data_products TO anon;
-- GRANT ALL ON data_consumers TO authenticated;
-- GRANT INSERT ON data_access_logs TO authenticated;
-- GRANT SELECT ON aggregated_insights TO authenticated;
-- GRANT SELECT ON revenue_tracking TO authenticated;

-- =====================================================
-- Success Message
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE '✅ Data Monetization Schema Created Successfully!';
    RAISE NOTICE '📊 Tables: 5 (data_products, data_consumers, data_access_logs, aggregated_insights, revenue_tracking)';
    RAISE NOTICE '📈 Views: 3 (daily_revenue_summary, product_performance_metrics, consumer_usage_analytics)';
    RAISE NOTICE '🔧 Functions: 4 automated triggers for quota tracking and revenue calculation';
    RAISE NOTICE '✨ Sample data seeded for testing';
END $$;
