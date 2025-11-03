-- Agent #72 (Financial Performance Analyzer) Database Schema
-- This migration creates tables for financial performance metrics and ROI calculations

-- Financial performance metrics for each agent
CREATE TABLE financial_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    
    -- Time period and calculation metadata
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    calculation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Core Financial Metrics
    total_revenue DECIMAL(15,2) DEFAULT 0,
    total_investments DECIMAL(15,2) DEFAULT 0,
    total_expenses DECIMAL(15,2) DEFAULT 0,
    net_profit DECIMAL(15,2) GENERATED ALWAYS AS (total_revenue - total_expenses) STORED,
    
    -- ROI Calculations
    roi_percentage DECIMAL(5,2), -- ROI = (Net Profit / Total Investment) * 100
    annualized_roi DECIMAL(5,2), -- Annualized return percentage
    risk_adjusted_roi DECIMAL(5,2), -- ROI adjusted for risk level
    
    -- Performance Scores (1-100 scale)
    performance_score INTEGER CHECK (performance_score >= 0 AND performance_score <= 100),
    efficiency_score INTEGER CHECK (efficiency_score >= 0 AND efficiency_score <= 100),
    growth_score INTEGER CHECK (growth_score >= 0 AND growth_score <= 100),
    stability_score INTEGER CHECK (stability_score >= 0 AND stability_score <= 100),
    
    -- Risk Metrics
    risk_level DECIMAL(3,2) DEFAULT 0.5, -- 0.0 (low risk) to 1.0 (high risk)
    volatility_score DECIMAL(5,2) DEFAULT 0,
    max_drawdown DECIMAL(5,2) DEFAULT 0,
    
    -- Market Analysis
    market_performance DECIMAL(5,2) DEFAULT 0, -- How agent performs vs market
    benchmark_comparison DECIMAL(5,2) DEFAULT 0, -- vs industry benchmark
    
    -- Additional Metrics
    user_satisfaction DECIMAL(3,2) DEFAULT 0, -- 0.0 to 5.0 scale
    reliability_score INTEGER CHECK (reliability_score >= 0 AND reliability_score <= 100),
    scalability_score INTEGER CHECK (scalability_score >= 0 AND scalability_score <= 100),
    
    -- Calculation metadata
    calculation_method VARCHAR(100) DEFAULT 'agent72_v1',
    data_quality_score DECIMAL(3,2) DEFAULT 0, -- Confidence in data quality
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Historical financial data points
CREATE TABLE financial_data_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,4) NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    data_source VARCHAR(100) DEFAULT 'agent72_auto',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Agent performance rankings and comparisons
CREATE TABLE agent_rankings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    calculation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ranking_period VARCHAR(50) NOT NULL, -- 'daily', 'weekly', 'monthly', 'quarterly', 'yearly'
    
    -- Top performers by different metrics
    best_roi_agents JSONB, -- Array of agent IDs with best ROI
    best_performance_agents JSONB, -- Array of agent IDs with best overall performance
    most_stable_agents JSONB, -- Array of agent IDs with best stability
    highest_growth_agents JSONB, -- Array of agent IDs with best growth
    lowest_risk_agents JSONB, -- Array of agent IDs with lowest risk
    
    -- Market analysis
    market_average_roi DECIMAL(5,2),
    market_median_roi DECIMAL(5,2),
    total_market_cap DECIMAL(15,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Investment portfolio analysis
CREATE TABLE portfolio_analysis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    portfolio_name VARCHAR(255),
    
    -- Portfolio Composition
    total_value DECIMAL(15,2) DEFAULT 0,
    total_invested DECIMAL(15,2) DEFAULT 0,
    current_return DECIMAL(15,2) DEFAULT 0,
    return_percentage DECIMAL(5,2) GENERATED ALWAYS AS (
        CASE WHEN total_invested > 0 THEN ((current_return - total_invested) / total_invested) * 100 
        ELSE 0 END
    ) STORED,
    
    -- Risk Assessment
    portfolio_risk_level DECIMAL(3,2) DEFAULT 0.5,
    diversification_score INTEGER CHECK (diversification_score >= 0 AND diversification_score <= 100),
    concentration_risk INTEGER CHECK (concentration_risk >= 0 AND concentration_risk <= 100),
    
    -- Performance Metrics
    roi_comparison DECIMAL(5,2), -- vs market benchmark
    performance_grade CHAR(1), -- A, B, C, D, F
    rebalancing_needed BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Portfolio holdings (individual agent investments)
CREATE TABLE portfolio_holdings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id UUID REFERENCES portfolio_analysis(id) ON DELETE CASCADE,
    agent_id INTEGER NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    
    -- Investment Details
    investment_amount DECIMAL(15,2) NOT NULL,
    current_value DECIMAL(15,2) DEFAULT 0,
    purchase_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Performance Tracking
    roi DECIMAL(5,2) DEFAULT 0,
    return_amount DECIMAL(15,2) DEFAULT 0,
    is_profitable BOOLEAN GENERATED ALWAYS AS (return_amount > 0) STORED,
    
    -- Portfolio allocation
    allocation_percentage DECIMAL(5,2), -- % of total portfolio
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Automated financial analysis jobs
CREATE TABLE analysis_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_type VARCHAR(100) NOT NULL, -- 'daily_metrics', 'weekly_ranking', 'monthly_portfolio', 'rebalance_check'
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'failed'
    
    -- Job Configuration
    agent_id INTEGER REFERENCES agents(id),
    user_id UUID REFERENCES auth.users(id),
    portfolio_id UUID REFERENCES portfolio_analysis(id),
    
    -- Results
    result_data JSONB,
    error_message TEXT,
    execution_time_ms INTEGER,
    
    -- Scheduling
    scheduled_for TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Financial insights and recommendations
CREATE TABLE financial_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id INTEGER REFERENCES agents(id),
    user_id UUID REFERENCES auth.users(id),
    portfolio_id UUID REFERENCES portfolio_analysis(id),
    
    -- Insight Details
    insight_type VARCHAR(100) NOT NULL, -- 'performance_alert', 'rebalancing_opportunity', 'risk_warning', 'growth_opportunity'
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority_level INTEGER CHECK (priority_level >= 1 AND priority_level <= 5), -- 1=low, 5=critical
    
    -- Financial Data
    impact_value DECIMAL(15,2), -- Potential financial impact
    confidence_level DECIMAL(3,2), -- 0.0 to 1.0
    
    -- Recommendation
    recommended_action TEXT,
    expected_roi_improvement DECIMAL(5,2),
    
    -- Status
    is_read BOOLEAN DEFAULT false,
    is_actioned BOOLEAN DEFAULT false,
    action_taken TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days')
);

