-- Migration: create_performance_analytics_tables
-- Created at: 1761818595

-- Performance Analytics Schema
-- Tracks agent performance metrics and creates competitive leaderboards

-- Agent Performance Metrics Table
CREATE TABLE IF NOT EXISTS agent_performance_metrics (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Performance Metrics
    total_revenue DECIMAL(12,2) DEFAULT 0,
    monthly_revenue DECIMAL(12,2) DEFAULT 0,
    revenue_growth_rate DECIMAL(5,2) DEFAULT 0, -- percentage
    
    accuracy_score DECIMAL(5,2) DEFAULT 0, -- 0-100 scale
    user_satisfaction DECIMAL(5,2) DEFAULT 0, -- 0-100 scale
    uptime_percentage DECIMAL(5,2) DEFAULT 0, -- 0-100 scale
    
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
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Category-specific Rankings
    category VARCHAR(50) NOT NULL, -- 'revenue', 'accuracy', 'growth', 'satisfaction', 'overall'
    rank INTEGER NOT NULL,
    score DECIMAL(10,2) NOT NULL,
    
    -- Performance Details
    previous_rank INTEGER,
    rank_change INTEGER, -- positive = moved up, negative = moved down
    percentile DECIMAL(5,2), -- top X% of agents
    
    -- Achievement Tracking
    badges JSONB DEFAULT '[]'::jsonb, -- array of earned badges
    achievements JSONB DEFAULT '[]'::jsonb, -- array of achievements
    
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
    id BIGSERIAL PRIMARY KEY,
    
    -- Benchmark Categories
    category VARCHAR(50) NOT NULL, -- 'industry', 'niche', 'all_agents'
    niche VARCHAR(100), -- specific niche if applicable
    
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

-- Performance Trends Table (for historical tracking)
CREATE TABLE IF NOT EXISTS performance_trends (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    -- Metric Snapshots
    revenue DECIMAL(12,2),
    accuracy DECIMAL(5,2),
    satisfaction DECIMAL(5,2),
    active_users INTEGER,
    uptime DECIMAL(5,2),
    
    -- Calculated Trends
    revenue_trend VARCHAR(20), -- 'up', 'down', 'stable'
    user_trend VARCHAR(20),
    performance_trend VARCHAR(20),
    
    -- Snapshot Date
    snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    created_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(agent_id, snapshot_date)
);

-- Indexes for Performance Queries
CREATE INDEX IF NOT EXISTS idx_performance_metrics_agent 
    ON agent_performance_metrics(agent_id);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_date 
    ON agent_performance_metrics(measurement_date DESC);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_overall_rank 
    ON agent_performance_metrics(overall_rank);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_revenue_rank 
    ON agent_performance_metrics(revenue_rank);

-- Indexes for Leaderboard Queries
CREATE INDEX IF NOT EXISTS idx_leaderboard_category_rank 
    ON leaderboard_rankings(category, rank);
CREATE INDEX IF NOT EXISTS idx_leaderboard_agent 
    ON leaderboard_rankings(agent_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_period 
    ON leaderboard_rankings(period_end DESC);

-- Indexes for Benchmarks
CREATE INDEX IF NOT EXISTS idx_benchmarks_category 
    ON performance_benchmarks(category, niche);
CREATE INDEX IF NOT EXISTS idx_benchmarks_period 
    ON performance_benchmarks(period_end DESC);

-- Indexes for Trends
CREATE INDEX IF NOT EXISTS idx_trends_agent_date 
    ON performance_trends(agent_id, snapshot_date DESC);

-- Enable Row Level Security
ALTER TABLE agent_performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_trends ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Public Read, Service Role Write)
CREATE POLICY "Public read access for performance metrics"
    ON agent_performance_metrics FOR SELECT
    USING (true);

CREATE POLICY "Public read access for leaderboards"
    ON leaderboard_rankings FOR SELECT
    USING (true);

CREATE POLICY "Public read access for benchmarks"
    ON performance_benchmarks FOR SELECT
    USING (true);

CREATE POLICY "Public read access for trends"
    ON performance_trends FOR SELECT
    USING (true);

-- Function to update rankings automatically
CREATE OR REPLACE FUNCTION update_performance_rankings()
RETURNS void AS $$
BEGIN
    -- Update overall rankings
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
    
    -- Update revenue rankings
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
    
    -- Update accuracy rankings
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
    
    -- Update satisfaction rankings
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
    
    -- Update growth rankings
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

-- Trigger to update updated_at timestamp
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