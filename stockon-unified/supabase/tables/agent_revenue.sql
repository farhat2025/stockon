CREATE TABLE agent_revenue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_agent_id UUID,
    date DATE NOT NULL,
    customers INTEGER,
    mrr DECIMAL(10,2),
    costs DECIMAL(10,2),
    profit DECIMAL(10,2),
    growth_rate DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT NOW()
);