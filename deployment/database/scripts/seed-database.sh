#!/bin/bash

# Database Seeding Script for Multi-Agent System
# Populates database with realistic development data

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DB_TYPE="${DB_TYPE:-postgresql}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-stockon_agents}"
DB_USER="${DB_USER:-stockon_user}"
DB_PASSWORD="${DB_PASSWORD:-stockon_secure_pass}"
SEED_LEVEL="${SEED_LEVEL:-basic}" # basic, full, stress-test

echo -e "${BLUE}=== Database Seeding for Multi-Agent System ===${NC}"

# Create seeding directory
SEED_DIR="$SCRIPT_DIR/../seeding"
mkdir -p "$SEED_DIR"/{sql,data,scripts}

# Function to run SQL files
run_sql() {
    local sql_file=$1
    echo -e "${BLUE}Running SQL file: $sql_file${NC}"
    
    case $DB_TYPE in
        "postgresql"|"postgres")
            if [ -n "$DB_PASSWORD" ]; then
                PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "$sql_file"
            else
                psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "$sql_file"
            fi
            ;;
        "mysql")
            if [ -n "$DB_PASSWORD" ]; then
                mysql -h $DB_HOST -P $DB_PORT -u $DB_USER -p$DB_PASSWORD $DB_NAME < "$sql_file"
            else
                mysql -h $DB_HOST -P $DB_PORT -u $DB_USER $DB_NAME < "$sql_file"
            fi
            ;;
        "mongodb")
            mongosh --host $DB_HOST --port $DB_PORT -u $DB_USER -p $DB_PASSWORD --authenticationDatabase admin "$DB_NAME" < "$sql_file"
            ;;
    esac
}

# Basic Users and Profiles
create_basic_users() {
    echo -e "${YELLOW}Creating basic users and profiles...${NC}"
    
    cat > "$SEED_DIR/sql/001_create_users.sql" << EOF
-- Insert test users for development
INSERT INTO auth.users (
    id, 
    instance_id, 
    email, 
    encrypted_password, 
    email_confirmed_at, 
    raw_app_meta_data, 
    raw_user_meta_data, 
    created_at, 
    updated_at
) VALUES 
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000000',
    'admin@stockon.com',
    crypt('admin123', gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"role":"admin","full_name":"Admin User"}',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000000',
    'john.doe@example.com',
    crypt('password123', gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"role":"user","full_name":"John Doe"}',
    NOW(),
    NOW()
),
(
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000000',
    'jane.smith@example.com',
    crypt('password123', gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"role":"user","full_name":"Jane Smith"}',
    NOW(),
    NOW()
);

-- Create user profiles
INSERT INTO investment_advisor_profiles (
    user_id,
    risk_tolerance,
    investment_horizon,
    preferred_assets,
    portfolio_size_category,
    investment_goals,
    monthly_budget_min,
    monthly_budget_max,
    diversification_preference,
    sector_preferences,
    geographic_preference
)
SELECT 
    u.id,
    CASE (random() * 4)::int 
        WHEN 0 THEN 'conservative'
        WHEN 1 THEN 'moderate'
        WHEN 2 THEN 'aggressive'
        WHEN 3 THEN 'very_aggressive'
    END,
    CASE (random() * 3)::int 
        WHEN 0 THEN 'short_term'
        WHEN 1 THEN 'medium_term'
        WHEN 2 THEN 'long_term'
    END,
    '["stocks", "bonds", "crypto", "real_estate"]'::jsonb,
    CASE (random() * 4)::int 
        WHEN 0 THEN 'small'
        WHEN 1 THEN 'medium'
        WHEN 2 THEN 'large'
        WHEN 3 THEN 'institutional'
    END,
    '["retirement", "growth", "income", "capital_preservation"]'::jsonb,
    ROUND((random() * 5000 + 1000)::numeric, 2),
    ROUND((random() * 10000 + 5000)::numeric, 2),
    CASE (random() * 3)::int 
        WHEN 0 THEN 'conservative'
        WHEN 1 THEN 'balanced'
        WHEN 2 THEN 'aggressive'
    END,
    '["technology", "healthcare", "finance", "energy"]'::jsonb,
    CASE (random() * 3)::int 
        WHEN 0 THEN 'domestic'
        WHEN 1 THEN 'global'
        WHEN 2 THEN 'emerging_markets'
    END
FROM auth.users u
WHERE u.email != 'admin@stockon.com';

