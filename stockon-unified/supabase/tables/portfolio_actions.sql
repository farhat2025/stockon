CREATE TABLE portfolio_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_agent_id UUID,
    action_type VARCHAR(50),
    reason TEXT,
    budget_allocated DECIMAL(10,2),
    executed_at TIMESTAMP DEFAULT NOW(),
    automated BOOLEAN DEFAULT true
);