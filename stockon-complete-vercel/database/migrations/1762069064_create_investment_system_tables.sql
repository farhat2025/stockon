-- Migration: create_investment_system_tables
-- Created at: 1762069064

-- Agent #2: Smart Contract Custodian - Complete Investment System

-- Table 1: Investment Users
CREATE TABLE IF NOT EXISTS investment_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    user_type VARCHAR(50) CHECK (user_type IN ('FOUNDER', 'INVESTOR', 'AGENT')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table 2: Investment Wallets
CREATE TABLE IF NOT EXISTS investment_wallets (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES investment_users(id),
    wallet_address VARCHAR(42) UNIQUE NOT NULL,
    balance_usdt DECIMAL(20, 2) DEFAULT 10000.00,
    balance_platform_token DECIMAL(20, 2) DEFAULT 1000.00,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table 3: Investment Agents
CREATE TABLE IF NOT EXISTS investment_agents (
    id SERIAL PRIMARY KEY,
    agent_name VARCHAR(255) NOT NULL,
    agent_type VARCHAR(100),
    token_price_usdt DECIMAL(10, 2) NOT NULL DEFAULT 10.00,
    total_tokens_issued BIGINT DEFAULT 100000,
    tokens_available BIGINT DEFAULT 50000,
    min_investment_usdt DECIMAL(10, 2) DEFAULT 100.00,
    max_investment_usdt DECIMAL(10, 2) DEFAULT 50000.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table 4: Investments (Main table)
CREATE TABLE IF NOT EXISTS investments (
    id SERIAL PRIMARY KEY,
    investor_user_id UUID REFERENCES investment_users(id) NOT NULL,
    agent_id INTEGER REFERENCES investment_agents(id) NOT NULL,
    project_id INTEGER,
    amount_usdt DECIMAL(20, 2) NOT NULL CHECK (amount_usdt > 0),
    tokens_received DECIMAL(20, 8),
    transaction_hash VARCHAR(66) UNIQUE NOT NULL,
    block_number BIGINT,
    escrow_contract_address VARCHAR(42),
    status VARCHAR(50) DEFAULT 'CONFIRMED' CHECK (
        status IN ('PENDING', 'CONFIRMED', 'LOCKED', 'RELEASED', 'FAILED', 'REFUNDED')
    ),
    invested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    released_at TIMESTAMP,
    metadata JSONB
);

-- Table 5: Blockchain Transactions
CREATE TABLE IF NOT EXISTS blockchain_transactions (
    id SERIAL PRIMARY KEY,
    transaction_hash VARCHAR(66) UNIQUE NOT NULL,
    from_wallet VARCHAR(42) NOT NULL,
    to_wallet VARCHAR(42) NOT NULL,
    amount DECIMAL(20, 2) NOT NULL,
    gas_fee DECIMAL(10, 6),
    block_number BIGINT,
    block_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    transaction_type VARCHAR(50) DEFAULT 'INVESTMENT',
    status VARCHAR(50) DEFAULT 'CONFIRMED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table 6: Investment Audit Log
CREATE TABLE IF NOT EXISTS investment_audit_log (
    id SERIAL PRIMARY KEY,
    investment_id INTEGER REFERENCES investments(id),
    action VARCHAR(100) NOT NULL,
    performed_by UUID REFERENCES investment_users(id),
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_investments_investor ON investments(investor_user_id);
CREATE INDEX IF NOT EXISTS idx_investments_agent ON investments(agent_id);
CREATE INDEX IF NOT EXISTS idx_investments_status ON investments(status);
CREATE INDEX IF NOT EXISTS idx_blockchain_tx_hash ON blockchain_transactions(transaction_hash);
CREATE INDEX IF NOT EXISTS idx_wallets_user ON investment_wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_investment ON investment_audit_log(investment_id);;