-- Create notification preferences
INSERT INTO user_notification_preferences (
    user_id,
    email_notifications,
    push_notifications,
    investment_alerts,
    market_updates,
    agent_updates,
    weekly_summary,
    priority_threshold,
    notification_frequency
)
SELECT 
    u.id,
    (random() > 0.2),  -- 80% enable email
    (random() > 0.3),  -- 70% enable push
    (random() > 0.1),  -- 90% enable investment alerts
    (random() > 0.4),  -- 60% enable market updates
    (random() > 0.1),  -- 90% enable agent updates
    (random() > 0.2),  -- 80% enable weekly summary
    CASE (random() * 4)::int 
        WHEN 0 THEN 'low'
        WHEN 1 THEN 'normal'
        WHEN 2 THEN 'high'
        WHEN 3 THEN 'urgent'
    END,
    CASE (random() * 4)::int 
        WHEN 0 THEN 'immediate'
        WHEN 1 THEN 'hourly'
        WHEN 2 THEN 'daily'
        WHEN 3 THEN 'weekly'
    END
FROM auth.users u;

EOF

    run_sql "$SEED_DIR/sql/001_create_users.sql"
}

# Agent Data Seeding
seed_agent_data() {
    echo -e "${YELLOW}Seeding agent-specific data...${NC}"
    
    # Agent 12: Smart Contract Deployer
    cat > "$SEED_DIR/sql/010_smart_contract_deployer.sql" << EOF
INSERT INTO smart_contract_deployer (
    agent_id,
    contract_name,
    contract_address,
    blockchain_network,
    deployment_status,
    gas_used,
    contract_abi,
    compiler_version,
    network_id,
    deployment_cost,
    created_at
) VALUES 
-- Successful deployments
(gen_random_uuid(), 12, 'ERC20 Token', '0x1234567890123456789012345678901234567890', 'ethereum', 'SUCCESS', 145000, '{"name":"ERC20"}', '0.8.18', 1, 2.5, NOW() - INTERVAL '2 days'),
(gen_random_uuid(), 12, 'NFT Marketplace', '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd', 'polygon', 'SUCCESS', 890000, '{"name":"NFTMarketplace"}', '0.8.18', 137, 15.2, NOW() - INTERVAL '1 day'),
(gen_random_uuid(), 12, 'DeFi Staking', '0x9876543210987654321098765432109876543210', 'bsc', 'SUCCESS', 567000, '{"name":"Staking"}', '0.8.18', 56, 8.7, NOW() - INTERVAL '3 hours'),
-- Pending deployments
(gen_random_uuid(), 12, 'DAO Governance', NULL, 'ethereum', 'PENDING', NULL, '{"name":"DAO"}', '0.8.18', 1, NULL, NOW() - INTERVAL '1 hour'),
(gen_random_uuid(), 12, 'Cross-chain Bridge', NULL, 'avalanche', 'DEPLOYING', NULL, '{"name":"Bridge"}', '0.8.18', 43114, NULL, NOW() - INTERVAL '30 minutes'),
-- Failed deployments
(gen_random_uuid(), 12, 'Flash Loan Protocol', '0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef', 'fantom', 'FAILED', 234000, '{"name":"FlashLoan"}', '0.8.18', 250, 3.1, NOW() - INTERVAL '5 days'),
(gen_random_uuid(), 12, 'Yield Farm', NULL, 'arbitrum', 'FAILED', NULL, '{"name":"YieldFarm"}', '0.8.18', 42161, NULL, NOW() - INTERVAL '12 hours');
EOF

    # Agent 5: Market Maker Orders
    cat > "$SEED_DIR/sql/011_market_maker_orders.sql" << EOF
INSERT INTO market_maker_orders (
    agent_id,
    order_type,
    token_symbol,
    price,
    quantity,
    filled_quantity,
    order_status,
    exchange,
    order_book,
    slippage_tolerance,
    time_in_force,
    created_at
) VALUES 
-- Buy orders
(gen_random_uuid(), 5, 'BUY', 'ETH', 2345.67, 10.5, 3.2, 'active', 'Uniswap V3', 'ETH/USDC', 0.005, 'GTC', NOW() - INTERVAL '10 minutes'),
(gen_random_uuid(), 5, 'BUY', 'BTC', 45678.90, 2.1, 0.8, 'active', 'SushiSwap', 'BTC/ETH', 0.010, 'GTC', NOW() - INTERVAL '5 minutes'),
(gen_random_uuid(), 5, 'BUY', 'LINK', 18.45, 500.0, 245.0, 'partial', 'Curve', 'LINK/ETH', 0.008, 'IOC', NOW() - INTERVAL '15 minutes'),
-- Sell orders
(gen_random_uuid(), 5, 'SELL', 'MATIC', 0.89, 1000.0, 1000.0, 'completed', 'QuickSwap', 'MATIC/USDC', 0.005, 'GTC', NOW() - INTERVAL '2 hours'),
(gen_random_uuid(), 5, 'SELL', 'AAVE', 145.23, 25.0, 0.0, 'active', 'Balancer', 'AAVE/ETH', 0.012, 'GTC', NOW() - INTERVAL '1 minute'),
(gen_random_uuid(), 5, 'SELL', 'UNI', 12.67, 350.0, 125.0, 'partial', 'Uniswap V2', 'UNI/ETH', 0.007, 'IOC', NOW() - INTERVAL '20 minutes'),
-- Cancelled orders
(gen_random_uuid(), 5, 'BUY', 'SUSHI', 1.34, 800.0, 0.0, 'cancelled', 'SushiSwap', 'SUSHI/ETH', 0.015, 'GTC', NOW() - INTERVAL '45 minutes'),
(gen_random_uuid(), 5, 'SELL', 'CRV', 0.67, 2000.0, 0.0, 'cancelled', 'Curve', 'CRV/ETH', 0.020, 'GTC', NOW() - INTERVAL '25 minutes');
EOF

    # Agent 7: Analytics Insights
    cat > "$SEED_DIR/sql/012_analytics_insights.sql" << EOF
INSERT INTO analytics_insights (
    agent_id,
    insight_type,
    insight_data,
    confidence_score,
    data_source,
    insights_timeline,
    related_entity_type,
    action_required,
    tags,
    created_at
) VALUES 
(gen_random_uuid(), 7, 'PERFORMANCE', '{"metric": "portfolio_performance", "value": 15.2, "change": 2.3}', 0.85, 'portfolio_tracker', 'daily', 'portfolio', true, '["performance", "positive"]', NOW() - INTERVAL '2 hours'),
(gen_random_uuid(), 7, 'TREND', '{"trend": "defi_growth", "growth_rate": 34.5, "category": "DeFi"}', 0.92, 'market_analyzer', 'weekly', 'market', false, '["trend", "defi", "growth"]', NOW() - INTERVAL '6 hours'),
(gen_random_uuid(), 7, 'ANOMALY', '{"anomaly": "unusual_volume", "symbol": "DOGE", "volume_increase": 450}', 0.78, 'volume_monitor', 'real-time', 'token', true, '["anomaly", "volume", "warning"]', NOW() - INTERVAL '1 hour'),
(gen_random_uuid(), 7, 'PREDICTION', '{"prediction": "price_increase", "symbol": "ETH", "confidence": 0.73, "timeframe": "24h"}', 0.73, 'prediction_engine', 'hourly', 'token', false, '["prediction", "eth", "price"]', NOW() - INTERVAL '30 minutes'),
(gen_random_uuid(), 7, 'RECOMMENDATION', '{"recommendation": "rebalance_portfolio", "reason": "overexposure_to_crypto", "impact": "high"}', 0.89, 'portfolio_analyzer', 'daily', 'portfolio', true, '["recommendation", "rebalance", "risk"]', NOW() - INTERVAL '4 hours');
EOF

    # Agent 18: Security Monitoring
    cat > "$SEED_DIR/sql/013_security_monitoring.sql" << EOF
INSERT INTO security_monitoring (
    agent_id,
    event_type,
    event_data,
    severity,
    source_ip,
    user_agent,
    affected_user_id,
    risk_score,
    resolved,
    resolution_notes,
    created_at
) VALUES 
(gen_random_uuid(), 18, 'LOGIN_ATTEMPT', '{"action": "login", "method": "password"}', 'INFO', '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', (SELECT id FROM auth.users LIMIT 1), 0.1, true, 'Successful login', NOW() - INTERVAL '2 hours'),
(gen_random_uuid(), 18, 'SUSPICIOUS_ACTIVITY', '{"activity": "multiple_failed_logins", "attempts": 5}', 'MEDIUM', '203.45.67.89', 'Unknown Browser', (SELECT id FROM auth.users LIMIT 1), 0.7, false, NULL, NOW() - INTERVAL '1 hour'),
(gen_random_uuid(), 18, 'PERMISSION_CHANGE', '{"change": "admin_privilege_granted", "granted_to": "user@example.com"}', 'HIGH', '10.0.0.50', 'Internal Admin Panel', (SELECT id FROM auth.users LIMIT 1), 0.8, true, 'Permission change reviewed and approved', NOW() - INTERVAL '3 hours'),
(gen_random_uuid(), 18, 'DATA_ACCESS', '{"action": "bulk_export", "records_count": 15000, "table": "user_profiles"}', 'LOW', '172.16.1.200', 'Data Export Tool', (SELECT id FROM auth.users LIMIT 1), 0.3, true, 'Authorized bulk export operation', NOW() - INTERVAL '6 hours'),
(gen_random_uuid(), 18, 'BREACH_ATTEMPT', '{"attempt": "sql_injection", "payload": "1 OR 1=1", "blocked": true}', 'CRITICAL', '45.123.45.67', 'curl/7.68.0', NULL, 0.95, true, 'Automated blocking system activated', NOW() - INTERVAL '30 minutes'),
(gen_random_uuid(), 18, 'LOGIN_ATTEMPT', '{"action": "login", "method": "oauth", "provider": "google"}', 'INFO', '203.45.67.90', 'Mozilla/5.0 (Macintosh; Intel)', (SELECT id FROM auth.users LIMIT 1), 0.0, true, 'OAuth login successful', NOW() - INTERVAL '45 minutes');
EOF

    # Agent 20: AI Assistant Logs
    cat > "$SEED_DIR/sql/014_ai_assistant_logs.sql" << EOF
INSERT INTO ai_assistant_logs (
    agent_id,
    session_id,
    user_id,
    request_data,
    response_data,
    intent_detected,
    confidence_score,
    response_time_ms,
    tokens_used,
    model_version,
    language_detected,
    sentiment_score,
    feedback_rating,
    created_at
) VALUES 
(gen_random_uuid(), 20, gen_random_uuid(), (SELECT id FROM auth.users LIMIT 1), '{"query": "What is my current portfolio value?", "type": "portfolio_inquiry"}', '{"response": "Your portfolio value is $125,430.50", "confidence": "high"}', 'portfolio_inquiry', 0.94, 1250, 45, 'gpt-4', 'en', 0.8, 5, NOW() - INTERVAL '1 hour'),
(gen_random_uuid(), 20, gen_random_uuid(), (SELECT id FROM auth.users OFFSET 1 LIMIT 1), '{"query": "Explain DeFi staking", "type": "educational"}', '{"response": "DeFi staking allows you to earn rewards by locking your tokens...", "explanation_level": "beginner"}', 'educational_request', 0.91, 2100, 89, 'gpt-4', 'en', 0.6, 4, NOW() - INTERVAL '45 minutes'),
(gen_random_uuid(), 20, gen_random_uuid(), (SELECT id FROM auth.users LIMIT 1), '{"query": "I lost my wallet password", "type": "support"}', '{"response": "I cannot help with password recovery. Please contact support directly.", "escalated": true}', 'support_request', 0.87, 890, 32, 'gpt-4', 'en', -0.2, NULL, NOW() - INTERVAL '2 hours'),
(gen_random_uuid(), 20, gen_random_uuid(), (SELECT id FROM auth.users OFFSET 1 LIMIT 1), '{"query": "Show me trending crypto tokens", "type": "market_data"}', '{"response": "Here are the top trending tokens: 1. PEPE (+15.2%), 2. BOB (+8.7%), 3. SIDUS (+6.4%)", "data_freshness": "real-time"}', 'market_data_request', 0.95, 1670, 67, 'gpt-4', 'en', 0.7, 5, NOW() - INTERVAL '30 minutes'),
(gen_random_uuid(), 20, gen_random_uuid(), (SELECT id FROM auth.users LIMIT 1), '{"query": "How do I invest in ETFs?", "type": "investment_advice"}', '{"response": "ETFs can be purchased through most brokerages. Consider your risk tolerance and investment goals...", "advice_category": "investment_basics"}', 'investment_advice', 0.92, 2340, 102, 'gpt-4', 'en', 0.9, 5, NOW() - INTERVAL '3 hours'),
(gen_random_uuid(), 20, gen_random_uuid(), (SELECT id FROM auth.users OFFSET 1 LIMIT 1), '{"query": "What are gas fees?", "type": "technical_question"}', '{"response": "Gas fees are transaction costs on blockchain networks like Ethereum, paid to miners for processing transactions.", "difficulty": "beginner"}', 'technical_question', 0.88, 1450, 58, 'gpt-4', 'en', 0.5, 4, NOW() - INTERVAL '1.5 hours');
EOF

    # Agent 16: Investment Advisor
    cat > "$SEED_DIR/sql/015_investment_recommendations.sql" << EOF
INSERT INTO investment_recommendations (
    user_id,
    recommendation_type,
    recommendation_data,
    confidence_score,
    reasoning,
    priority_score,
    expires_at,
    created_at
) VALUES 
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 'asset_allocation', '{"current_allocation": {"stocks": 70, "bonds": 20, "crypto": 10}, "recommended_allocation": {"stocks": 65, "bonds": 25, "crypto": 10}}', 0.87, 'Your current portfolio has higher equity exposure than recommended for your risk profile. Rebalancing to increase bond allocation will reduce volatility.', 75, NOW() + INTERVAL '7 days', NOW() - INTERVAL '2 hours'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 'portfolio_rebalance', '{"action": "sell", "symbol": "TSLA", "quantity": 10, "reason": "concentration_risk", "target_allocation": 5}', 0.92, 'Tesla (TSLA) represents 15% of your portfolio, exceeding the recommended 5% maximum for individual stocks. Consider selling to reduce concentration risk.', 85, NOW() + INTERVAL '3 days', NOW() - INTERVAL '1 hour'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' OFFSET 1 LIMIT 1), 'new_investment', '{"symbol": "VTI", "investment_type": "ETF", "amount": 1000, "reason": "diversification"}', 0.79, 'Vanguard Total Stock Market ETF (VTI) would provide broad market exposure and improve diversification. The low expense ratio (0.03%) makes it cost-effective.', 60, NOW() + INTERVAL '14 days', NOW() - INTERVAL '4 hours'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' OFFSET 1 LIMIT 1), 'risk_adjustment', '{"current_risk": "aggressive", "recommended_risk": "moderate", "reason": "life_stage_change"}', 0.83, 'Your risk tolerance should be adjusted from aggressive to moderate given your approaching retirement age. This aligns with lifecycle investment strategies.', 80, NOW() + INTERVAL '30 days', NOW() - INTERVAL '6 hours'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 'opportunity', '{"symbol": "ETH", "action": "buy", "price_target": 2500, "current_price": 2300, "potential_gain": 8.7}', 0.76, 'Ethereum is showing strong technical indicators and upcoming network upgrades may drive price appreciation. Entry at current levels offers favorable risk-reward.', 70, NOW() + INTERVAL '5 days', NOW() - INTERVAL '30 minutes');
EOF

    # Real-time Notifications
    cat > "$SEED_DIR/sql/016_notifications.sql" << EOF
