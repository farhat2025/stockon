-- ================================================================
-- PORTFOLIO REBALANCING & AUTO-DIVERSIFICATION SCHEMA
-- Intelligent Portfolio Rebalancing using Modern Portfolio Theory
-- ================================================================

-- 1. RISK PROFILES: Define different risk tolerance levels
CREATE TABLE IF NOT EXISTS risk_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_name VARCHAR(100) UNIQUE NOT NULL,
    risk_tolerance VARCHAR(20) NOT NULL CHECK (risk_tolerance IN ('conservative', 'moderate', 'aggressive', 'very_aggressive')),
    max_single_allocation DECIMAL(5,2) NOT NULL DEFAULT 20.00, -- Max % for single agent
    min_diversification_count INTEGER NOT NULL DEFAULT 5, -- Min number of agents
    target_sharpe_ratio DECIMAL(5,2), -- Target risk-adjusted return
    target_volatility DECIMAL(5,2), -- Target portfolio volatility %
    rebalancing_threshold DECIMAL(5,2) NOT NULL DEFAULT 5.00, -- Trigger rebalance if drift > %
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. PORTFOLIO ALLOCATIONS: Track target vs actual allocations
CREATE TABLE IF NOT EXISTS portfolio_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    risk_profile_id UUID REFERENCES risk_profiles(id) ON DELETE SET NULL,
    target_allocation DECIMAL(5,2) NOT NULL, -- Target % of portfolio
    current_allocation DECIMAL(5,2) NOT NULL, -- Current % of portfolio
    allocation_drift DECIMAL(5,2) GENERATED ALWAYS AS (ABS(current_allocation - target_allocation)) STORED,
    target_amount DECIMAL(12,2), -- Target dollar amount
    current_amount DECIMAL(12,2), -- Current dollar amount
    last_rebalanced_at TIMESTAMP,
    rebalancing_needed BOOLEAN GENERATED ALWAYS AS (ABS(current_allocation - target_allocation) > 5.0) STORED,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. CORRELATION MATRIX: Track inter-agent correlations
CREATE TABLE IF NOT EXISTS correlation_matrix (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_a_id UUID NOT NULL REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    agent_b_id UUID NOT NULL REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    correlation_coefficient DECIMAL(5,4) NOT NULL CHECK (correlation_coefficient >= -1 AND correlation_coefficient <= 1),
    covariance DECIMAL(12,6),
    data_points INTEGER NOT NULL, -- Number of data points used for calculation
    calculation_period_days INTEGER NOT NULL DEFAULT 30,
    confidence_level DECIMAL(5,2), -- Statistical confidence %
    calculated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(agent_a_id, agent_b_id)
);

-- 4. REBALANCING TRIGGERS: Automation rules for rebalancing
CREATE TABLE IF NOT EXISTS rebalancing_triggers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trigger_name VARCHAR(200) NOT NULL,
    trigger_type VARCHAR(50) NOT NULL CHECK (trigger_type IN ('drift', 'volatility', 'sharpe_ratio', 'correlation', 'time_based', 'performance')),
    is_active BOOLEAN DEFAULT true,
    risk_profile_id UUID REFERENCES risk_profiles(id) ON DELETE CASCADE,
    
    -- Trigger conditions
    threshold_value DECIMAL(10,2), -- Generic threshold
    comparison_operator VARCHAR(10) CHECK (comparison_operator IN ('>', '<', '>=', '<=', '==', '!=')),
    
    -- Specific conditions
    max_drift_percent DECIMAL(5,2), -- For drift triggers
    max_volatility DECIMAL(5,2), -- For volatility triggers
    min_sharpe_ratio DECIMAL(5,2), -- For Sharpe ratio triggers
    max_correlation DECIMAL(5,2), -- For correlation triggers
    time_interval_days INTEGER, -- For time-based triggers
    
    -- Action settings
    auto_execute BOOLEAN DEFAULT false,
    notification_only BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 5, -- 1=highest, 10=lowest
    
    last_triggered_at TIMESTAMP,
    trigger_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 5. REBALANCING HISTORY: Track all rebalancing actions
