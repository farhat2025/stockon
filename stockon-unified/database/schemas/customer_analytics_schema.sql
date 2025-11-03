-- Customer Analytics & Retention Engine Database Schema
-- Creates customer_analytics table for CLV tracking, churn prediction, and retention campaigns

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop table if it exists (for development/updates)
-- DROP TABLE IF EXISTS customer_analytics CASCADE;

-- Create customer_analytics table
CREATE TABLE IF NOT EXISTS customer_analytics (
    -- Primary identification
    customer_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Customer Lifetime Value metrics
    clv_score DECIMAL(10,2) DEFAULT 0.00 NOT NULL CHECK (clv_score >= 0),
    clv_value VARCHAR(20) DEFAULT 'Low' CHECK (clv_value IN ('Low', 'Medium', 'High')),
    
    -- Churn prediction metrics
    churn_probability DECIMAL(5,2) DEFAULT 0.00 NOT NULL CHECK (churn_probability >= 0 AND churn_probability <= 100),
    churn_risk_level VARCHAR(20) DEFAULT 'Low' CHECK (churn_risk_level IN ('Low', 'Medium', 'High')),
    
    -- Customer segmentation
    customer_segment VARCHAR(50) DEFAULT 'Low_Stable',
    value_segment VARCHAR(20) DEFAULT 'Low' CHECK (value_segment IN ('Low', 'Medium', 'High')),
    growth_segment VARCHAR(20) DEFAULT 'Stable' CHECK (growth_segment IN ('Growth', 'Stable', 'Decline')),
    
    -- Behavior analysis scores
    behavior_score DECIMAL(5,2) DEFAULT 0.00 CHECK (behavior_score >= 0 AND behavior_score <= 100),
    behavior_type VARCHAR(50) DEFAULT 'At Risk',
    engagement_score DECIMAL(5,2) DEFAULT 0.00 CHECK (engagement_score >= 0 AND engagement_score <= 100),
    activity_score DECIMAL(5,2) DEFAULT 0.00 CHECK (activity_score >= 0 AND activity_score <= 100),
    
    -- Revenue and cost metrics
    total_revenue DECIMAL(12,2) DEFAULT 0.00 NOT NULL CHECK (total_revenue >= 0),
    acquisition_cost DECIMAL(10,2) DEFAULT 0.00 NOT NULL CHECK (acquisition_cost >= 0),
    average_order_value DECIMAL(10,2) DEFAULT 0.00 CHECK (average_order_value >= 0),
    total_orders INTEGER DEFAULT 0 CHECK (total_orders >= 0),
    revenue_growth DECIMAL(5,2) DEFAULT 0.00,
    
    -- Interaction tracking
    last_interaction TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_purchase_date TIMESTAMP WITH TIME ZONE,
    days_since_last_interaction INTEGER DEFAULT 0,
    average_order_interval INTEGER DEFAULT 0,
    
    -- Campaign and retention
    retention_campaign_active BOOLEAN DEFAULT FALSE,
    retention_campaign_type VARCHAR(50),
    campaign_trigger_count INTEGER DEFAULT 0,
    last_campaign_date TIMESTAMP WITH TIME ZONE,
    
    -- Support and engagement
    customer_service_tickets INTEGER DEFAULT 0 CHECK (customer_service_tickets >= 0),
    support_requests INTEGER DEFAULT 0 CHECK (support_requests >= 0),
    email_engagement_rate DECIMAL(5,2) DEFAULT 0.00 CHECK (email_engagement_rate >= 0 AND email_engagement_rate <= 100),
    
    -- Social and referral metrics
    social_engagement_score DECIMAL(5,2) DEFAULT 0.00 CHECK (social_engagement_score >= 0 AND social_engagement_score <= 100),
    referral_count INTEGER DEFAULT 0 CHECK (referral_count >= 0),
    successful_referrals INTEGER DEFAULT 0 CHECK (successful_referrals >= 0),
    
    -- Metadata and flexible data
    metadata JSONB DEFAULT '{}',
    segment_recommendations JSONB DEFAULT '[]',
    component_scores JSONB DEFAULT '{}',
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    
    -- Analytics tracking
    analytics_version VARCHAR(10) DEFAULT '1.0',
    last_analytics_update TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    calculation_count INTEGER DEFAULT 0
);