INSERT INTO real_time_notifications (
    user_id,
    agent_id,
    notification_type,
    title,
    message,
    data,
    priority,
    expires_at,
    created_at
) VALUES 
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 16, 'investment_alert', 'Portfolio Rebalancing Recommended', 'Your portfolio is overweight in tech stocks. Consider rebalancing to maintain target allocation.', '{"action": "rebalance", "portfolio_id": "portfolio_123"}', 'high', NOW() + INTERVAL '7 days', NOW() - INTERVAL '1 hour'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 12, 'agent_update', 'Smart Contract Deployed Successfully', 'Your ERC20 token contract has been deployed on Ethereum mainnet.', '{"contract_address": "0x1234...", "tx_hash": "0xabcd..."}', 'normal', NOW() + INTERVAL '1 day', NOW() - INTERVAL '30 minutes'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' OFFSET 1 LIMIT 1), 18, 'security_alert', 'New Login Detected', 'A new login was detected from an unrecognized device.', '{"device": "iPhone 14", "location": "San Francisco, CA"}', 'urgent', NOW() + INTERVAL '24 hours', NOW() - INTERVAL '2 hours'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' OFFSET 1 LIMIT 1), 7, 'info', 'Market Insight Available', 'Our AI has identified a potential trading opportunity based on recent market movements.', '{"opportunity": "defi_yield", "potential_return": "12%"}', 'normal', NOW() + INTERVAL '12 hours', NOW() - INTERVAL '15 minutes'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 20, 'agent_update', 'AI Assistant Response', 'Your question about DeFi yields has been answered with updated information.', '{"topic": "defi_yields", "response_quality": "high"}', 'low', NOW() + INTERVAL '6 hours', NOW() - INTERVAL '10 minutes');
EOF

    # Run all agent seed files
    run_sql "$SEED_DIR/sql/010_smart_contract_deployer.sql"
    run_sql "$SEED_DIR/sql/011_market_maker_orders.sql"
    run_sql "$SEED_DIR/sql/012_analytics_insights.sql"
    run_sql "$SEED_DIR/sql/013_security_monitoring.sql"
    run_sql "$SEED_DIR/sql/014_ai_assistant_logs.sql"
    run_sql "$SEED_DIR/sql/015_investment_recommendations.sql"
    run_sql "$SEED_DIR/sql/016_notifications.sql"
}

