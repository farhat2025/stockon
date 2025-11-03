-- Migration: add_agent72_financial_performance
-- Created at: 1762077425

-- Agent #72: Financial Performance Analyzer Database Schema
-- Migration: Add Agent 72 Financial Performance Tables
-- Date: 2025-11-02

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Agent Financial Metrics Table
CREATE TABLE IF NOT EXISTS agent_financial_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL UNIQUE,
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
    agent_id UUID NOT NULL,
    date_measured DATE NOT NULL,
    value DECIMAL(15,2) NOT NULL,
    daily_return DECIMAL(8,4),
    weekly_return DECIMAL(8,4),
    monthly_return DECIMAL(8,4),
    yearly_return DECIMAL(8,4),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
);

-- Risk Assessments Table (Agent #72 specific)
CREATE TABLE IF NOT EXISTS agent_risk_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL,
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
CREATE INDEX IF NOT EXISTS idx_agent_risk_assessments_agent_id ON agent_risk_assessments(agent_id);

-- Row Level Security (RLS) Policies
ALTER TABLE agent_financial_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_risk_assessments ENABLE ROW LEVEL SECURITY;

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
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();;