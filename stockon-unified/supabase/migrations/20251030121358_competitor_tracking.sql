-- Competitor Tracking Table Schema
-- Stores comprehensive competitor intelligence data for strategic analysis

CREATE TABLE IF NOT EXISTS competitor_tracking (
    -- Primary identification
    competitor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competitor_name VARCHAR(255) NOT NULL,
    website_url TEXT NOT NULL,
    
    -- Market positioning and strategy
    market_position VARCHAR(100) NOT NULL CHECK (market_position IN (
        'market_leader', 'challenger', 'follower', 'niche_player', 'emerging'
    )),
    
    -- Pricing intelligence
    pricing_tier VARCHAR(50) NOT NULL CHECK (pricing_tier IN (
        'premium', 'mid_market', 'budget', 'freemium', 'enterprise'
    )),
    current_pricing DECIMAL(10,2),
    pricing_model VARCHAR(50) CHECK (pricing_model IN (
        'subscription', 'one_time', 'usage_based', 'tiered', 'custom'
    )),
    last_pricing_update TIMESTAMP,
    
    -- Feature and capability tracking
    key_features TEXT[], -- Array of key features/capabilities
    strength_areas TEXT[], -- Areas where competitor excels
    weakness_areas TEXT[], -- Identified weaknesses or gaps
    technology_stack TEXT[], -- Known technology implementations
    
    -- Market intelligence
    market_share_percent DECIMAL(5,2) CHECK (market_share_percent >= 0 AND market_share_percent <= 100),
    threat_level VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (threat_level IN (
        'low', 'medium', 'high', 'critical'
    )),
    
    -- Competitive positioning
    unique_value_proposition TEXT,
    target_customer_segments TEXT[],
    go_to_market_strategy TEXT,
    competitive_advantages TEXT[],
    competitive_disadvantages TEXT[],
    
    -- Financial and business metrics (estimated)
    estimated_revenue DECIMAL(15,2),
    employee_count INTEGER,
    funding_stage VARCHAR(50) CHECK (funding_stage IN (
        'bootstrapped', 'seed', 'series_a', 'series_b', 'series_c', 'public', 'acquired'
    )),
    annual_growth_rate DECIMAL(5,2),
    
    -- Content and marketing intelligence
    content_strategy TEXT,
    marketing_channels TEXT[],
    social_media_presence JSONB, -- Social media metrics and presence
    brand_positioning TEXT,
    
    -- Product and service details
    product_categories TEXT[],
    service_offerings TEXT[],
    integration_capabilities TEXT[],
    supported_platforms TEXT[],
    
    -- Geographic and market scope
    primary_markets TEXT[], -- Geographic markets they serve
    international_presence BOOLEAN DEFAULT FALSE,
    localization_support TEXT[],
    
    -- Performance and reliability metrics
    uptime_percentage DECIMAL(5,2),
    customer_satisfaction_score DECIMAL(3,2),
    net_promoter_score INTEGER,
    support_quality_rating DECIMAL(3,2),
    
    -- Intelligence data and metadata
    last_update TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Flexible metadata storage for additional insights
    tracking_metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Status and monitoring flags
    is_active BOOLEAN DEFAULT TRUE,
    monitoring_enabled BOOLEAN DEFAULT TRUE,
    auto_update_enabled BOOLEAN DEFAULT FALSE,
    
    -- Audit trail
    last_data_collection TIMESTAMP,
    data_source VARCHAR(255),
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    
    -- Constraint for reasonable market share
    CONSTRAINT valid_market_share CHECK (market_share_percent IS NULL OR (market_share_percent >= 0 AND market_share_percent <= 100)),
    
    -- Constraint for reasonable growth rate
    CONSTRAINT reasonable_growth_rate CHECK (annual_growth_rate IS NULL OR annual_growth_rate >= -100 AND annual_growth_rate <= 1000),
    
    -- Constraint for positive numbers
    CONSTRAINT positive_numbers CHECK (
        (estimated_revenue IS NULL OR estimated_revenue > 0) AND
        (employee_count IS NULL OR employee_count > 0) AND
        (current_pricing IS NULL OR current_pricing >= 0) AND
        (uptime_percentage IS NULL OR uptime_percentage >= 0) AND
        (uptime_percentage IS NULL OR uptime_percentage <= 100) AND
        (customer_satisfaction_score IS NULL OR (customer_satisfaction_score >= 0 AND customer_satisfaction_score <= 5)) AND
        (net_promoter_score IS NULL OR (net_promoter_score >= -100 AND net_promoter_score <= 100))
    )
);