CREATE TABLE IF NOT EXISTS rebalancing_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rebalance_id VARCHAR(100) UNIQUE NOT NULL,
    triggered_by VARCHAR(50) NOT NULL CHECK (triggered_by IN ('manual', 'auto_drift', 'auto_volatility', 'auto_sharpe', 'auto_correlation', 'scheduled')),
    trigger_id UUID REFERENCES rebalancing_triggers(id) ON DELETE SET NULL,
    risk_profile_id UUID REFERENCES risk_profiles(id) ON DELETE SET NULL,
    
    -- Portfolio metrics before rebalancing
    pre_total_value DECIMAL(15,2) NOT NULL,
    pre_sharpe_ratio DECIMAL(5,2),
    pre_volatility DECIMAL(5,2),
    pre_expected_return DECIMAL(5,2),
    pre_diversification_score DECIMAL(5,2),
    
    -- Portfolio metrics after rebalancing
    post_total_value DECIMAL(15,2) NOT NULL,
    post_sharpe_ratio DECIMAL(5,2),
    post_volatility DECIMAL(5,2),
    post_expected_return DECIMAL(5,2),
    post_diversification_score DECIMAL(5,2),
    
    -- Improvement metrics
    sharpe_improvement DECIMAL(5,2) GENERATED ALWAYS AS (post_sharpe_ratio - pre_sharpe_ratio) STORED,
    volatility_reduction DECIMAL(5,2) GENERATED ALWAYS AS (pre_volatility - post_volatility) STORED,
    
    -- Rebalancing details
    agents_adjusted INTEGER NOT NULL,
    total_transactions INTEGER NOT NULL,
    execution_cost DECIMAL(10,2) DEFAULT 0.00,
    execution_time_seconds DECIMAL(8,2),
    status VARCHAR(50) NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'executing', 'completed', 'failed', 'rolled_back')),
    error_message TEXT,
    
    rebalanced_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 6. REBALANCING TRANSACTIONS: Detailed transaction log
CREATE TABLE IF NOT EXISTS rebalancing_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rebalancing_history_id UUID NOT NULL REFERENCES rebalancing_history(id) ON DELETE CASCADE,
    agent_id UUID NOT NULL REFERENCES portfolio_agents(id) ON DELETE CASCADE,
    
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('buy', 'sell', 'hold')),
    
    previous_allocation DECIMAL(5,2) NOT NULL,
    new_allocation DECIMAL(5,2) NOT NULL,
    allocation_change DECIMAL(5,2) GENERATED ALWAYS AS (new_allocation - previous_allocation) STORED,
    
    previous_amount DECIMAL(12,2) NOT NULL,
    new_amount DECIMAL(12,2) NOT NULL,
    amount_change DECIMAL(12,2) GENERATED ALWAYS AS (new_amount - previous_amount) STORED,
    
    reason TEXT,
    executed_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 7. EFFICIENT FRONTIER CACHE: Store calculated efficient frontier points
CREATE TABLE IF NOT EXISTS efficient_frontier_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    risk_profile_id UUID REFERENCES risk_profiles(id) ON DELETE CASCADE,
    target_return DECIMAL(5,2) NOT NULL,
    target_volatility DECIMAL(5,2) NOT NULL,
    sharpe_ratio DECIMAL(5,2),
    allocation_weights JSONB NOT NULL, -- {agent_id: weight}
    is_optimal BOOLEAN DEFAULT false,
    calculation_date TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '24 hours',
    created_at TIMESTAMP DEFAULT NOW()
);

