-- Migration: create_dao_governance_tables
-- Created at: 1762081045

-- Create DAO Governance Tables for Agent #4
-- Table for DAO proposals
CREATE TABLE IF NOT EXISTS dao_proposals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    proposal_id VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    proposal_type VARCHAR(100) NOT NULL, -- 'investment', 'governance', 'treasury', 'technical'
    status VARCHAR(50) DEFAULT 'active', -- 'draft', 'active', 'passed', 'rejected', 'executed'
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    voting_deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    execution_deadline TIMESTAMP WITH TIME ZONE,
    votes_for BIGINT DEFAULT 0,
    votes_against BIGINT DEFAULT 0,
    votes_abstain BIGINT DEFAULT 0,
    token_weighted_for DECIMAL(20,2) DEFAULT 0,
    token_weighted_against DECIMAL(20,2) DEFAULT 0,
    token_weighted_abstain DECIMAL(20,2) DEFAULT 0,
    ai_summary TEXT,
    execution_params JSONB, -- Parameters for proposal execution
    executed_at TIMESTAMP WITH TIME ZONE,
    created_by_agent_id INTEGER REFERENCES agents(id)
);

-- Table for individual votes
CREATE TABLE IF NOT EXISTS dao_votes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    proposal_id UUID NOT NULL REFERENCES dao_proposals(id) ON DELETE CASCADE,
    voter_address VARCHAR(255) NOT NULL,
    voter_type VARCHAR(50) DEFAULT 'member', -- 'member', 'delegate', 'admin'
    vote_choice VARCHAR(50) NOT NULL, -- 'for', 'against', 'abstain'
    token_balance DECIMAL(20,2) NOT NULL, -- Token balance at time of voting
    voting_power DECIMAL(20,2) NOT NULL, -- Actual voting power used
    voted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    transaction_hash VARCHAR(255),
    UNIQUE(proposal_id, voter_address)
);

-- Table for governance token management
CREATE TABLE IF NOT EXISTS dao_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    holder_address VARCHAR(255) UNIQUE NOT NULL,
    total_balance DECIMAL(20,2) DEFAULT 0,
    available_balance DECIMAL(20,2) DEFAULT 0,
    locked_balance DECIMAL(20,2) DEFAULT 0, -- For staking or voting locks
    voting_power DECIMAL(20,2) DEFAULT 0, -- Current voting power
    token_type VARCHAR(50) DEFAULT 'governance', -- 'governance', 'reward', 'utility'
    last_vote_weight_update TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for DAO governance settings
CREATE TABLE IF NOT EXISTS dao_governance_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(255) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    setting_type VARCHAR(50) DEFAULT 'string', -- 'string', 'number', 'boolean', 'json'
    description TEXT,
    updated_by VARCHAR(255),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for proposal execution history
CREATE TABLE IF NOT EXISTS dao_proposal_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    proposal_id UUID NOT NULL REFERENCES dao_proposals(id),
    execution_type VARCHAR(100) NOT NULL, -- 'smart_contract', 'manual', 'treasury_transfer'
    execution_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'executed', 'failed', 'cancelled'
    executed_by VARCHAR(255),
    execution_result JSONB, -- Result data from execution
    transaction_hash VARCHAR(255),
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    failure_reason TEXT
);

-- Create indexes for performance
CREATE INDEX idx_dao_proposals_status ON dao_proposals(status);
CREATE INDEX idx_dao_proposals_type ON dao_proposals(proposal_type);
CREATE INDEX idx_dao_proposals_deadline ON dao_proposals(voting_deadline);
CREATE INDEX idx_dao_votes_proposal ON dao_votes(proposal_id);
CREATE INDEX idx_dao_votes_voter ON dao_votes(voter_address);
CREATE INDEX idx_dao_tokens_address ON dao_tokens(holder_address);
CREATE INDEX idx_dao_proposal_executions_proposal ON dao_proposal_executions(proposal_id);

-- Insert initial governance settings
INSERT INTO dao_governance_settings (setting_key, setting_value, setting_type, description) VALUES
('min_voting_period_hours', '72', 'number', 'Minimum voting period in hours'),
('max_voting_period_hours', '168', 'number', 'Maximum voting period in hours'),
('default_voting_period_hours', '120', 'number', 'Default voting period in hours'),
('proposal_threshold_tokens', '1000', 'number', 'Minimum tokens required to create proposal'),
('quorum_percentage', '20', 'number', 'Minimum quorum percentage for proposal validity'),
('pass_threshold_percentage', '60', 'number', 'Percentage required for proposal to pass'),
('emergency_quorum_percentage', '30', 'number', 'Emergency proposal quorum percentage'),
('emergency_pass_threshold_percentage', '70', 'number', 'Emergency proposal pass threshold'),
('max_proposals_per_period', '10', 'number', 'Maximum proposals per voting period'),
('token_locking_period_days', '7', 'number', 'Days tokens are locked for voting'),
('ai_summarization_enabled', 'true', 'boolean', 'Enable AI-powered proposal summarization'),
('delegation_enabled', 'true', 'boolean', 'Enable vote delegation system'),
('treasury_minimum_balance', '10000', 'number', 'Minimum treasury balance to maintain');

-- Enable RLS
ALTER TABLE dao_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE dao_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dao_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE dao_governance_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE dao_proposal_executions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for public access (will be refined based on authentication)
CREATE POLICY "Enable read access for all users" ON dao_proposals FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON dao_votes FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON dao_tokens FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON dao_governance_settings FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON dao_proposal_executions FOR SELECT USING (true);;