-- Create indexes for optimal query performance
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_market_position ON competitor_tracking(market_position);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_pricing_tier ON competitor_tracking(pricing_tier);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_threat_level ON competitor_tracking(threat_level);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_market_share ON competitor_tracking(market_share_percent);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_active ON competitor_tracking(is_active, monitoring_enabled);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_updated ON competitor_tracking(updated_at);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_growth_rate ON competitor_tracking(annual_growth_rate);

-- Full-text search indexes for content analysis
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_name_search ON competitor_tracking USING gin(to_tsvector('english', competitor_name));
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_features_search ON competitor_tracking USING gin(key_features);
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_metadata_search ON competitor_tracking USING gin(tracking_metadata);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
CREATE TRIGGER update_competitor_tracking_updated_at 
    BEFORE UPDATE ON competitor_tracking 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create views for common analysis queries

-- Market overview view
CREATE OR REPLACE VIEW competitor_market_overview AS
SELECT 
    market_position,
    COUNT(*) as competitor_count,
    AVG(market_share_percent) as avg_market_share,
    SUM(market_share_percent) as total_tracked_share,
    AVG(annual_growth_rate) as avg_growth_rate,
    COUNT(CASE WHEN threat_level = 'high' OR threat_level = 'critical' THEN 1 END) as high_threat_count
FROM competitor_tracking 
WHERE is_active = TRUE 
GROUP BY market_position;

-- Pricing analysis view
CREATE OR REPLACE VIEW competitor_pricing_analysis AS
SELECT 
    pricing_tier,
    COUNT(*) as competitor_count,
    AVG(current_pricing) as avg_price,
    MIN(current_pricing) as min_price,
    MAX(current_pricing) as max_price,
    AVG(CASE 
        WHEN current_pricing IS NOT NULL AND previous_pricing IS NOT NULL 
        THEN ((current_pricing - previous_pricing) / previous_pricing * 100) 
        ELSE NULL 
    END) as avg_price_change_percent
FROM competitor_tracking ct
LEFT JOIN (
    SELECT 
        competitor_id,
        current_pricing as previous_pricing
    FROM competitor_tracking_history
    WHERE collected_at = (
        SELECT MAX(collected_at) 
        FROM competitor_tracking_history cth 
        WHERE cth.competitor_id = competitor_tracking_history.competitor_id
    )
) price_history ON ct.competitor_id = price_history.competitor_id
WHERE ct.is_active = TRUE
GROUP BY pricing_tier;

-- Feature comparison view
CREATE OR REPLACE VIEW competitor_feature_matrix AS
SELECT 
    competitor_name,
    market_position,
    threat_level,
    key_features,
    strength_areas,
    weakness_areas,
    last_update
FROM competitor_tracking
WHERE is_active = TRUE
ORDER BY 
    CASE threat_level 
        WHEN 'critical' THEN 1 
        WHEN 'high' THEN 2 
        WHEN 'medium' THEN 3 
        WHEN 'low' THEN 4 
    END,
    market_share_percent DESC;

