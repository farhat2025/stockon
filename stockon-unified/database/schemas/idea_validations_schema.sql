-- AI-Powered Idea Validator Schema
-- Comprehensive validation tracking with market research, risk assessment, and ROI projections

CREATE TABLE IF NOT EXISTS idea_validations (
    validation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_idea_id UUID NOT NULL,
    viability_score DECIMAL(5,2) NOT NULL, -- 0-100 score
    validation_status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed
    validated_at TIMESTAMP DEFAULT NOW(),
    
    -- Market Research Data
    market_research_data JSONB DEFAULT '{}'::jsonb, -- competitor analysis, pricing research, market size
    
    -- Risk Assessment
    risk_assessment JSONB DEFAULT '{}'::jsonb, -- technical, market, competition risks
    
    -- ROI Projection
    roi_projection JSONB DEFAULT '{}'::jsonb, -- revenue potential, cost estimates, timeline
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    -- Foreign key relationship
    CONSTRAINT fk_agent_idea FOREIGN KEY (agent_idea_id) REFERENCES agent_ideas(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_idea_validations_agent_idea_id ON idea_validations(agent_idea_id);
CREATE INDEX IF NOT EXISTS idx_idea_validations_viability_score ON idea_validations(viability_score DESC);
CREATE INDEX IF NOT EXISTS idx_idea_validations_status ON idea_validations(validation_status);
CREATE INDEX IF NOT EXISTS idx_idea_validations_validated_at ON idea_validations(validated_at DESC);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_idea_validations_composite ON idea_validations(agent_idea_id, validation_status, validated_at DESC);

-- Enable Row Level Security
ALTER TABLE idea_validations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for public access (adjust based on your security requirements)
CREATE POLICY "Enable read access for all users" ON idea_validations
    FOR SELECT USING (true);

CREATE POLICY "Enable insert for all users" ON idea_validations
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all users" ON idea_validations
    FOR UPDATE USING (true);

CREATE POLICY "Enable delete for all users" ON idea_validations
    FOR DELETE USING (true);

-- Sample data for testing
INSERT INTO idea_validations (agent_idea_id, viability_score, validation_status, market_research_data, risk_assessment, roi_projection)
SELECT 
    id,
    (RANDOM() * 40 + 60)::DECIMAL(5,2), -- Score between 60-100
    'completed',
    jsonb_build_object(
        'market_size', '$' || (RANDOM() * 500 + 100)::INT || 'M',
        'competitors', ARRAY['Competitor A', 'Competitor B', 'Competitor C'],
        'competitive_advantage', 'AI-powered automation with 10x efficiency',
        'target_audience_size', (RANDOM() * 1000000 + 100000)::INT,
        'pricing_research', jsonb_build_object(
            'avg_competitor_price', (RANDOM() * 100 + 20)::INT,
            'recommended_price', (RANDOM() * 80 + 30)::INT,
            'pricing_strategy', 'value-based pricing'
        )
    ),
    jsonb_build_object(
        'technical_risk', jsonb_build_object(
            'level', CASE WHEN RANDOM() > 0.7 THEN 'high' WHEN RANDOM() > 0.4 THEN 'medium' ELSE 'low' END,
            'score', (RANDOM() * 40 + 60)::INT,
            'factors', ARRAY['API dependencies', 'Scalability challenges']
        ),
        'market_risk', jsonb_build_object(
            'level', CASE WHEN RANDOM() > 0.7 THEN 'high' WHEN RANDOM() > 0.4 THEN 'medium' ELSE 'low' END,
            'score', (RANDOM() * 40 + 60)::INT,
            'factors', ARRAY['Market saturation', 'Changing regulations']
        ),
        'competition_risk', jsonb_build_object(
            'level', CASE WHEN RANDOM() > 0.7 THEN 'high' WHEN RANDOM() > 0.4 THEN 'medium' ELSE 'low' END,
            'score', (RANDOM() * 40 + 60)::INT,
            'factors', ARRAY['Established players', 'Low barriers to entry']
        )
    ),
    jsonb_build_object(
        'revenue_potential', jsonb_build_object(
            'monthly', '$' || (RANDOM() * 50000 + 5000)::INT,
            'yearly', '$' || (RANDOM() * 600000 + 60000)::INT,
            'year_3', '$' || (RANDOM() * 2000000 + 500000)::INT
        ),
        'cost_estimates', jsonb_build_object(
            'development', '$' || (RANDOM() * 30000 + 10000)::INT,
            'monthly_ops', '$' || (RANDOM() * 5000 + 1000)::INT,
            'marketing', '$' || (RANDOM() * 10000 + 2000)::INT
        ),
        'roi_metrics', jsonb_build_object(
            'payback_period', (RANDOM() * 12 + 3)::INT || ' months',
            'roi_percentage', (RANDOM() * 300 + 100)::INT || '%',
            'break_even', (RANDOM() * 500 + 100)::INT || ' customers'
        ),
        'timeline', jsonb_build_object(
            'mvp', (RANDOM() * 2 + 1)::INT || ' months',
            'launch', (RANDOM() * 3 + 2)::INT || ' months',
            'profitability', (RANDOM() * 8 + 4)::INT || ' months'
        )
    )
FROM agent_ideas
LIMIT 3
ON CONFLICT DO NOTHING;

COMMENT ON TABLE idea_validations IS 'AI-powered comprehensive idea validation with market research, risk assessment, and ROI projections';
COMMENT ON COLUMN idea_validations.viability_score IS 'Overall viability score from 0-100 based on multiple factors';
COMMENT ON COLUMN idea_validations.market_research_data IS 'Comprehensive market research including competitors, pricing, and market size';
COMMENT ON COLUMN idea_validations.risk_assessment IS 'Risk analysis covering technical, market, and competition risks';
COMMENT ON COLUMN idea_validations.roi_projection IS 'Financial projections including revenue potential, costs, and ROI metrics';
