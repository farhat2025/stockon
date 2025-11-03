-- Revenue Optimization Engine Database Schema
-- Improvement #10: Dynamic pricing, upselling, cross-selling, and A/B testing

-- Revenue Optimization Table
CREATE TABLE IF NOT EXISTS revenue_optimization (
    optimization_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    strategy_type VARCHAR(50) NOT NULL CHECK (strategy_type IN (
        'dynamic_pricing',
        'upselling',
        'cross_selling', 
        'revenue_diversification',
        'ab_testing'
    )),
    current_price DECIMAL(10,2),
    optimized_price DECIMAL(10,2),
    conversion_rate_before DECIMAL(5,4),
    conversion_rate_after DECIMAL(5,4),
    revenue_impact DECIMAL(10,2),
    upsell_opportunities JSONB,
    crosssell_products JSONB,
    success_probability DECIMAL(5,4) CHECK (success_probability >= 0 AND success_probability <= 1),
    implemented_at TIMESTAMP WITH TIME ZONE,
    performance_metrics JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for optimal query performance
CREATE INDEX IF NOT EXISTS idx_revenue_optimization_strategy_type ON revenue_optimization(strategy_type);
CREATE INDEX IF NOT EXISTS idx_revenue_optimization_created_at ON revenue_optimization(created_at);
CREATE INDEX IF NOT EXISTS idx_revenue_optimization_success_probability ON revenue_optimization(success_probability);
CREATE INDEX IF NOT EXISTS idx_revenue_optimization_revenue_impact ON revenue_optimization(revenue_impact);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_revenue_optimization_updated_at
    BEFORE UPDATE ON revenue_optimization
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Sample data insertion for testing
INSERT INTO revenue_optimization (
    optimization_id,
    strategy_type,
    current_price,
    optimized_price,
    conversion_rate_before,
    conversion_rate_after,
    revenue_impact,
    upsell_opportunities,
    crosssell_products,
    success_probability,
    implemented_at,
    performance_metrics,
    created_at
) VALUES 
(
    gen_random_uuid(),
    'dynamic_pricing',
    99.00,
    109.00,
    0.0450,
    0.0425,
    1500.00,
    '[
        {
            "type": "premium_upgrade",
            "product": "Pro Tier",
            "trigger_score": 0.85,
            "estimated_ltv_increase": 2400,
            "conversion_probability": 0.35
        },
        {
            "type": "feature_addon",
            "product": "Advanced Analytics",
            "trigger_score": 0.72,
            "estimated_ltv_increase": 800,
            "conversion_probability": 0.28
        }
    ]'::jsonb,
    '[]'::jsonb,
    0.78,
    NOW() - INTERVAL '5 days',
    '{
        "price_elasticity": -1.2,
        "market_demand": 0.65,
        "competitor_analysis": {
            "avg_price": 95.50,
            "position": "competitive"
        },
        "test_duration_days": 14,
        "sample_size": 1250
    }'::jsonb,
    NOW() - INTERVAL '5 days'
),
(
    gen_random_uuid(),
    'upselling',
    0.00,
    0.00,
    0.0000,
    0.0000,
    3200.00,
    '[
        {
            "type": "volume_upgrade",
            "product": "Enterprise License",
            "trigger_score": 0.91,
            "estimated_ltv_increase": 4800,
            "conversion_probability": 0.42
        },
        {
            "type": "feature_bundle",
            "product": "Complete Suite",
            "trigger_score": 0.76,
            "estimated_ltv_increase": 2100,
            "conversion_probability": 0.31
        }
    ]'::jsonb,
    '[]'::jsonb,
    0.72,
    NOW() - INTERVAL '3 days',
    '{
        "total_opportunities": 4,
        "avg_conversion_probability": 0.33,
        "trigger_types": ["premium_upgrade", "feature_addon", "volume_upgrade", "feature_bundle"],
        "automation_enabled": true
    }'::jsonb,
    NOW() - INTERVAL '3 days'
),
(
    gen_random_uuid(),
    'cross_selling',
    0.00,
    0.00,
    0.0000,
    0.0000,
    1850.00,
    '[]'::jsonb,
    '[
        {
            "primary_product": "Basic Plan",
            "complementary_product": "Email Marketing Tool",
            "affinity_score": 0.82,
            "bundling_discount": 0.10,
            "seasonal_factor": 1.05,
            "purchase_likelihood": 0.28
        },
        {
            "primary_product": "Basic Plan", 
            "complementary_product": "Customer Support Chat",
            "affinity_score": 0.74,
            "bundling_discount": 0.05,
            "seasonal_factor": 1.00,
            "purchase_likelihood": 0.22
        }
    ]'::jsonb,
    0.68,
    NOW() - INTERVAL '2 days',
    '{
        "total_suggestions": 6,
        "avg_affinity_score": 0.76,
        "bundle_opportunities": 4,
        "placement_strategy": {
            "primary_placement": "checkout_page",
            "secondary_placement": "account_dashboard",
            "trigger_delay": "after_first_purchase"
        }
    }'::jsonb,
    NOW() - INTERVAL '2 days'
),
(
    gen_random_uuid(),
    'revenue_diversification',
    0.00,
    0.00,
    0.0000,
    0.0000,
    170000.00,
    '[]'::jsonb,
    '[]'::jsonb,
    0.65,
    NOW() - INTERVAL '1 day',
    '{
        "concentration_risk": 0.75,
        "current_streams_count": 3,
        "diversification_opportunities": 3,
        "predictability_improvement": 0.25,
        "implementation_roadmap": [
            {
                "phase": 1,
                "stream": "subscription_upgrade",
                "timeline": "3_months",
                "priority": 50000
            },
            {
                "phase": 2,
                "stream": "enterprise_tier",
                "timeline": "6_months", 
                "priority": 120000
            }
        ]
    }'::jsonb,
    NOW() - INTERVAL '1 day'
),
(
    gen_random_uuid(),
    'ab_testing',
    99.00,
    0.00,
    0.0450,
    0.0000,
    0.00,
    '[]'::jsonb,
    '[]'::jsonb,
    0.50,
    NOW(),
    '{
        "test_id": "ab_test_' || substr(gen_random_uuid()::text, 1, 8),
        "variants": [
            {"id": "control", "price": 99.00, "name": "Current Price"},
            {"id": "variant_a", "price": 109.00, "name": "Premium Positioning"},
            {"id": "variant_b", "price": 89.00, "name": "Competitive Pricing"}
        ],
        "allocation": [
            {"variant_id": "control", "allocation_percent": 33.33},
            {"variant_id": "variant_a", "allocation_percent": 33.33},
            {"variant_id": "variant_b", "allocation_percent": 33.34}
        ],
        "start_time": NOW(),
        "duration_days": 21,
        "sample_size_needed": 1500,
        "success_criteria": {
            "primary_metric": "revenue_per_user",
            "minimum_effect_size": 0.05,
            "confidence_level": 0.95,
            "power": 0.8
        }
    }'::jsonb,
    NOW()
);

