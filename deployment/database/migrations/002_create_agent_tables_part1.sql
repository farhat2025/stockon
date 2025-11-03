-- Migration: 002_create_agent_tables_part1
-- Agent Tables Creation - Part 1 (Agents 2, 5, 6, 7)
-- Multi-Agent Database System

-- Agent 2 & 12: Smart Contract Deployer
CREATE TABLE smart_contract_deployer (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 12,
    contract_name VARCHAR(255) NOT NULL,
    contract_address VARCHAR(255),
    blockchain_network VARCHAR(50) NOT NULL,
    deployment_status deployment_status_enum DEFAULT 'PENDING',
    gas_used INTEGER,
    contract_abi JSONB,
    compiler_version VARCHAR(20),
    constructor_args JSONB,
    deployment_hash VARCHAR(255),
    block_number BIGINT,
    network_id VARCHAR(50),
    deployment_cost DECIMAL(18, 8),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_blockchain_network CHECK (blockchain_network IN ('ethereum', 'polygon', 'bsc', 'avalanche', 'fantom', 'arbitrum', 'optimism'))
);

-- Agent 5: Market Maker Orders
CREATE TABLE market_maker_orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER NOT NULL DEFAULT 5,
    order_type order_type_enum NOT NULL,
    token_symbol VARCHAR(10) NOT NULL,
    price DECIMAL(20, 8) NOT NULL,
    quantity DECIMAL(20, 8) NOT NULL,
    filled_quantity DECIMAL(20, 8) DEFAULT 0,
    order_status order_status_enum DEFAULT 'active',
    exchange VARCHAR(50),
    order_book VARCHAR(100),
    slippage_tolerance DECIMAL(5, 4) DEFAULT 0.01,
    time_in_force VARCHAR(10) DEFAULT 'GTC',
    expires_at TIMESTAMPTZ,
    execution_price DECIMAL(20, 8),
    fees DECIMAL(20, 8) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_price CHECK (price > 0),
    CONSTRAINT valid_quantity CHECK (quantity > 0),
    CONSTRAINT valid_filled CHECK (filled_quantity >= 0 AND filled_quantity <= quantity)
);

-- Agent 6: KYC/AML Verification
CREATE TABLE kyc_verifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 6,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    verification_type verification_type_enum NOT NULL,
    status verification_status_enum DEFAULT 'PENDING',
    document_type VARCHAR(100),
    document_number VARCHAR(100),
    document_hash VARCHAR(255),
    submitted_data JSONB,
    verification_result JSONB,
    verification_score DECIMAL(3, 2) CHECK (verification_score >= 0 AND verification_score <= 1),
    reviewer_id UUID REFERENCES auth.users(id),
    reviewer_notes TEXT,
    verification_date TIMESTAMPTZ,
    expiry_date TIMESTAMPTZ,
    third_party_provider VARCHAR(100),
    provider_reference VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agent 7: Analytics Insights
CREATE TABLE analytics_insights (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id INTEGER DEFAULT 7,
    insight_type insight_type_enum NOT NULL,
    insight_data JSONB NOT NULL,
    confidence_score DECIMAL(3, 2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    data_source VARCHAR(255),
    insights_timeline VARCHAR(100),
    related_entity_type VARCHAR(50),
    related_entity_id UUID,
    action_required BOOLEAN DEFAULT FALSE,
    action_taken BOOLEAN DEFAULT FALSE,
    tags JSONB,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE smart_contract_deployer ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_maker_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_insights ENABLE ROW LEVEL SECURITY;

-- Create indexes for better performance
CREATE INDEX idx_smart_contract_deployer_agent_id ON smart_contract_deployer(agent_id);
CREATE INDEX idx_smart_contract_deployer_network ON smart_contract_deployer(blockchain_network);
CREATE INDEX idx_smart_contract_deployer_status ON smart_contract_deployer(deployment_status);
CREATE INDEX idx_smart_contract_deployer_created ON smart_contract_deployer(created_at DESC);
CREATE INDEX idx_smart_contract_deployer_hash ON smart_contract_deployer(deployment_hash);

CREATE INDEX idx_market_maker_orders_agent_id ON market_maker_orders(agent_id);
CREATE INDEX idx_market_maker_orders_token ON market_maker_orders(token_symbol);
CREATE INDEX idx_market_maker_orders_status ON market_maker_orders(order_status);
CREATE INDEX idx_market_maker_orders_created ON market_maker_orders(created_at DESC);
CREATE INDEX idx_market_maker_orders_type_status ON market_maker_orders(order_type, order_status);

CREATE INDEX idx_kyc_verifications_agent_id ON kyc_verifications(agent_id);
CREATE INDEX idx_kyc_verifications_user_id ON kyc_verifications(user_id);
CREATE INDEX idx_kyc_verifications_status ON kyc_verifications(status);
CREATE INDEX idx_kyc_verifications_type ON kyc_verifications(verification_type);
CREATE INDEX idx_kyc_verifications_created ON kyc_verifications(created_at DESC);

CREATE INDEX idx_analytics_insights_agent_id ON analytics_insights(agent_id);
CREATE INDEX idx_analytics_insights_type ON analytics_insights(insight_type);
CREATE INDEX idx_analytics_insights_confidence ON analytics_insights(confidence_score DESC);
CREATE INDEX idx_analytics_insights_created ON analytics_insights(created_at DESC);
CREATE INDEX idx_analytics_insights_source ON analytics_insights(data_source);
CREATE INDEX idx_analytics_insights_action_required ON analytics_insights(action_required, created_at DESC);

-- Create triggers for updated_at
CREATE TRIGGER update_smart_contract_deployer_updated_at 
    BEFORE UPDATE ON smart_contract_deployer 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_market_maker_orders_updated_at 
    BEFORE UPDATE ON market_maker_orders 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kyc_verifications_updated_at 
    BEFORE UPDATE ON kyc_verifications 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_analytics_insights_updated_at 
    BEFORE UPDATE ON analytics_insights 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();