-- Migration: create_financial_analyzer_complete_schema
-- Created at: 1762087332

-- Financial Analyzer Agent #72 - Complete Schema

-- TABLE 1: Financial Agents
CREATE TABLE fin_agents (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    performance_score NUMERIC(5,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_fin_agents_type ON fin_agents(type);

-- TABLE 2: Financial Investors
CREATE TABLE fin_investors (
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

-- TABLE 3: Financial Investments
CREATE TABLE fin_investments (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES fin_agents(id) ON DELETE SET NULL,
    investor_id BIGINT REFERENCES fin_investors(id) ON DELETE CASCADE,
    asset_type VARCHAR(100) NOT NULL,
    asset_name VARCHAR(255) NOT NULL,
    initial_amount NUMERIC(15,2) NOT NULL,
    current_value NUMERIC(15,2) NOT NULL,
    roi NUMERIC(15,2) DEFAULT 0.00,
    roi_percentage NUMERIC(10,4) DEFAULT 0.00,
    purchase_date TIMESTAMP WITH TIME ZONE NOT NULL,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_fin_investments_investor_id ON fin_investments(investor_id);
CREATE INDEX idx_fin_investments_agent_id ON fin_investments(agent_id);

-- TABLE 4: Financial Performance History
CREATE TABLE fin_performance_history (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES fin_agents(id) ON DELETE SET NULL,
    investor_id BIGINT REFERENCES fin_investors(id) ON DELETE CASCADE,
    metric_type VARCHAR(100) NOT NULL,
    metric_value NUMERIC(15,4) NOT NULL,
    period VARCHAR(50) NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_fin_performance_history_investor_id ON fin_performance_history(investor_id);
CREATE INDEX idx_fin_performance_history_metric_type ON fin_performance_history(metric_type);

-- Enable RLS
ALTER TABLE fin_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE fin_investors ENABLE ROW LEVEL SECURITY;
ALTER TABLE fin_investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE fin_performance_history ENABLE ROW LEVEL SECURITY;

-- Public access policies
CREATE POLICY "Public access fin_agents" ON fin_agents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access fin_investors" ON fin_investors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access fin_investments" ON fin_investments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access fin_performance_history" ON fin_performance_history FOR ALL USING (true) WITH CHECK (true);

-- Seed Financial Analyzer Agent #72
INSERT INTO fin_agents (name, type, status, performance_score)
VALUES ('Financial Analyzer #72', 'financial_analyzer', 'active', 100.00);

-- Seed Demo Investors
INSERT INTO fin_investors (name, email, total_investment, current_portfolio_value)
VALUES 
    ('Ahmed Mohammed', 'ahmed@financialanalyzer.com', 100000, 115000),
    ('Sara Ali', 'sara@financialanalyzer.com', 250000, 285000),
    ('Omar Hassan', 'omar@financialanalyzer.com', 500000, 550000);

-- Seed Demo Investments
INSERT INTO fin_investments (agent_id, investor_id, asset_type, asset_name, initial_amount, current_value, purchase_date)
SELECT 
    1, 1, 'stocks', 'Apple Inc.', 30000, 35000, NOW() - INTERVAL '180 days'
UNION ALL SELECT 
    1, 1, 'stocks', 'Microsoft Corp.', 25000, 28000, NOW() - INTERVAL '150 days'
UNION ALL SELECT 
    1, 1, 'crypto', 'Bitcoin', 20000, 24000, NOW() - INTERVAL '120 days'
UNION ALL SELECT 
    1, 1, 'bonds', 'US Treasury', 15000, 15500, NOW() - INTERVAL '200 days'
UNION ALL SELECT 
    1, 1, 'real_estate', 'REIT Fund', 10000, 12500, NOW() - INTERVAL '90 days'
UNION ALL SELECT 
    1, 2, 'stocks', 'Tesla Inc.', 75000, 92000, NOW() - INTERVAL '220 days'
UNION ALL SELECT 
    1, 2, 'stocks', 'Amazon.com', 60000, 68000, NOW() - INTERVAL '190 days'
UNION ALL SELECT 
    1, 2, 'crypto', 'Ethereum', 50000, 58000, NOW() - INTERVAL '140 days'
UNION ALL SELECT 
    1, 2, 'bonds', 'Corporate Bonds', 40000, 42000, NOW() - INTERVAL '210 days'
UNION ALL SELECT 
    1, 2, 'real_estate', 'Commercial REIT', 25000, 25000, NOW() - INTERVAL '100 days'
UNION ALL SELECT 
    1, 3, 'stocks', 'Google (Alphabet)', 150000, 170000, NOW() - INTERVAL '240 days'
UNION ALL SELECT 
    1, 3, 'stocks', 'Meta Platforms', 120000, 125000, NOW() - INTERVAL '200 days'
UNION ALL SELECT 
    1, 3, 'crypto', 'Bitcoin', 100000, 115000, NOW() - INTERVAL '180 days'
UNION ALL SELECT 
    1, 3, 'bonds', 'Government Bonds', 80000, 82000, NOW() - INTERVAL '250 days'
UNION ALL SELECT 
    1, 3, 'real_estate', 'Residential REIT', 50000, 58000, NOW() - INTERVAL '130 days';;