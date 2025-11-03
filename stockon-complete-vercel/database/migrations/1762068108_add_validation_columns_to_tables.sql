-- Migration: add_validation_columns_to_tables
-- Created at: 1762068108

-- Add validation columns to startups table
ALTER TABLE startups ADD COLUMN IF NOT EXISTS ai_validator_score INTEGER;
ALTER TABLE startups ADD COLUMN IF NOT EXISTS initial_risk_level VARCHAR(20);
ALTER TABLE startups ADD COLUMN IF NOT EXISTS validation_report_json JSONB;
ALTER TABLE startups ADD COLUMN IF NOT EXISTS recommended_agents INTEGER[];
ALTER TABLE startups ADD COLUMN IF NOT EXISTS validation_date TIMESTAMP;

-- Add validation columns to agent_ideas table  
ALTER TABLE agent_ideas ADD COLUMN IF NOT EXISTS ai_validator_score INTEGER;
ALTER TABLE agent_ideas ADD COLUMN IF NOT EXISTS initial_risk_level VARCHAR(20);
ALTER TABLE agent_ideas ADD COLUMN IF NOT EXISTS validation_report_json JSONB;
ALTER TABLE agent_ideas ADD COLUMN IF NOT EXISTS recommended_agents INTEGER[];
ALTER TABLE agent_ideas ADD COLUMN IF NOT EXISTS validation_date TIMESTAMP;

-- Create projects table if it doesn't exist
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    project_name VARCHAR(255) NOT NULL,
    problem_statement TEXT NOT NULL,
    solution_description TEXT,
    target_industry VARCHAR(50),
    project_type VARCHAR(50),
    budget_range VARCHAR(50),
    timeline VARCHAR(50),
    ai_validator_score INTEGER,
    initial_risk_level VARCHAR(20),
    validation_report_json JSONB,
    recommended_agents INTEGER[],
    validation_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on projects
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);;