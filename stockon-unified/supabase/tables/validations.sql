CREATE TABLE validations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_idea_id UUID,
    stage VARCHAR(50),
    budget_spent DECIMAL(10,2),
    metrics JSONB,
    result VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);