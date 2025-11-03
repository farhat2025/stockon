-- Migration: add_agent72_financial_performance
-- Created at: 1762077367

-- Agent #72: Financial Performance Analyzer Database Schema
-- Migration: Add Agent 72 Financial Performance Tables
-- Date: 2025-11-02

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Agent Financial Metrics Table
CREATE TABLE IF NOT EXISTS agent_financial_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id TEXT NOT NULL UNIQUE,
    agent_name TEXT NOT NULL,
    category TEXT NOT NULL,
    roi_percentage DECIMAL(10,2),
    total_investment DECIMAL(15,2) DEFAULT 0,
    current_value DECIMAL(15,2) DEFAULT 0,
    profit_loss DECIMAL(15,2) DEFAULT 0,
    performance_score INTEGER CHECK (performance_score >= 0 AND performance_score <= 100),
    risk_score INTEGER CHECK (risk_score >= 0 AND risk_score <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
);

-- Portfolio Performance Table
CREATE TABLE IF NOT EXISTS portfolio_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id TEXT NOT NULL,
    date_measured DATE NOT NULL,
    value DECIMAL(15,2) NOT NULL,
    daily_return DECIMAL(8,4),
    weekly_return DECIMAL(8,4),
    monthly_return DECIMAL(8,4),
    yearly_return DECIMAL(8,4),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
);

-- Market Trends Table
CREATE TABLE IF NOT EXISTS market_trends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trend_name TEXT NOT NULL,
    category TEXT NOT NULL,
    trend_impact INTEGER CHECK (trend_impact >= -10 AND trend_impact <= 10),
    description TEXT,
    market_condition TEXT,
    confidence_level DECIMAL(4,2) CHECK (confidence_level >= 0 AND confidence_level <= 1),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Risk Assessments Table
CREATE TABLE IF NOT EXISTS risk_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id TEXT NOT NULL,
    risk_type TEXT NOT NULL,
    risk_score DECIMAL(4,2) CHECK (risk_score >= 0 AND risk_score <= 10),
    risk_factors JSONB,
    mitigation_strategies JSONB,
    assessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agent_financial_metrics_agent_id ON agent_financial_metrics(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_financial_metrics_performance_score ON agent_financial_metrics(performance_score);
CREATE INDEX IF NOT EXISTS idx_portfolio_performance_agent_id ON portfolio_performance(agent_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_performance_date ON portfolio_performance(date_measured);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_agent_id ON risk_assessments(agent_id);
CREATE INDEX IF NOT EXISTS idx_market_trends_category ON market_trends(category);

-- Row Level Security (RLS) Policies
ALTER TABLE agent_financial_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_assessments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for agent_financial_metrics
CREATE POLICY IF NOT EXISTS "Users can view agent financial metrics" ON agent_financial_metrics
    FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Users can insert agent financial metrics" ON agent_financial_metrics
    FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Users can update agent financial metrics" ON agent_financial_metrics
    FOR UPDATE USING (true);

-- RLS Policies for portfolio_performance
CREATE POLICY IF NOT EXISTS "Users can view portfolio performance" ON portfolio_performance
    FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Users can insert portfolio performance" ON portfolio_performance
    FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Users can update portfolio performance" ON portfolio_performance
    FOR UPDATE USING (true);

-- RLS Policies for market_trends
CREATE POLICY IF NOT EXISTS "Users can view market trends" ON market_trends
    FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Users can insert market trends" ON market_trends
    FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Users can update market trends" ON market_trends
    FOR UPDATE USING (true);

-- RLS Policies for risk_assessments
CREATE POLICY IF NOT EXISTS "Users can view risk assessments" ON risk_assessments
    FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Users can insert risk assessments" ON risk_assessments
    FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Users can update risk assessments" ON risk_assessments
    FOR UPDATE USING (true);

-- Insert sample market trends data for Agent #72
INSERT INTO market_trends (trend_name, category, trend_impact, description, market_condition, confidence_level) VALUES
    ('AI Market Growth', 'Technology', 7, 'Strong growth in AI market adoption across sectors', 'Bullish', 0.85),
    ('Blockchain Adoption', 'Finance', 5, 'Increased blockchain and DeFi integration', 'Bullish', 0.75),
    ('ESG Investment Focus', 'Sustainability', 6, 'Growing focus on ESG-compliant investments', 'Neutral', 0.70),
    ('Crypto Volatility', 'Cryptocurrency', -4, 'High volatility in cryptocurrency markets', 'Bearish', 0.80),
    ('Interest Rate Changes', 'Macro-Economic', 3, 'Federal Reserve policy adjustments affecting investments', 'Neutral', 0.65),
    ('Green Energy Transition', 'Energy', 8, 'Accelerating transition to renewable energy sources', 'Bullish', 0.90),
    ('Quantum Computing', 'Technology', 4, 'Emerging quantum computing applications in finance', 'Neutral', 0.60),
    ('Remote Work Impact', 'Workforce', 2, 'Long-term changes in workplace dynamics affecting real estate', 'Bullish', 0.75);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_agent_financial_metrics_updated_at BEFORE UPDATE ON agent_financial_metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_market_trends_updated_at BEFORE UPDATE ON market_trends
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE agent_financial_metrics IS 'Financial performance metrics for agents in the marketplace';
COMMENT ON TABLE portfolio_performance IS 'Time-series performance data for agent portfolios';
COMMENT ON TABLE market_trends IS 'Market trend analysis for investment decision support';
COMMENT ON TABLE risk_assessments IS 'Risk analysis and assessment data for agents';;