-- Create indexes for performance
CREATE INDEX idx_financial_metrics_agent_period ON financial_metrics(agent_id, period_start, period_end);
CREATE INDEX idx_financial_data_points_agent_time ON financial_data_points(agent_id, recorded_at DESC);
CREATE INDEX idx_agent_rankings_date_period ON agent_rankings(calculation_date DESC, ranking_period);
CREATE INDEX idx_portfolio_analysis_user ON portfolio_analysis(user_id);
CREATE INDEX idx_portfolio_holdings_portfolio ON portfolio_holdings(portfolio_id);
CREATE INDEX idx_analysis_jobs_status_scheduled ON analysis_jobs(status, scheduled_for);
CREATE INDEX idx_financial_insights_user_unread ON financial_insights(user_id, is_read, priority_level DESC);

-- Enable Row Level Security
ALTER TABLE financial_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_data_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_holdings ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_insights ENABLE ROW LEVEL SECURITY;

-- RLS Policies for financial_metrics (read-only for most users, admin access only for writes)
CREATE POLICY "Anyone can read financial metrics" ON financial_metrics FOR SELECT USING (true);
CREATE POLICY "Service role can manage financial metrics" ON financial_metrics FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- RLS Policies for financial_data_points
CREATE POLICY "Anyone can read financial data points" ON financial_data_points FOR SELECT USING (true);
CREATE POLICY "Service role can manage financial data points" ON financial_data_points FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- RLS Policies for agent_rankings (public read)
CREATE POLICY "Anyone can read agent rankings" ON agent_rankings FOR SELECT USING (true);
CREATE POLICY "Service role can manage agent rankings" ON agent_rankings FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- RLS Policies for portfolio_analysis (user-specific)
CREATE POLICY "Users can view own portfolio analysis" ON portfolio_analysis FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own portfolio analysis" ON portfolio_analysis FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for portfolio_holdings (user-specific)
CREATE POLICY "Users can view own portfolio holdings" ON portfolio_holdings FOR SELECT USING (
    auth.uid() IN (SELECT user_id FROM portfolio_analysis WHERE id = portfolio_id)
);
CREATE POLICY "Users can manage own portfolio holdings" ON portfolio_holdings FOR ALL USING (
    auth.uid() IN (SELECT user_id FROM portfolio_analysis WHERE id = portfolio_id)
);

-- RLS Policies for analysis_jobs
CREATE POLICY "Service role can manage analysis jobs" ON analysis_jobs FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- RLS Policies for financial_insights (user-specific)
CREATE POLICY "Users can view own financial insights" ON financial_insights FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role can manage financial insights" ON financial_insights FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Enable realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE financial_metrics;
ALTER PUBLICATION supabase_realtime ADD TABLE portfolio_analysis;
ALTER PUBLICATION supabase_realtime ADD TABLE financial_insights;