-- Create competitor tracking history table for change tracking
CREATE TABLE IF NOT EXISTS competitor_tracking_history (
    history_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competitor_id UUID NOT NULL REFERENCES competitor_tracking(competitor_id) ON DELETE CASCADE,
    collected_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Snapshot of key metrics for trend analysis
    market_share_snapshot DECIMAL(5,2),
    pricing_snapshot DECIMAL(10,2),
    threat_level_snapshot VARCHAR(20),
    feature_count_snapshot INTEGER,
    employee_count_snapshot INTEGER,
    
    -- Additional metadata
    collection_method VARCHAR(100),
    data_quality_score DECIMAL(3,2),
    notes TEXT,
    
    CONSTRAINT valid_threat_level_snapshot CHECK (
        threat_level_snapshot IN ('low', 'medium', 'high', 'critical')
    )
);

-- Index for history table
CREATE INDEX IF NOT EXISTS idx_competitor_tracking_history_competitor 
    ON competitor_tracking_history(competitor_id, collected_at);

-- Create function to capture competitor snapshots
CREATE OR REPLACE FUNCTION capture_competitor_snapshot(competitor_uuid UUID)
RETURNS VOID AS $$
BEGIN
    INSERT INTO competitor_tracking_history (
        competitor_id,
        market_share_snapshot,
        pricing_snapshot,
        threat_level_snapshot,
        feature_count_snapshot,
        employee_count_snapshot,
        collection_method,
        data_quality_score
    )
    SELECT 
        competitor_id,
        market_share_percent,
        current_pricing,
        threat_level,
        array_length(key_features, 1),
        employee_count,
        'automated_snapshot',
        confidence_score
    FROM competitor_tracking
    WHERE competitor_id = competitor_uuid;
END;
$$ LANGUAGE plpgsql;