# Advanced Seeding Functions
seed_advanced_data() {
    echo -e "${YELLOW}Seeding advanced data...${NC}"
    
    # Create more complex investment portfolio data
    cat > "$SEED_DIR/sql/020_portfolio_analytics.sql" << EOF
-- Investment Portfolio Analytics
INSERT INTO investment_portfolio_analytics (
    user_id,
    total_portfolio_value,
    daily_change,
    daily_change_percentage,
    monthly_return,
    ytd_return,
    portfolio_risk_score,
    diversification_score,
    performance_metrics,
    last_rebalancing_date,
    created_at
) VALUES 
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 125430.50, 2340.75, 1.90, 8.5, 24.3, 0.65, 0.78, '{"sharpe_ratio": 1.45, "max_drawdown": -0.12, "win_rate": 0.68}', NOW() - INTERVAL '15 days', NOW() - INTERVAL '1 hour'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' OFFSET 1 LIMIT 1), 89650.25, -567.80, -0.63, 4.2, 18.7, 0.58, 0.82, '{"sharpe_ratio": 1.32, "max_drawdown": -0.08, "win_rate": 0.72}', NOW() - INTERVAL '8 days', NOW() - INTERVAL '45 minutes'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 256700.00, 1890.45, 0.74, 12.1, 31.5, 0.72, 0.69, '{"sharpe_ratio": 1.67, "max_drawdown": -0.15, "win_rate": 0.74}', NOW() - INTERVAL '22 days', NOW() - INTERVAL '30 minutes');
EOF

    # Market Intelligence Data
    cat > "$SEED_DIR/sql/021_market_intelligence.sql" << EOF
-- Market Intelligence Data
INSERT INTO market_intelligence_data (
    market_indicator,
    current_value,
    previous_value,
    change_percentage,
    data_source,
    category,
    region,
    timestamp
) VALUES 
('BTC_USD_Price', 45678.90, 45234.56, 0.98, 'CoinGecko', 'crypto', 'global', NOW() - INTERVAL '1 hour'),
('ETH_USD_Price', 2345.67, 2289.12, 2.47, 'CoinGecko', 'crypto', 'global', NOW() - INTERVAL '1 hour'),
('VIX_Index', 18.45, 19.23, -4.06, 'Yahoo Finance', 'equity', 'US', NOW() - INTERVAL '2 hours'),
('DXY_Dollar', 103.45, 104.12, -0.64, 'Federal Reserve', 'forex', 'US', NOW() - INTERVAL '3 hours'),
('Gold_Price', 1987.50, 1975.30, 0.62, 'London Bullion', 'commodity', 'global', NOW() - INTERVAL '1 hour'),
('S&P_500', 4567.89, 4556.23, 0.26, 'NYSE', 'equity', 'US', NOW() - INTERVAL '30 minutes'),
('Bitcoin_Dominance', 48.2, 47.8, 0.84, 'CoinMarketCap', 'crypto', 'global', NOW() - INTERVAL '45 minutes'),
('DeFi_TVL', 85.4, 82.1, 4.02, 'DefiLlama', 'defi', 'global', NOW() - INTERVAL '2 hours');
EOF

    # Investment Opportunities
    cat > "$SEED_DIR/sql/022_investment_opportunities.sql" << EOF
-- Investment Opportunities
INSERT INTO investment_opportunities (
    user_id,
    opportunity_type,
    symbol,
    company_name,
    sector,
    current_price,
    target_price,
    recommendation_score,
    reasoning,
    risk_assessment,
    expected_return,
    time_horizon,
    expiry_date,
    created_at
) VALUES 
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 'stock', 'AAPL', 'Apple Inc.', 'Technology', 175.43, 195.00, 85, 'Strong iPhone sales and services growth. Recent earnings beat expectations.', 'Low', 11.2, '6 months', NOW() + INTERVAL '30 days', NOW() - INTERVAL '2 hours'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 'crypto', 'ETH', 'Ethereum', 'Blockchain', 2345.67, 2800.00, 92, 'Upcoming network upgrades and increasing DeFi adoption driving demand.', 'Medium', 19.4, '3 months', NOW() + INTERVAL '21 days', NOW() - INTERVAL '1 hour'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' OFFSET 1 LIMIT 1), 'etf', 'VTI', 'Vanguard Total Stock Market ETF', 'Diversified', 225.67, 240.00, 78, 'Broad market exposure with low fees. Suitable for long-term investors.', 'Low', 6.4, '12 months', NOW() + INTERVAL '60 days', NOW() - INTERVAL '3 hours'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' OFFSET 1 LIMIT 1), 'bond', 'IEF', 'iShares 7-10 Year Treasury Bond ETF', 'Fixed Income', 95.43, 98.50, 72, 'Interest rate environment favors medium-term treasuries.', 'Very Low', 3.2, '6 months', NOW() + INTERVAL '45 days', NOW() - INTERVAL '4 hours'),
((SELECT id FROM auth.users WHERE email != 'admin@stockon.com' LIMIT 1), 'real_estate', 'VNQ', 'Vanguard Real Estate ETF', 'REITs', 88.90, 95.00, 68, 'Commercial real estate recovery and REIT outperformance expected.', 'Medium', 6.9, '9 months', NOW() + INTERVAL '90 days', NOW() - INTERVAL '5 hours');
EOF

    run_sql "$SEED_DIR/sql/020_portfolio_analytics.sql"
    run_sql "$SEED_DIR/sql/021_market_intelligence.sql"
    run_sql "$SEED_DIR/sql/022_investment_opportunities.sql"
}

