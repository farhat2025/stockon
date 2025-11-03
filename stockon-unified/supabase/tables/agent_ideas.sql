CREATE TABLE agent_ideas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    description TEXT,
    target_market VARCHAR(255),
    pricing_model JSONB,
    status VARCHAR(50) DEFAULT 'submitted',
    score DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    source VARCHAR(50)
);