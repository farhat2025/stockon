CREATE TABLE oracle_data_feeds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER DEFAULT 17,
    data_type VARCHAR(100) NOT NULL,
    data_source VARCHAR(255) NOT NULL,
    price_value DECIMAL(20,8),
    external_data JSONB,
    validation_status VARCHAR(50) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);