# Stress Test Data
create_stress_test_data() {
    echo -e "${YELLOW}Creating stress test data...${NC}"
    
    cat > "$SEED_DIR/scripts/create_stress_data.py" << 'EOF'
#!/usr/bin/env python3
"""
Create large amounts of test data for stress testing
"""
import random
import uuid
from datetime import datetime, timedelta

def generate_test_data():
    """Generate extensive test data for database stress testing"""
    
    # Smart contract deployments (1000 records)
    smart_contracts = []
    networks = ['ethereum', 'polygon', 'bsc', 'avalanche', 'fantom', 'arbitrum']
    statuses = ['PENDING', 'DEPLOYING', 'SUCCESS', 'FAILED']
    
    for i in range(1000):
        smart_contracts.append({
            'id': str(uuid.uuid4()),
            'agent_id': 12,
            'contract_name': f'TestContract_{i}',
            'contract_address': f'0x{''.join([random.choice("0123456789abcdef") for _ in range(40)])}' if random.random() > 0.3 else None,
            'blockchain_network': random.choice(networks),
            'deployment_status': random.choice(statuses),
            'gas_used': random.randint(21000, 2000000) if random.random() > 0.2 else None,
            'created_at': datetime.now() - timedelta(days=random.randint(0, 30), hours=random.randint(0, 23))
        })
    
    # Market maker orders (5000 records)
    orders = []
    tokens = ['BTC', 'ETH', 'LINK', 'UNI', 'AAVE', 'SUSHI', 'CRV', 'MATIC', 'DOT', 'ADA']
    order_types = ['BUY', 'SELL']
    order_statuses = ['active', 'completed', 'cancelled', 'partial']
    
    for i in range(5000):
        orders.append({
            'id': str(uuid.uuid4()),
            'agent_id': 5,
            'order_type': random.choice(order_types),
            'token_symbol': random.choice(tokens),
            'price': round(random.uniform(0.01, 50000), 8),
            'quantity': round(random.uniform(0.001, 1000), 8),
            'order_status': random.choice(order_statuses),
            'created_at': datetime.now() - timedelta(days=random.randint(0, 7), hours=random.randint(0, 23))
        })
    
    # AI assistant logs (10000 records)
    intents = ['portfolio_inquiry', 'educational_request', 'market_data_request', 'investment_advice', 'support_request']
    languages = ['en', 'es', 'fr', 'de', 'zh']
    
    ai_logs = []
    for i in range(10000):
        ai_logs.append({
            'id': str(uuid.uuid4()),
            'agent_id': 20,
            'session_id': str(uuid.uuid4()),
            'request_data': f'{{"query": "Test query {i}", "type": "general"}}',
            'response_data': f'{{"response": "Test response {i}"}}',
            'intent_detected': random.choice(intents),
            'confidence_score': round(random.uniform(0.1, 1.0), 2),
            'response_time_ms': random.randint(100, 5000),
            'tokens_used': random.randint(10, 500),
            'language_detected': random.choice(languages),
            'sentiment_score': round(random.uniform(-1.0, 1.0), 2),
            'created_at': datetime.now() - timedelta(days=random.randint(0, 1), hours=random.randint(0, 23))
        })
    
    return {
        'smart_contracts': smart_contracts,
        'orders': orders,
        'ai_logs': ai_logs
    }

if __name__ == '__main__':
    data = generate_test_data()
    print(f"Generated {len(data['smart_contracts'])} smart contracts")
    print(f"Generated {len(data['orders'])} market orders")
    print(f"Generated {len(data['ai_logs'])} AI logs")
EOF

    chmod +x "$SEED_DIR/scripts/create_stress_data.py"
}

