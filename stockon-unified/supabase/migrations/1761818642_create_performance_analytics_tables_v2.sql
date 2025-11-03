-- Migration: create_performance_analytics_tables_v2
-- Created at: 1761818642

-- Performance Analytics Schema (Fixed for UUID)
-- Tracks agent performance metrics and creates competitive leaderboards

-- Agent Performance Metrics Table
CREATE TABLE IF NOT EXISTS agent_performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Performance Metrics
    total_revenue DECIMAL(12,2) DEFAULT 0,
    monthly_revenue DECIMAL(12,2) DEFAULT 0,
    revenue_growth_rate DECIMAL(5,2) DEFAULT 0,
    
    accuracy_score DECIMAL(5,2) DEFAULT 0,
    user_satisfaction DECIMAL(5,2) DEFAULT 0,
    uptime_percentage DECIMAL(5,2) DEFAULT 0,
    
    -- User Metrics
    total_users INTEGER DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    user_retention_rate DECIMAL(5,2) DEFAULT 0,
    
    -- Performance Indicators
    response_time_ms INTEGER DEFAULT 0,
    error_rate DECIMAL(5,2) DEFAULT 0,
    success_rate DECIMAL(5,2) DEFAULT 0,
    
    -- Growth Metrics
    user_growth_rate DECIMAL(5,2) DEFAULT 0,
    revenue_per_user DECIMAL(10,2) DEFAULT 0,
    
    -- Rankings
    overall_rank INTEGER,
    revenue_rank INTEGER,
    accuracy_rank INTEGER,
    satisfaction_rank INTEGER,
    growth_rank INTEGER,
    
    -- Metadata
    measurement_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Leaderboard Rankings Table
CREATE TABLE IF NOT EXISTS leaderboard_rankings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Category-specific Rankings
    category VARCHAR(50) NOT NULL,
    rank INTEGER NOT NULL,
    score DECIMAL(10,2) NOT NULL,
    
    -- Performance Details
    previous_rank INTEGER,
    rank_change INTEGER,
    percentile DECIMAL(5,2),
    
    -- Achievement Tracking
    badges JSONB DEFAULT '[]'::jsonb,
    achievements JSONB DEFAULT '[]'::jsonb,
    
    -- Time Period
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(agent_id, category, period_start, period_end)
);

-- Performance Benchmarks Table
CREATE TABLE IF NOT EXISTS performance_benchmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Benchmark Categories
    category VARCHAR(50) NOT NULL,
    niche VARCHAR(100),
    
    -- Benchmark Metrics
    avg_revenue DECIMAL(12,2),
    median_revenue DECIMAL(12,2),
    top_10_avg_revenue DECIMAL(12,2),
    
    avg_accuracy DECIMAL(5,2),
    median_accuracy DECIMAL(5,2),
    top_10_avg_accuracy DECIMAL(5,2),
    
    avg_satisfaction DECIMAL(5,2),
    median_satisfaction DECIMAL(5,2),
    top_10_avg_satisfaction DECIMAL(5,2),
    
    avg_growth_rate DECIMAL(5,2),
    median_growth_rate DECIMAL(5,2),
    top_10_avg_growth_rate DECIMAL(5,2),
    
    -- Sample Size
    agent_count INTEGER NOT NULL,
    
    -- Time Period
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(category, niche, period_start, period_end)
);

-- Performance Trends Table
CREATE TABLE IF NOT EXISTS performance_trends (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Metric Snapshots
    revenue DECIMAL(12,2),
    accuracy DECIMAL(5,2),
    satisfaction DECIMAL(5,2),
    active_users INTEGER,
    uptime DECIMAL(5,2),
    
    -- Calculated Trends
    revenue_trend VARCHAR(20),
    user_trend VARCHAR(20),
    performance_trend VARCHAR(20),
    
    -- Snapshot Date
    snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    created_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(agent_id, snapshot_date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_performance_metrics_agent 
    ON agent_performance_metrics(agent_id);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_date 
    ON agent_performance_metrics(measurement_date DESC);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_overall_rank 
    ON agent_performance_metrics(overall_rank);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_revenue_rank 
    ON agent_performance_metrics(revenue_rank);

CREATE INDEX IF NOT EXISTS idx_leaderboard_category_rank 
    ON leaderboard_rankings(category, rank);
CREATE INDEX IF NOT EXISTS idx_leaderboard_agent 
    ON leaderboard_rankings(agent_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_period 
    ON leaderboard_rankings(period_end DESC);

CREATE INDEX IF NOT EXISTS idx_benchmarks_category 
    ON performance_benchmarks(category, niche);
CREATE INDEX IF NOT EXISTS idx_benchmarks_period 
    ON performance_benchmarks(period_end DESC);

CREATE INDEX IF NOT EXISTS idx_trends_agent_date 
    ON performance_trends(agent_id, snapshot_date DESC);

-- Enable Row Level Security
ALTER TABLE agent_performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_trends ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public read performance metrics"
    ON agent_performance_metrics FOR SELECT
    USING (true);

CREATE POLICY "Public read leaderboards"
    ON leaderboard_rankings FOR SELECT
    USING (true);

CREATE POLICY "Public read benchmarks"
    ON performance_benchmarks FOR SELECT
    USING (true);

CREATE POLICY "Public read trends"
    ON performance_trends FOR SELECT
    USING (true);

-- Function to update rankings
CREATE OR REPLACE FUNCTION update_performance_rankings()
RETURNS void AS $$
BEGIN
    WITH ranked_agents AS (
        SELECT 
            id,
            agent_id,
            ROW_NUMBER() OVER (ORDER BY 
                (total_revenue * 0.3 + 
                 accuracy_score * 0.25 + 
                 user_satisfaction * 0.25 + 
                 uptime_percentage * 0.2) DESC
            ) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET overall_rank = ra.new_rank,
        updated_at = NOW()
    FROM ranked_agents ra
    WHERE apm.id = ra.id;
    
    WITH ranked_revenue AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY total_revenue DESC) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET revenue_rank = rr.new_rank,
        updated_at = NOW()
    FROM ranked_revenue rr
    WHERE apm.id = rr.id;
    
    WITH ranked_accuracy AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY accuracy_score DESC) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET accuracy_rank = ra.new_rank,
        updated_at = NOW()
    FROM ranked_accuracy ra
    WHERE apm.id = ra.id;
    
    WITH ranked_satisfaction AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY user_satisfaction DESC) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET satisfaction_rank = rs.new_rank,
        updated_at = NOW()
    FROM ranked_satisfaction rs
    WHERE apm.id = rs.id;
    
    WITH ranked_growth AS (
        SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY revenue_growth_rate DESC) as new_rank
        FROM agent_performance_metrics
        WHERE measurement_date = CURRENT_DATE
    )
    UPDATE agent_performance_metrics apm
    SET growth_rank = rg.new_rank,
        updated_at = NOW()
    FROM ranked_growth rg
    WHERE apm.id = rg.id;
END;
$$ LANGUAGE plpgsql;

-- Trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_performance_metrics_updated_at
    BEFORE UPDATE ON agent_performance_metrics
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leaderboard_updated_at
    BEFORE UPDATE ON leaderboard_rankings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_benchmarks_updated_at
    BEFORE UPDATE ON performance_benchmarks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();;