CREATE TABLE smart_contract_deployer (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER DEFAULT 12,
    contract_name VARCHAR(255) NOT NULL,
    contract_address VARCHAR(255),
    blockchain_network VARCHAR(50) NOT NULL,
    deployment_status VARCHAR(50) DEFAULT 'PENDING',
    gas_used INTEGER,
    contract_abi JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);