# MongoDB Seeding Scripts
create_mongodb_seeding() {
    echo -e "${YELLOW}Creating MongoDB seeding scripts...${NC}"
    
    cat > "$SEED_DIR/scripts/mongodb-seed.js" << 'EOF'
// MongoDB Seeding Script for Multi-Agent System

const { MongoClient } = require('mongodb');

async function seedMongoDB() {
    const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017');
    
    try {
        await client.connect();
        const db = client.db('stockon_agents');
        
        console.log('Seeding MongoDB collections...');
        
        // Seed smart_contract_deployer collection
        const smartContracts = [];
        for (let i = 0; i < 100; i++) {
            smartContracts.push({
                _id: new ObjectId(),
                agent_id: 12,
                contract_name: `SmartContract_${i}`,
                blockchain_network: ['ethereum', 'polygon', 'bsc'][Math.floor(Math.random() * 3)],
                deployment_status: ['PENDING', 'SUCCESS', 'FAILED'][Math.floor(Math.random() * 3)],
                created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
            });
        }
        
        await db.collection('smart_contract_deployer').insertMany(smartContracts);
        
        // Seed market_maker_orders collection
        const orders = [];
        for (let i = 0; i < 500; i++) {
            orders.push({
                _id: new ObjectId(),
                agent_id: 5,
                order_type: ['BUY', 'SELL'][Math.floor(Math.random() * 2)],
                token_symbol: ['BTC', 'ETH', 'LINK', 'UNI'][Math.floor(Math.random() * 4)],
                price: Math.random() * 10000,
                quantity: Math.random() * 100,
                status: ['active', 'completed', 'cancelled'][Math.floor(Math.random() * 3)],
                created_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
            });
        }
        
        await db.collection('market_maker_orders').insertMany(orders);
        
        console.log('MongoDB seeding completed successfully');
        
    } finally {
        await client.close();
    }
}

seedMongoDB().catch(console.error);
EOF

    chmod +x "$SEED_DIR/scripts/mongodb-seed.js"
}

