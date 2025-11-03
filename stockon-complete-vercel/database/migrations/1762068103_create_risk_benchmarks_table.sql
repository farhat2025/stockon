-- Migration: create_risk_benchmarks_table
-- Created at: 1762068103

-- Risk Benchmarks table for Agent #13
CREATE TABLE IF NOT EXISTS risk_benchmarks (
    id SERIAL PRIMARY KEY,
    risk_type VARCHAR(20) NOT NULL CHECK (risk_type IN ('HIGH_RISK', 'LOW_RISK')),
    keywords TEXT[] NOT NULL,
    industry VARCHAR(50) NOT NULL,
    risk_multiplier DECIMAL(3,2) DEFAULT 1.0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster keyword searches
CREATE INDEX IF NOT EXISTS idx_risk_benchmarks_industry ON risk_benchmarks(industry);
CREATE INDEX IF NOT EXISTS idx_risk_benchmarks_type ON risk_benchmarks(risk_type);

-- Seed with initial risk data
INSERT INTO risk_benchmarks (risk_type, keywords, industry, risk_multiplier) VALUES
('HIGH_RISK', ARRAY['crypto trading', 'cryptocurrency exchange', 'unregulated finance', 'gambling', 'payday loans', 'betting platform', 'casino'], 'FINANCE', 1.5),
('HIGH_RISK', ARRAY['medical diagnosis', 'prescription drug', 'drug approval', 'clinical trials', 'surgery automation'], 'HEALTHCARE', 1.3),
('HIGH_RISK', ARRAY['autonomous vehicles', 'weapon systems', 'nuclear', 'biotech modification'], 'DEEPTECH', 1.4),
('HIGH_RISK', ARRAY['alcohol delivery', 'tobacco sales', 'vaping products', 'controlled substances'], 'ECOMMERCE', 1.2),
('LOW_RISK', ARRAY['internal analytics', 'educational tool', 'project management', 'content creation', 'productivity tool'], 'ANY', 0.8),
('LOW_RISK', ARRAY['e-commerce platform', 'inventory management', 'customer service', 'CRM system', 'marketing automation'], 'ECOMMERCE', 0.9),
('LOW_RISK', ARRAY['online learning', 'course platform', 'tutoring service', 'skill development'], 'EDTECH', 0.85),
('LOW_RISK', ARRAY['data visualization', 'reporting tool', 'dashboard builder', 'business intelligence'], 'ANALYTICS', 0.9)
ON CONFLICT DO NOTHING;;