-- Create indexes for optimal query performance
CREATE INDEX IF NOT EXISTS idx_customer_analytics_clv_score ON customer_analytics(clv_score DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_churn_probability ON customer_analytics(churn_probability DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_risk_level ON customer_analytics(churn_risk_level);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_segment ON customer_analytics(customer_segment);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_value_segment ON customer_analytics(value_segment);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_growth_segment ON customer_analytics(growth_segment);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_behavior_score ON customer_analytics(behavior_score DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_total_revenue ON customer_analytics(total_revenue DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_last_interaction ON customer_analytics(last_interaction DESC);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_retention_campaign ON customer_analytics(retention_campaign_active);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_created_at ON customer_analytics(created_at DESC);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_customer_analytics_segment_risk ON customer_analytics(customer_segment, churn_risk_level);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_value_growth ON customer_analytics(value_segment, growth_segment);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_revenue_behavior ON customer_analytics(total_revenue DESC, behavior_score DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_customer_analytics_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    NEW.last_analytics_update = NOW();
    NEW.calculation_count = OLD.calculation_count + 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger for updated_at
DROP TRIGGER IF EXISTS update_customer_analytics_updated_at ON customer_analytics;
CREATE TRIGGER update_customer_analytics_updated_at
    BEFORE UPDATE ON customer_analytics
    FOR EACH ROW
    EXECUTE FUNCTION update_customer_analytics_updated_at();

-- Create function to automatically update days_since_last_interaction
CREATE OR REPLACE FUNCTION update_days_since_last_interaction()
RETURNS TRIGGER AS $$
BEGIN
    NEW.days_since_last_interaction = EXTRACT(DAYS FROM NOW() - NEW.last_interaction);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger for days_since_last_interaction
DROP TRIGGER IF EXISTS update_days_since_last_interaction ON customer_analytics;
CREATE TRIGGER update_days_since_last_interaction
    BEFORE INSERT OR UPDATE ON customer_analytics
    FOR EACH ROW
    EXECUTE FUNCTION update_days_since_last_interaction();

-- Create views for common analytics queries

-- High-value customers view
CREATE OR REPLACE VIEW high_value_customers AS
SELECT 
    customer_id,
    clv_score,
    total_revenue,
    customer_segment,
    last_interaction,
    retention_campaign_active
FROM customer_analytics
WHERE value_segment = 'High'
ORDER BY clv_score DESC;

-- High churn risk customers view
CREATE OR REPLACE VIEW high_churn_risk_customers AS
SELECT 
    customer_id,
    churn_probability,
    churn_risk_level,
    customer_segment,
    last_interaction,
    retention_campaign_active,
    total_revenue
FROM customer_analytics
WHERE churn_risk_level = 'High'
ORDER BY churn_probability DESC;

-- Customer segments summary view
CREATE OR REPLACE VIEW customer_segments_summary AS
SELECT 
    customer_segment,
    COUNT(*) as customer_count,
    AVG(total_revenue) as avg_revenue,
    AVG(clv_score) as avg_clv_score,
    AVG(churn_probability) as avg_churn_probability,
    AVG(behavior_score) as avg_behavior_score
FROM customer_analytics
GROUP BY customer_segment
ORDER BY customer_count DESC;

-- Retention campaign performance view
CREATE OR REPLACE VIEW retention_campaign_performance AS
SELECT 
    retention_campaign_type,
    COUNT(*) as campaign_count,
    AVG(clv_score) as avg_clv_score,
    AVG(churn_probability) as avg_churn_probability,
    AVG(revenue_growth) as avg_revenue_growth
FROM customer_analytics
WHERE retention_campaign_active = TRUE
GROUP BY retention_campaign_type
ORDER BY campaign_count DESC;

-- Create functions for common analytics operations

-- Function to get customer analytics summary
CREATE OR REPLACE FUNCTION get_customer_analytics_summary(target_customer_id UUID)
RETURNS TABLE (
    customer_id UUID,
    clv_score DECIMAL,
    churn_probability DECIMAL,
    customer_segment VARCHAR,
    behavior_score DECIMAL,
    total_revenue DECIMAL,
    risk_level VARCHAR,
    last_interaction TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ca.customer_id,
        ca.clv_score,
        ca.churn_probability,
        ca.customer_segment,
        ca.behavior_score,
        ca.total_revenue,
        ca.churn_risk_level,
        ca.last_interaction
    FROM customer_analytics ca
    WHERE ca.customer_id = target_customer_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get customers by segment
CREATE OR REPLACE FUNCTION get_customers_by_segment(target_segment VARCHAR)
RETURNS TABLE (
    customer_id UUID,
    clv_score DECIMAL,
    churn_probability DECIMAL,
    total_revenue DECIMAL,
    last_interaction TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ca.customer_id,
        ca.clv_score,
        ca.churn_probability,
        ca.total_revenue,
        ca.last_interaction
    FROM customer_analytics ca
    WHERE ca.customer_segment = target_segment
    ORDER BY ca.clv_score DESC;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate segment distribution
CREATE OR REPLACE FUNCTION calculate_segment_distribution()
RETURNS TABLE (
    segment VARCHAR,
    customer_count BIGINT,
    percentage DECIMAL,
    avg_clv DECIMAL,
    avg_churn_probability DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ca.customer_segment as segment,
        COUNT(*) as customer_count,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as percentage,
        ROUND(AVG(ca.clv_score), 2) as avg_clv,
        ROUND(AVG(ca.churn_probability), 2) as avg_churn_probability
    FROM customer_analytics ca
    GROUP BY ca.customer_segment
    ORDER BY customer_count DESC;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT ALL ON customer_analytics TO authenticated;
GRANT ALL ON high_value_customers TO authenticated;
GRANT ALL ON high_churn_risk_customers TO authenticated;
GRANT ALL ON customer_segments_summary TO authenticated;
GRANT ALL ON retention_campaign_performance TO authenticated;

-- Grant function permissions
GRANT EXECUTE ON FUNCTION get_customer_analytics_summary(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_customers_by_segment(VARCHAR) TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_segment_distribution() TO authenticated;

-- Row Level Security (RLS) policies
ALTER TABLE customer_analytics ENABLE ROW LEVEL SECURITY;

-- Policy for customers to view their own analytics
CREATE POLICY "Users can view own analytics" ON customer_analytics
    FOR SELECT USING (auth.uid() = customer_id);

-- Policy for customers to update their own analytics
CREATE POLICY "Users can update own analytics" ON customer_analytics
    FOR UPDATE USING (auth.uid() = customer_id);

-- Policy for service role to manage all analytics (for edge functions)
CREATE POLICY "Service role can manage all analytics" ON customer_analytics
    FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Add comments for documentation
COMMENT ON TABLE customer_analytics IS 'Customer analytics and retention tracking table for CLV, churn prediction, and segmentation';
COMMENT ON COLUMN customer_analytics.customer_id IS 'Reference to auth.users table';
COMMENT ON COLUMN customer_analytics.clv_score IS 'Customer Lifetime Value score (0-100)';
COMMENT ON COLUMN customer_analytics.churn_probability IS 'Churn probability percentage (0-100)';
COMMENT ON COLUMN customer_analytics.customer_segment IS 'Combined value and growth segment (e.g., High_Growth)';
COMMENT ON COLUMN customer_analytics.behavior_score IS 'Overall customer behavior engagement score (0-100)';
COMMENT ON COLUMN customer_analytics.metadata IS 'Flexible JSON metadata for additional analytics data';
COMMENT ON COLUMN customer_analytics.segment_recommendations IS 'JSON array of recommended actions for the customer segment';

-- Insert sample data (for development/testing)
-- Uncomment the following lines if you want to insert sample data
/*
INSERT INTO customer_analytics (
    customer_id,
    clv_score,
    clv_value,
    churn_probability,
    churn_risk_level,
    customer_segment,
    value_segment,
    growth_segment,
    total_revenue,
    acquisition_cost,
    last_interaction
) VALUES 
    (uuid_generate_v4(), 85.50, 'High', 15.20, 'Low', 'High_Growth', 'High', 'Growth', 2500.00, 150.00, NOW() - INTERVAL '2 days'),
    (uuid_generate_v4(), 45.30, 'Medium', 65.80, 'Medium', 'Medium_Stable', 'Medium', 'Stable', 1200.00, 200.00, NOW() - INTERVAL '15 days'),
    (uuid_generate_v4(), 25.80, 'Low', 85.60, 'High', 'Low_Decline', 'Low', 'Decline', 300.00, 100.00, NOW() - INTERVAL '45 days')
ON CONFLICT (customer_id) DO NOTHING;
*/