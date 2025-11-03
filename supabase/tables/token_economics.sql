CREATE TABLE token_economics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER NOT NULL,
    token_symbol VARCHAR(10) NOT NULL,
    total_supply DECIMAL(20,8) NOT NULL,
    circulating_supply DECIMAL(20,8) DEFAULT 0,
    staking_rewards DECIMAL(5,2) DEFAULT 0,
    vesting_schedule JSONB,
    economic_model JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);