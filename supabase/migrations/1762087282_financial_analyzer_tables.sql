-- Migration: financial_analyzer_tables
-- Created at: 1762087282

-- Financial Analyzer Agent #72 Database Schema

-- TABLE 1: Agents
CREATE TABLE agents (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    performance_score NUMERIC(5,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_agents_type ON agents(type);

-- TABLE 2: Investors
CREATE TABLE investors (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    total_investment NUMERIC(15,2) DEFAULT 0.00,
    current_portfolio_value NUMERIC(15,2) DEFAULT 0.00,
    overall_roi NUMERIC(15,2) DEFAULT 0.00,
    diversification_score NUMERIC(5,2) DEFAULT 0.00,
    sharpe_ratio NUMERIC(10,4) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TABLE 3: Investments
CREATE TABLE investments (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES agents(id) ON DELETE SET NULL,
    investor_id BIGINT REFERENCES investors(id) ON DELETE CASCADE,
    asset_type VARCHAR(100) NOT NULL,
    asset_name VARCHAR(255) NOT NULL,
    initial_amount NUMERIC(15,2) NOT NULL,
    current_value NUMERIC(15,2) NOT NULL,
    roi NUMERIC(15,2) DEFAULT 0.00,
    roi_percentage NUMERIC(10,4) DEFAULT 0.00,
    purchase_date TIMESTAMP WITH TIME ZONE NOT NULL,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_investments_investor_id ON investments(investor_id);
CREATE INDEX idx_investments_agent_id ON investments(agent_id);

-- TABLE 4: Performance History
CREATE TABLE performance_history (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES agents(id) ON DELETE SET NULL,
    investor_id BIGINT REFERENCES investors(id) ON DELETE CASCADE,
    metric_type VARCHAR(100) NOT NULL,
    metric_value NUMERIC(15,4) NOT NULL,
    period VARCHAR(50) NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_performance_history_investor_id ON performance_history(investor_id);
CREATE INDEX idx_performance_history_metric_type ON performance_history(metric_type);

-- Enable RLS
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE investors ENABLE ROW LEVEL SECURITY;
ALTER TABLE investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_history ENABLE ROW LEVEL SECURITY;

-- Public access policies
CREATE POLICY "Public access agents" ON agents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access investors" ON investors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access investments" ON investments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access performance_history" ON performance_history FOR ALL USING (true) WITH CHECK (true);;