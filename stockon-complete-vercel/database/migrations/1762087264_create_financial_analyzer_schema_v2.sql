-- Migration: create_financial_analyzer_schema_v2
-- Created at: 1762087264

-- Financial Analyzer Agent #72 Database Schema
-- Production-ready financial analysis system

-- ==================== TABLE 1: Agents ====================
CREATE TABLE IF NOT EXISTS agents (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    performance_score NUMERIC(5,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agents_type ON agents(type);
CREATE INDEX IF NOT EXISTS idx_agents_status ON agents(status);

-- ==================== TABLE 2: Investors ====================
CREATE TABLE IF NOT EXISTS investors (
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

CREATE INDEX IF NOT EXISTS idx_investors_email ON investors(email);

-- ==================== TABLE 3: Investments ====================
CREATE TABLE IF NOT EXISTS investments (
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

CREATE INDEX IF NOT EXISTS idx_investments_investor_id ON investments(investor_id);
CREATE INDEX IF NOT EXISTS idx_investments_agent_id ON investments(agent_id);
CREATE INDEX IF NOT EXISTS idx_investments_asset_type ON investments(asset_type);

-- ==================== TABLE 4: Performance History ====================
CREATE TABLE IF NOT EXISTS performance_history (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES agents(id) ON DELETE SET NULL,
    investor_id BIGINT REFERENCES investors(id) ON DELETE CASCADE,
    metric_type VARCHAR(100) NOT NULL,
    metric_value NUMERIC(15,4) NOT NULL,
    period VARCHAR(50) NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_performance_history_investor_id ON performance_history(investor_id);
CREATE INDEX IF NOT EXISTS idx_performance_history_agent_id ON performance_history(agent_id);
CREATE INDEX IF NOT EXISTS idx_performance_history_metric_type ON performance_history(metric_type);
CREATE INDEX IF NOT EXISTS idx_performance_history_recorded_at ON performance_history(recorded_at);

-- ==================== Row Level Security (RLS) ====================
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE investors ENABLE ROW LEVEL SECURITY;
ALTER TABLE investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_history ENABLE ROW LEVEL SECURITY;

-- Public access policies (allow all operations for simplicity)
CREATE POLICY IF NOT EXISTS "Enable all for agents" ON agents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Enable all for investors" ON investors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Enable all for investments" ON investments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Enable all for performance_history" ON performance_history FOR ALL USING (true) WITH CHECK (true);

-- ==================== Seed Data ====================

-- Insert Financial Analyzer Agent #72
INSERT INTO agents (name, type, status, performance_score)
VALUES ('Financial Analyzer #72', 'financial_analyzer', 'active', 100.00)
ON CONFLICT DO NOTHING;

-- Insert Demo Investors
INSERT INTO investors (name, email, total_investment, current_portfolio_value)
VALUES 
    ('Ahmed Mohammed', 'ahmed@example.com', 100000, 115000),
    ('Sara Ali', 'sara@example.com', 250000, 285000),
    ('Omar Hassan', 'omar@example.com', 500000, 550000)
ON CONFLICT (email) DO NOTHING;

-- Insert Demo Investments
WITH agent_data AS (
    SELECT id FROM agents WHERE type = 'financial_analyzer' LIMIT 1
),
investor_1 AS (
    SELECT id FROM investors WHERE email = 'ahmed@example.com' LIMIT 1
),
investor_2 AS (
    SELECT id FROM investors WHERE email = 'sara@example.com' LIMIT 1
),
investor_3 AS (
    SELECT id FROM investors WHERE email = 'omar@example.com' LIMIT 1
)
INSERT INTO investments (agent_id, investor_id, asset_type, asset_name, initial_amount, current_value, purchase_date)
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_1),
    'stocks', 'Apple Inc.', 30000, 35000, NOW() - INTERVAL '180 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_1) AND asset_name = 'Apple Inc.')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_1),
    'stocks', 'Microsoft Corp.', 25000, 28000, NOW() - INTERVAL '150 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_1) AND asset_name = 'Microsoft Corp.')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_1),
    'crypto', 'Bitcoin', 20000, 24000, NOW() - INTERVAL '120 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_1) AND asset_name = 'Bitcoin')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_1),
    'bonds', 'US Treasury', 15000, 15500, NOW() - INTERVAL '200 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_1) AND asset_name = 'US Treasury')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_1),
    'real_estate', 'REIT Fund', 10000, 12500, NOW() - INTERVAL '90 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_1) AND asset_name = 'REIT Fund')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_2),
    'stocks', 'Tesla Inc.', 75000, 92000, NOW() - INTERVAL '220 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_2) AND asset_name = 'Tesla Inc.')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_2),
    'stocks', 'Amazon.com', 60000, 68000, NOW() - INTERVAL '190 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_2) AND asset_name = 'Amazon.com')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_2),
    'crypto', 'Ethereum', 50000, 58000, NOW() - INTERVAL '140 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_2) AND asset_name = 'Ethereum')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_2),
    'bonds', 'Corporate Bonds', 40000, 42000, NOW() - INTERVAL '210 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_2) AND asset_name = 'Corporate Bonds')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_2),
    'real_estate', 'Commercial REIT', 25000, 25000, NOW() - INTERVAL '100 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_2) AND asset_name = 'Commercial REIT')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_3),
    'stocks', 'Google (Alphabet)', 150000, 170000, NOW() - INTERVAL '240 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_3) AND asset_name = 'Google (Alphabet)')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_3),
    'stocks', 'Meta Platforms', 120000, 125000, NOW() - INTERVAL '200 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_3) AND asset_name = 'Meta Platforms')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_3),
    'crypto', 'Bitcoin', 100000, 115000, NOW() - INTERVAL '180 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_3) AND asset_name = 'Bitcoin' AND investor_id = (SELECT id FROM investor_3))
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_3),
    'bonds', 'Government Bonds', 80000, 82000, NOW() - INTERVAL '250 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_3) AND asset_name = 'Government Bonds')
UNION ALL
SELECT 
    (SELECT id FROM agent_data),
    (SELECT id FROM investor_3),
    'real_estate', 'Residential REIT', 50000, 58000, NOW() - INTERVAL '130 days'
WHERE NOT EXISTS (SELECT 1 FROM investments WHERE investor_id = (SELECT id FROM investor_3) AND asset_name = 'Residential REIT');;