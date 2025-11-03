CREATE TABLE portfolio_agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_idea_id UUID,
    name VARCHAR(255),
    deployment_url VARCHAR(500),
    investment_amount DECIMAL(10,2),
    current_valuation DECIMAL(10,2),
    status VARCHAR(50),
    metrics JSONB,
    deployed_at TIMESTAMP DEFAULT NOW(),
    killed_at TIMESTAMP,
    cohort INTEGER,
    tier VARCHAR(20)
);