-- Create function to get competitor trends
CREATE OR REPLACE FUNCTION get_competitor_trends(competitor_uuid UUID, days_back INTEGER DEFAULT 90)
RETURNS TABLE(
    collection_date DATE,
    market_share_trend DECIMAL(5,2),
    pricing_trend DECIMAL(10,2),
    threat_trend VARCHAR(20),
    feature_trend INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        cth.collected_at::DATE as collection_date,
        cth.market_share_snapshot as market_share_trend,
        cth.pricing_snapshot as pricing_trend,
        cth.threat_level_snapshot as threat_trend,
        cth.feature_count_snapshot as feature_trend
    FROM competitor_tracking_history cth
    WHERE cth.competitor_id = competitor_uuid
      AND cth.collected_at >= CURRENT_DATE - INTERVAL '1 day' * days_back
    ORDER BY cth.collected_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Create RLS (Row Level Security) policies
ALTER TABLE competitor_tracking ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to read all competitor data
CREATE POLICY "Authenticated users can view competitor tracking data"
    ON competitor_tracking
    FOR SELECT
    TO authenticated
    USING (TRUE);

-- Policy for authenticated users to insert competitor data
CREATE POLICY "Authenticated users can insert competitor tracking data"
    ON competitor_tracking
    FOR INSERT
    TO authenticated
    WITH CHECK (TRUE);

-- Policy for authenticated users to update competitor data
CREATE POLICY "Authenticated users can update competitor tracking data"
    ON competitor_tracking
    FOR UPDATE
    TO authenticated
    USING (TRUE);

-- Policy for authenticated users to delete competitor data
CREATE POLICY "Authenticated users can delete competitor tracking data"
    ON competitor_tracking
    FOR DELETE
    TO authenticated
    USING (TRUE);

-- Enable RLS for history table as well
ALTER TABLE competitor_tracking_history ENABLE ROW LEVEL SECURITY;

-- Similar policies for history table
CREATE POLICY "Authenticated users can view competitor tracking history"
    ON competitor_tracking_history
    FOR SELECT
    TO authenticated
    USING (TRUE);

CREATE POLICY "Authenticated users can insert competitor tracking history"
    ON competitor_tracking_history
    FOR INSERT
    TO authenticated
    WITH CHECK (TRUE);

-- Create function to analyze competitive gaps
CREATE OR REPLACE FUNCTION identify_competitive_gaps()
RETURNS TABLE(
    feature_category TEXT,
    gap_description TEXT,
    affected_competitors INTEGER,
    opportunity_score DECIMAL(4,2)
) AS $$
BEGIN
    RETURN QUERY
    WITH feature_analysis AS (
        SELECT 
            unnest(key_features) as feature,
            count(*) as competitor_count
        FROM competitor_tracking
        WHERE is_active = TRUE
        GROUP BY unnest(key_features)
    ),
    missing_features AS (
        SELECT 
            fa.feature as feature_category,
            'Limited adoption of ' || fa.feature as gap_description,
            fa.competitor_count,
            -- Calculate opportunity score based on low adoption
            ROUND((10.0 - fa.competitor_count)::DECIMAL / 10.0, 2) as opportunity_score
        FROM feature_analysis fa
        WHERE fa.competitor_count <= 3  -- Features with low adoption
        ORDER BY opportunity_score DESC
    )
    SELECT * FROM missing_features;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON competitor_tracking TO authenticated;
GRANT SELECT, INSERT ON competitor_tracking_history TO authenticated;
GRANT EXECUTE ON FUNCTION capture_competitor_snapshot(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_competitor_trends(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION identify_competitive_gaps() TO authenticated;

-- Create comments for documentation
COMMENT ON TABLE competitor_tracking IS 'Comprehensive competitor intelligence data for strategic analysis and competitive monitoring';
COMMENT ON TABLE competitor_tracking_history IS 'Historical snapshots of competitor data for trend analysis';
COMMENT ON COLUMN competitor_tracking.competitor_id IS 'Unique identifier for the competitor';
COMMENT ON COLUMN competitor_tracking.market_position IS 'Competitive position: leader, challenger, follower, niche player, or emerging';
COMMENT ON COLUMN competitor_tracking.threat_level IS 'Assessment of competitive threat: low, medium, high, or critical';
COMMENT ON COLUMN competitor_tracking.tracking_metadata IS 'Flexible JSONB storage for additional competitive intelligence';
COMMENT ON COLUMN competitor_tracking.confidence_score IS 'Confidence level in the data quality (0-1 scale)';

-- Example data insertion (optional - for testing)
-- Uncomment and modify as needed for initial setup
/*
INSERT INTO competitor_tracking (
    competitor_name,
    website_url,
    market_position,
    pricing_tier,
    current_pricing,
    key_features,
    strength_areas,
    weakness_areas,
    market_share_percent,
    threat_level,
    unique_value_proposition,
    target_customer_segments,
    annual_growth_rate,
    employee_count,
    tracking_metadata
) VALUES 
(
    'TechLeader Pro',
    'https://techleader.com',
    'market_leader',
    'premium',
    299.99,
    ARRAY['Advanced Analytics', 'AI Integration', 'Enterprise Security', 'API Access'],
    ARRAY['Strong Brand Recognition', 'Enterprise Customer Base', 'Advanced Technology'],
    ARRAY['High Pricing', 'Complex Setup', 'Limited SMB Support'],
    28.5,
    'high',
    'Enterprise-grade solutions with cutting-edge AI capabilities',
    ARRAY['Fortune 500', 'Enterprise', 'Government'],
    15.2,
    500,
    '{"founding_year": 2010, "headquarters": "San Francisco", "recent_funding": "Series C"}'
),
(
    'BudgetInnovate',
    'https://budgetinnovate.com',
    'challenger',
    'budget',
    49.99,
    ARRAY['Basic Analytics', 'Mobile App', 'Email Support', 'Basic Integrations'],
    ARRAY['Competitive Pricing', 'User-Friendly Interface', 'Quick Setup'],
    ARRAY['Limited Features', 'Basic Support', 'Scalability Concerns'],
    12.3,
    'medium',
    'Affordable, easy-to-use solutions for growing businesses',
    ARRAY['Small Business', 'Startups', 'Freelancers'],
    45.8,
    50,
    '{"founding_year": 2019, "headquarters": "Austin", "recent_funding": "Seed"}'
);
*/