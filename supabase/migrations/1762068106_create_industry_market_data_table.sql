-- Migration: create_industry_market_data_table
-- Created at: 1762068106

-- Industry Market Data table for Agent #1
CREATE TABLE IF NOT EXISTS industry_market_data (
    id SERIAL PRIMARY KEY,
    industry VARCHAR(50) NOT NULL UNIQUE,
    keywords TEXT[],
    market_size_billions DECIMAL(10,2),
    competition_level VARCHAR(20) CHECK (competition_level IN ('LOW', 'MEDIUM', 'HIGH')),
    avg_profit_margin DECIMAL(5,2),
    growth_rate DECIMAL(5,2),
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for industry lookups
CREATE INDEX IF NOT EXISTS idx_industry_market_data_industry ON industry_market_data(industry);

-- Seed with sample market data
INSERT INTO industry_market_data (industry, keywords, market_size_billions, competition_level, avg_profit_margin, growth_rate, description) VALUES
('ECOMMERCE', ARRAY['e-commerce', 'online store', 'marketplace', 'retail'], 6.2, 'HIGH', 15.5, 14.2, 'Global e-commerce market with high competition but steady growth'),
('FINTECH', ARRAY['fintech', 'payments', 'digital banking', 'finance'], 8.1, 'MEDIUM', 22.3, 25.8, 'Financial technology sector with strong growth potential'),
('HEALTHTECH', ARRAY['healthcare', 'medical', 'telemedicine', 'health'], 4.5, 'MEDIUM', 18.7, 16.4, 'Healthcare technology with regulatory considerations'),
('EDTECH', ARRAY['education', 'learning', 'training', 'e-learning'], 2.8, 'LOW', 20.1, 18.9, 'Education technology with growing demand'),
('SAAS', ARRAY['software as a service', 'cloud software', 'enterprise software'], 12.5, 'HIGH', 25.4, 21.3, 'Software as a Service with high margins'),
('ANALYTICS', ARRAY['data analytics', 'business intelligence', 'data visualization'], 3.2, 'MEDIUM', 28.5, 19.7, 'Data analytics and BI tools'),
('MARKETING', ARRAY['digital marketing', 'advertising tech', 'martech'], 5.8, 'HIGH', 18.2, 17.5, 'Marketing technology and automation'),
('DEEPTECH', ARRAY['AI', 'blockchain', 'IoT', 'robotics'], 4.1, 'LOW', 12.3, 32.1, 'Deep technology with high innovation potential')
ON CONFLICT (industry) DO NOTHING;;