# Data Validation
validate_seeded_data() {
    echo -e "${YELLOW}Validating seeded data...${NC}"
    
    cat > "$SEED_DIR/sql/999_validate_data.sql" << EOF
-- Validate seeded data integrity
DO \$\$
DECLARE
    user_count INTEGER;
    contract_count INTEGER;
    order_count INTEGER;
    insight_count INTEGER;
    security_count INTEGER;
    ai_log_count INTEGER;
    notification_count INTEGER;
BEGIN
    -- Count users
    SELECT COUNT(*) INTO user_count FROM auth.users;
    RAISE NOTICE 'Users created: %', user_count;
    
    -- Count smart contracts
    SELECT COUNT(*) INTO contract_count FROM smart_contract_deployer;
    RAISE NOTICE 'Smart contracts created: %', contract_count;
    
    -- Count market maker orders
    SELECT COUNT(*) INTO order_count FROM market_maker_orders;
    RAISE NOTICE 'Market maker orders created: %', order_count;
    
    -- Count analytics insights
    SELECT COUNT(*) INTO insight_count FROM analytics_insights;
    RAISE NOTICE 'Analytics insights created: %', insight_count;
    
    -- Count security events
    SELECT COUNT(*) INTO security_count FROM security_monitoring;
    RAISE NOTICE 'Security events created: %', security_count;
    
    -- Count AI logs
    SELECT COUNT(*) INTO ai_log_count FROM ai_assistant_logs;
    RAISE NOTICE 'AI assistant logs created: %', ai_log_count;
    
    -- Count notifications
    SELECT COUNT(*) INTO notification_count FROM real_time_notifications;
    RAISE NOTICE 'Notifications created: %', notification_count;
    
    -- Data integrity checks
    IF user_count = 0 THEN
        RAISE EXCEPTION 'No users created';
    END IF;
    
    IF contract_count = 0 THEN
        RAISE EXCEPTION 'No smart contracts created';
    END IF;
    
    IF order_count = 0 THEN
        RAISE EXCEPTION 'No market maker orders created';
    END IF;
    
    RAISE NOTICE 'All data validation checks passed';
END
\$\$;
EOF

    run_sql "$SEED_DIR/sql/999_validate_data.sql"
}

