-- Migration: add_idea_validations_table
-- Created at: 1761893755

-- Migration: add_idea_validations_table
-- Created at: 1761816970

-- AI-Powered Idea Validator Schema
-- Comprehensive validation tracking with market research, risk assessment, and ROI projections

CREATE TABLE IF NOT EXISTS idea_validations (
    validation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_idea_id UUID NOT NULL,
    viability_score DECIMAL(5,2) NOT NULL,
    validation_status VARCHAR(50) DEFAULT 'pending',
    validated_at TIMESTAMP DEFAULT NOW(),
    market_research_data JSONB DEFAULT '{}'::jsonb,
    risk_assessment JSONB DEFAULT '{}'::jsonb,
    roi_projection JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT fk_agent_idea FOREIGN KEY (agent_idea_id) REFERENCES agent_ideas(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_idea_validations_agent_idea_id ON idea_validations(agent_idea_id);
CREATE INDEX IF NOT EXISTS idx_idea_validations_viability_score ON idea_validations(viability_score DESC);
CREATE INDEX IF NOT EXISTS idx_idea_validations_status ON idea_validations(validation_status);
CREATE INDEX IF NOT EXISTS idx_idea_validations_validated_at ON idea_validations(validated_at DESC);
CREATE INDEX IF NOT EXISTS idx_idea_validations_composite ON idea_validations(agent_idea_id, validation_status, validated_at DESC);

ALTER TABLE idea_validations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON idea_validations FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON idea_validations FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON idea_validations FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON idea_validations FOR DELETE USING (true);;