-- Create view for revenue optimization dashboard
CREATE OR REPLACE VIEW revenue_optimization_summary AS
SELECT 
    strategy_type,
    COUNT(*) as total_optimizations,
    AVG(success_probability) as avg_success_probability,
    SUM(revenue_impact) as total_revenue_impact,
    MAX(created_at) as latest_optimization,
    COUNT(CASE WHEN implemented_at IS NOT NULL THEN 1 END) as implemented_count
FROM revenue_optimization
GROUP BY strategy_type;

-- Create function to get optimization recommendations
CREATE OR REPLACE FUNCTION get_optimization_recommendations(
    p_strategy_type VARCHAR DEFAULT NULL,
    p_min_success_probability DECIMAL DEFAULT 0.5,
    p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
    optimization_id UUID,
    strategy_type VARCHAR,
    current_price DECIMAL,
    optimized_price DECIMAL,
    success_probability DECIMAL,
    revenue_impact DECIMAL,
    recommendations JSONB,
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ro.optimization_id,
        ro.strategy_type,
        ro.current_price,
        ro.optimized_price,
        ro.success_probability,
        ro.revenue_impact,
        ro.performance_metrics->>'recommendations' as recommendations,
        ro.created_at
    FROM revenue_optimization ro
    WHERE (p_strategy_type IS NULL OR ro.strategy_type = p_strategy_type)
        AND ro.success_probability >= p_min_success_probability
        AND ro.implemented_at IS NULL  -- Only show unimplemented optimizations
    ORDER BY ro.success_probability DESC, ro.revenue_impact DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Create function to update optimization performance
CREATE OR REPLACE FUNCTION update_optimization_performance(
    p_optimization_id UUID,
    p_new_revenue_impact DECIMAL,
    p_new_conversion_rate DECIMAL,
    p_performance_update JSONB DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_current_impact DECIMAL;
    v_current_conversion DECIMAL;
BEGIN
    -- Get current metrics
    SELECT revenue_impact, conversion_rate_after 
    INTO v_current_impact, v_current_conversion
    FROM revenue_optimization 
    WHERE optimization_id = p_optimization_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Optimization not found: %', p_optimization_id;
    END IF;
    
    -- Update performance metrics
    UPDATE revenue_optimization 
    SET 
        revenue_impact = COALESCE(p_new_revenue_impact, revenue_impact),
        conversion_rate_after = COALESCE(p_new_conversion_rate, conversion_rate_after),
        performance_metrics = COALESCE(
            performance_metrics || p_performance_update, 
            performance_metrics
        ),
        updated_at = NOW()
    WHERE optimization_id = p_optimization_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Create analytics view for revenue optimization trends
CREATE OR REPLACE VIEW revenue_optimization_trends AS
SELECT 
    DATE_TRUNC('month', created_at) as month,
    strategy_type,
    COUNT(*) as optimizations_count,
    AVG(success_probability) as avg_success_rate,
    SUM(revenue_impact) as total_revenue_impact,
    AVG(revenue_impact) as avg_revenue_impact,
    COUNT(CASE WHEN implemented_at IS NOT NULL THEN 1 END) as implemented_count
FROM revenue_optimization
WHERE created_at >= NOW() - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', created_at), strategy_type
ORDER BY month DESC, strategy_type;

-- Grant permissions (adjust based on your security model)
-- ALTER TABLE revenue_optimization ENABLE ROW LEVEL SECURITY;
-- 
-- CREATE POLICY "Enable read access for authenticated users" ON revenue_optimization
--     FOR SELECT USING (auth.role() = 'authenticated');
-- 
-- CREATE POLICY "Enable insert for service role" ON revenue_optimization
--     FOR INSERT WITH CHECK (auth.role() = 'service_role');
-- 
-- CREATE POLICY "Enable update for service role" ON revenue_optimization
--     FOR UPDATE USING (auth.role() = 'service_role');

-- Add comments for documentation
COMMENT ON TABLE revenue_optimization IS 'Revenue optimization strategies and their performance tracking';
COMMENT ON COLUMN revenue_optimization.optimization_id IS 'Unique identifier for each optimization record';
COMMENT ON COLUMN revenue_optimization.strategy_type IS 'Type of optimization strategy: dynamic_pricing, upselling, cross_selling, revenue_diversification, ab_testing';
COMMENT ON COLUMN revenue_optimization.current_price IS 'Current price before optimization';
COMMENT ON COLUMN revenue_optimization.optimized_price IS 'Suggested optimal price';
COMMENT ON COLUMN revenue_optimization.conversion_rate_before IS 'Conversion rate before optimization';
COMMENT ON COLUMN revenue_optimization.conversion_rate_after IS 'Predicted or actual conversion rate after optimization';
COMMENT ON COLUMN revenue_optimization.revenue_impact IS 'Expected or actual revenue impact in dollars';
COMMENT ON COLUMN revenue_optimization.upsell_opportunities IS 'JSON array of upsell opportunities identified';
COMMENT ON COLUMN revenue_optimization.crosssell_products IS 'JSON array of cross-sell product recommendations';
COMMENT ON COLUMN revenue_optimization.success_probability IS 'Probability of success (0-1) based on historical data and market analysis';
COMMENT ON COLUMN revenue_optimization.performance_metrics IS 'JSON object containing detailed performance metrics and test parameters';