# Cleanup function
cleanup_seed_data() {
    echo -e "${YELLOW}Note: Use cleanup script to remove test data${NC}"
    
    cat > "$SEED_DIR/sql/cleanup_test_data.sql" << EOF
-- Clean up test data (use with caution)
-- This will remove all seeded data but keep schema

-- Remove test data in reverse order (respecting foreign keys)
DELETE FROM real_time_notifications;
DELETE FROM investment_opportunities;
DELETE FROM investment_recommendations;
DELETE FROM investment_portfolio_analytics;
DELETE FROM market_intelligence_data;
DELETE FROM ai_assistant_logs;
DELETE FROM security_monitoring;
DELETE FROM education_platform;
DELETE FROM marketing_asset_analytics;
DELETE FROM marketing_assets;
DELETE FROM marketing_growth;
DELETE FROM oracle_data_feeds;
DELETE FROM community_manager;
DELETE FROM project_onboarding;
DELETE FROM token_economics;
DELETE FROM legal_compliance;
DELETE FROM analytics_insights;
DELETE FROM kyc_verifications;
DELETE FROM market_maker_orders;
DELETE FROM smart_contract_deployer;
DELETE FROM user_notification_preferences;
DELETE FROM investment_advisor_profiles;

-- Remove test users (keep admin)
DELETE FROM auth.users WHERE email != 'admin@stockon.com';

-- Reset sequences if needed
SELECT setval('smart_contract_deployer_id_seq', 1, false);
SELECT setval('market_maker_orders_id_seq', 1, false);
-- Add more sequences as needed

RAISE NOTICE 'Test data cleanup completed';
EOF
}

# Main execution
main() {
    case $SEED_LEVEL in
        "basic")
            echo -e "${BLUE}Creating basic seed data...${NC}"
            create_basic_users
            seed_agent_data
            ;;
        "full")
            echo -e "${BLUE}Creating full seed data...${NC}"
            create_basic_users
            seed_agent_data
            seed_advanced_data
            ;;
        "stress-test")
            echo -e "${BLUE}Creating stress test data...${NC}"
            create_basic_users
            seed_agent_data
            seed_advanced_data
            create_stress_test_data
            create_mongodb_seeding
            ;;
    esac
    
    validate_seeded_data
    cleanup_seed_data
    
    echo -e "${GREEN}✅ Database seeding completed successfully!${NC}"
    
    echo -e "\n${BLUE}Seeded data summary:${NC}"
    echo -e "• Level: $SEED_LEVEL"
    echo -e "• Database: $DB_TYPE"
    echo -e "• Host: $DB_HOST:$DB_PORT"
    
    echo -e "\n${BLUE}Next steps:${NC}"
    echo -e "1. Run database health check: ./scripts/health-check.sh"
    echo -e "2. Start monitoring: ./scripts/setup-monitoring.sh"
    echo -e "3. Test application with seeded data"
    echo -e "4. Run performance tests with stress test data (if applicable)"
}

main "$@"