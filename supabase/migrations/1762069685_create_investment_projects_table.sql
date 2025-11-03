-- Migration: create_investment_projects_table
-- Created at: 1762069685

-- Table 7: Investment Projects (MISSING TABLE)
CREATE TABLE IF NOT EXISTS investment_projects (
    id SERIAL PRIMARY KEY,
    project_name VARCHAR(255) NOT NULL,
    project_description TEXT,
    founder_user_id UUID REFERENCES investment_users(id),
    agent_id INTEGER REFERENCES investment_agents(id),
    funding_goal_usdt DECIMAL(20, 2) NOT NULL,
    current_funding_usdt DECIMAL(20, 2) DEFAULT 0.00,
    token_allocation BIGINT DEFAULT 10000,
    tokens_sold BIGINT DEFAULT 0,
    project_status VARCHAR(50) DEFAULT 'ACTIVE' CHECK (
        project_status IN ('ACTIVE', 'FUNDED', 'CLOSED', 'CANCELLED')
    ),
    launch_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    funding_deadline TIMESTAMP,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_projects_founder ON investment_projects(founder_user_id);
CREATE INDEX IF NOT EXISTS idx_projects_agent ON investment_projects(agent_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON investment_projects(project_status);

-- Add foreign key constraint to investments table for project_id
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'investments_project_id_fkey'
    ) THEN
        ALTER TABLE investments 
        ADD CONSTRAINT investments_project_id_fkey 
        FOREIGN KEY (project_id) REFERENCES investment_projects(id);
    END IF;
END $$;;