-- ================================================================
-- INDEXES FOR PERFORMANCE
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_portfolio_allocations_agent ON portfolio_allocations(agent_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_allocations_drift ON portfolio_allocations(allocation_drift DESC);
CREATE INDEX IF NOT EXISTS idx_portfolio_allocations_rebalance_needed ON portfolio_allocations(rebalancing_needed) WHERE rebalancing_needed = true;

CREATE INDEX IF NOT EXISTS idx_correlation_matrix_agents ON correlation_matrix(agent_a_id, agent_b_id);
CREATE INDEX IF NOT EXISTS idx_correlation_matrix_coefficient ON correlation_matrix(correlation_coefficient);

CREATE INDEX IF NOT EXISTS idx_rebalancing_triggers_active ON rebalancing_triggers(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_rebalancing_triggers_type ON rebalancing_triggers(trigger_type);

CREATE INDEX IF NOT EXISTS idx_rebalancing_history_date ON rebalancing_history(rebalanced_at DESC);
CREATE INDEX IF NOT EXISTS idx_rebalancing_history_status ON rebalancing_history(status);

CREATE INDEX IF NOT EXISTS idx_rebalancing_transactions_history ON rebalancing_transactions(rebalancing_history_id);
CREATE INDEX IF NOT EXISTS idx_rebalancing_transactions_agent ON rebalancing_transactions(agent_id);

CREATE INDEX IF NOT EXISTS idx_efficient_frontier_profile ON efficient_frontier_cache(risk_profile_id);
CREATE INDEX IF NOT EXISTS idx_efficient_frontier_optimal ON efficient_frontier_cache(is_optimal) WHERE is_optimal = true;

-- ================================================================
-- HELPER FUNCTIONS
-- ================================================================

-- Function: Update portfolio allocations based on current values
CREATE OR REPLACE FUNCTION update_portfolio_allocations()
RETURNS void AS $$
DECLARE
    total_portfolio_value DECIMAL(15,2);
BEGIN
    -- Calculate total portfolio value
    SELECT COALESCE(SUM(allocated_capital + COALESCE(current_revenue, 0)), 0)
    INTO total_portfolio_value
    FROM portfolio_agents
    WHERE status = 'live';
    
    -- Update current allocations
    UPDATE portfolio_allocations pa
    SET current_amount = pg.allocated_capital + COALESCE(pg.current_revenue, 0),
        current_allocation = CASE 
            WHEN total_portfolio_value > 0 THEN 
                ((pg.allocated_capital + COALESCE(pg.current_revenue, 0)) / total_portfolio_value) * 100
            ELSE 0 
        END,
        updated_at = NOW()
    FROM portfolio_agents pg
    WHERE pa.agent_id = pg.id
    AND pg.status = 'live';
END;
$$ LANGUAGE plpgsql;

-- Function: Calculate correlation between two agents
CREATE OR REPLACE FUNCTION calculate_correlation(
    agent_a UUID,
    agent_b UUID,
    period_days INTEGER DEFAULT 30
)
RETURNS DECIMAL(5,4) AS $$
DECLARE
    correlation DECIMAL(5,4);
    data_count INTEGER;
BEGIN
    -- Simplified correlation calculation using revenue trends
    -- In production, this would use actual time-series data
    WITH agent_a_metrics AS (
        SELECT 
            DATE_TRUNC('day', recorded_at) as date,
            AVG(revenue_30d) as avg_revenue
        FROM agent_performance_metrics
        WHERE agent_id = agent_a
        AND recorded_at >= NOW() - (period_days || ' days')::INTERVAL
        GROUP BY DATE_TRUNC('day', recorded_at)
    ),
    agent_b_metrics AS (
        SELECT 
            DATE_TRUNC('day', recorded_at) as date,
            AVG(revenue_30d) as avg_revenue
        FROM agent_performance_metrics
        WHERE agent_id = agent_b
        AND recorded_at >= NOW() - (period_days || ' days')::INTERVAL
        GROUP BY DATE_TRUNC('day', recorded_at)
    )
    SELECT 
        CORR(a.avg_revenue, b.avg_revenue)::DECIMAL(5,4),
        COUNT(*)
    INTO correlation, data_count
    FROM agent_a_metrics a
    INNER JOIN agent_b_metrics b ON a.date = b.date;
    
    -- If not enough data, return 0 (uncorrelated)
    IF data_count < 5 THEN
        RETURN 0;
    END IF;
    
    RETURN COALESCE(correlation, 0);
END;
$$ LANGUAGE plpgsql;

-- Function: Check if rebalancing is needed
CREATE OR REPLACE FUNCTION check_rebalancing_needed()
RETURNS TABLE (
    needs_rebalancing BOOLEAN,
    reason TEXT,
    max_drift DECIMAL(5,2),
    agents_out_of_balance INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        EXISTS(SELECT 1 FROM portfolio_allocations WHERE rebalancing_needed = true) as needs_rebalancing,
        'Allocation drift exceeds threshold' as reason,
        MAX(allocation_drift) as max_drift,
        COUNT(*)::INTEGER as agents_out_of_balance
    FROM portfolio_allocations
    WHERE rebalancing_needed = true;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- SEED DATA: Risk Profiles
-- ================================================================

INSERT INTO risk_profiles (profile_name, risk_tolerance, max_single_allocation, min_diversification_count, target_sharpe_ratio, target_volatility, rebalancing_threshold)
VALUES 
    ('Conservative Growth', 'conservative', 15.00, 8, 1.50, 10.00, 3.00),
    ('Balanced Portfolio', 'moderate', 20.00, 6, 1.80, 15.00, 5.00),
    ('Aggressive Growth', 'aggressive', 30.00, 4, 2.20, 25.00, 7.00),
    ('Maximum Returns', 'very_aggressive', 40.00, 3, 2.50, 35.00, 10.00)
ON CONFLICT (profile_name) DO NOTHING;

-- ================================================================
-- SEED DATA: Rebalancing Triggers
-- ================================================================

INSERT INTO rebalancing_triggers (trigger_name, trigger_type, is_active, threshold_value, comparison_operator, max_drift_percent, auto_execute, notification_only, priority)
VALUES 
    ('High Allocation Drift', 'drift', true, 5.00, '>', 5.00, false, true, 1),
    ('Excessive Volatility', 'volatility', true, 30.00, '>', NULL, false, true, 2),
    ('Low Sharpe Ratio', 'sharpe_ratio', true, 1.00, '<', NULL, false, true, 3),
    ('High Correlation Risk', 'correlation', true, 0.80, '>', NULL, false, true, 4),
    ('Monthly Rebalance', 'time_based', true, NULL, NULL, NULL, false, true, 5),
    ('Poor Performance Trigger', 'performance', true, -10.00, '<', NULL, false, true, 2)
ON CONFLICT DO NOTHING;

-- ================================================================
-- SEED DATA: Sample Portfolio Allocations
-- ================================================================

-- First, ensure we have some portfolio agents (using existing ones)
DO $$
DECLARE
    agent_rec RECORD;
    profile_id UUID;
    total_agents INTEGER;
    agent_index INTEGER := 0;
    target_pct DECIMAL(5,2);
BEGIN
    -- Get the balanced profile
    SELECT id INTO profile_id FROM risk_profiles WHERE profile_name = 'Balanced Portfolio';
    
    -- Count active agents
    SELECT COUNT(*) INTO total_agents FROM portfolio_agents WHERE status = 'live' LIMIT 10;
    
    IF total_agents > 0 THEN
        -- Create allocations for existing agents
        FOR agent_rec IN 
            SELECT id FROM portfolio_agents WHERE status = 'live' ORDER BY created_at LIMIT 10
        LOOP
            agent_index := agent_index + 1;
            
            -- Calculate target allocation (sum should be ~100%)
            target_pct := CASE 
                WHEN agent_index <= 3 THEN 15.00  -- Top 3 get 15% each
                WHEN agent_index <= 6 THEN 12.00  -- Next 3 get 12% each
                ELSE 8.00  -- Remaining get 8% each
            END;
            
            INSERT INTO portfolio_allocations (
                agent_id, 
                risk_profile_id, 
                target_allocation, 
                current_allocation,
                target_amount,
                current_amount
            )
            VALUES (
                agent_rec.id,
                profile_id,
                target_pct,
                target_pct + (RANDOM() * 4 - 2), -- Add some drift
                target_pct * 10000, -- Assuming $1M portfolio
                (target_pct + (RANDOM() * 4 - 2)) * 10000
            )
            ON CONFLICT DO NOTHING;
        END LOOP;
    END IF;
END $$;

-- ================================================================
-- SEED DATA: Sample Correlation Matrix
-- ================================================================

DO $$
DECLARE
    agent_a_rec RECORD;
    agent_b_rec RECORD;
BEGIN
    -- Calculate correlations between first 5 agents
    FOR agent_a_rec IN 
        SELECT id FROM portfolio_agents WHERE status = 'live' ORDER BY created_at LIMIT 5
    LOOP
        FOR agent_b_rec IN 
            SELECT id FROM portfolio_agents WHERE status = 'live' AND id > agent_a_rec.id ORDER BY created_at LIMIT 5
        LOOP
            INSERT INTO correlation_matrix (
                agent_a_id,
                agent_b_id,
                correlation_coefficient,
                covariance,
                data_points,
                calculation_period_days,
                confidence_level
            )
            VALUES (
                agent_a_rec.id,
                agent_b_rec.id,
                (RANDOM() * 2 - 1)::DECIMAL(5,4), -- Random correlation between -1 and 1
                (RANDOM() * 100 - 50)::DECIMAL(12,6),
                30,
                30,
                95.00
            )
            ON CONFLICT (agent_a_id, agent_b_id) DO NOTHING;
        END LOOP;
    END LOOP;
END $$;

-- ================================================================
-- SEED DATA: Sample Rebalancing History
-- ================================================================

INSERT INTO rebalancing_history (
    rebalance_id,
    triggered_by,
    pre_total_value,
    pre_sharpe_ratio,
    pre_volatility,
    pre_expected_return,
    pre_diversification_score,
    post_total_value,
    post_sharpe_ratio,
    post_volatility,
    post_expected_return,
    post_diversification_score,
    agents_adjusted,
    total_transactions,
    execution_cost,
    execution_time_seconds,
    status
)
VALUES 
    ('RB-' || TO_CHAR(NOW() - INTERVAL '7 days', 'YYYYMMDD') || '-001', 'auto_drift', 980000, 1.65, 22.5, 18.2, 75.0, 1000000, 1.82, 18.3, 19.5, 82.0, 8, 12, 150.00, 2.35, 'completed'),
    ('RB-' || TO_CHAR(NOW() - INTERVAL '14 days', 'YYYYMMDD') || '-001', 'scheduled', 945000, 1.58, 24.1, 17.5, 72.0, 980000, 1.65, 22.5, 18.2, 75.0, 6, 10, 120.00, 1.98, 'completed'),
    ('RB-' || TO_CHAR(NOW() - INTERVAL '21 days', 'YYYYMMDD') || '-001', 'auto_volatility', 920000, 1.52, 26.8, 16.8, 68.0, 945000, 1.58, 24.1, 17.5, 72.0, 7, 14, 180.00, 2.67, 'completed')
ON CONFLICT (rebalance_id) DO NOTHING;

COMMENT ON TABLE risk_profiles IS 'Define different risk tolerance levels for portfolio management';
COMMENT ON TABLE portfolio_allocations IS 'Track target vs actual allocations for each agent';
COMMENT ON TABLE correlation_matrix IS 'Store correlation coefficients between agent pairs';
COMMENT ON TABLE rebalancing_triggers IS 'Automation rules for triggering portfolio rebalancing';
COMMENT ON TABLE rebalancing_history IS 'Historical record of all rebalancing actions';
COMMENT ON TABLE rebalancing_transactions IS 'Detailed transaction log for each rebalancing event';
COMMENT ON TABLE efficient_frontier_cache IS 'Cache for efficient frontier calculations';
