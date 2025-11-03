#!/bin/bash

# MySQL Database Setup Script for Multi-Agent System
# Supports MySQL 8.0+ with InnoDB engine

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DB_NAME="stockon_agents"
DB_USER="stockon_user"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-3306}"
DB_PASSWORD="${DB_PASSWORD:-stockon_secure_pass}"

echo -e "${BLUE}=== MySQL Database Setup for Multi-Agent System ===${NC}"

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"
command -v mysql >/dev/null 2>&1 || { echo -e "${RED}ERROR: MySQL client not found${NC}"; exit 1; }

# Function to run SQL commands
run_sql() {
    local sql_file=$1
    echo -e "${BLUE}Running SQL file: $sql_file${NC}"
    
    if [ ! -f "$sql_file" ]; then
        echo -e "${RED}ERROR: SQL file not found: $sql_file${NC}"
        exit 1
    fi
    
    mysql -h $DB_HOST -P $DB_PORT -u root -p"$DB_PASSWORD" < "$sql_file"
}

# Create database and user
echo -e "${YELLOW}Setting up database and user...${NC}"

cat > /tmp/setup_db.sql << EOF
-- Create database with optimal settings
CREATE DATABASE IF NOT EXISTS $DB_NAME 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Create user if not exists
CREATE USER IF NOT EXISTS '$DB_USER'@'%' IDENTIFIED BY '$DB_PASSWORD';

-- Grant privileges
GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'%';
GRANT SELECT ON performance_schema.* TO '$DB_USER'@'%';
FLUSH PRIVILEGES;

-- Use the database
USE $DB_NAME;
EOF

mysql -h $DB_HOST -P $DB_PORT -u root -p"$DB_PASSWORD" < /tmp/setup_db.sql

# Create base schema
echo -e "${YELLOW}Creating base schema...${NC}"

cat > /tmp/001_create_tables.sql << EOF
USE $DB_NAME;

-- Create all agent tables

-- Agent 2 & 12: Smart Contract Deployer
CREATE TABLE IF NOT EXISTS smart_contract_deployer (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 12,
    contract_name VARCHAR(255) NOT NULL,
    contract_address VARCHAR(255),
    blockchain_network VARCHAR(50) NOT NULL,
    deployment_status ENUM('PENDING', 'DEPLOYING', 'SUCCESS', 'FAILED') DEFAULT 'PENDING',
    gas_used INT,
    contract_abi JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_network (blockchain_network),
    INDEX idx_status (deployment_status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 5: Market Maker Orders
CREATE TABLE IF NOT EXISTS market_maker_orders (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT NOT NULL,
    order_type ENUM('BUY', 'SELL') NOT NULL,
    token_symbol VARCHAR(10) NOT NULL,
    price DECIMAL(20,8) NOT NULL,
    quantity DECIMAL(20,8) NOT NULL,
    status ENUM('active', 'completed', 'cancelled', 'partial') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_token (token_symbol),
    INDEX idx_status (status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 6: KYC/AML Verification
CREATE TABLE IF NOT EXISTS kyc_verifications (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 6,
    user_id VARCHAR(255) NOT NULL,
    verification_type ENUM('IDENTITY', 'ADDRESS', 'FINANCIAL') NOT NULL,
    status ENUM('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'EXPIRED') DEFAULT 'PENDING',
    submitted_data JSON,
    verification_result JSON,
    reviewer_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_type (verification_type),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 7: Analytics Insights
CREATE TABLE IF NOT EXISTS analytics_insights (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 7,
    insight_type ENUM('PERFORMANCE', 'TREND', 'ANOMALY', 'PREDICTION', 'RECOMMENDATION') NOT NULL,
    insight_data JSON NOT NULL,
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    data_source VARCHAR(255),
    insights_timeline VARCHAR(100),
    action_required BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_type (insight_type),
    INDEX idx_confidence (confidence_score DESC),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 8: Legal Compliance
CREATE TABLE IF NOT EXISTS legal_compliance (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 8,
    case_type ENUM('COMPLIANCE_CHECK', 'REGULATORY_REVIEW', 'AUDIT', 'INVESTIGATION') NOT NULL,
    case_title VARCHAR(500) NOT NULL,
    status ENUM('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'ESCALATED', 'CLOSED') DEFAULT 'OPEN',
    compliance_framework VARCHAR(100),
    case_data JSON,
    resolution_data JSON,
    risk_level ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_case_type (case_type),
    INDEX idx_status (status),
    INDEX idx_risk (risk_level),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 9: Token Economics
CREATE TABLE IF NOT EXISTS token_economics (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 9,
    token_symbol VARCHAR(20) NOT NULL,
    metric_type ENUM('SUPPLY', 'DEMAND', 'PRICE', 'VOLUME', 'HOLDERS', 'TRANSACTIONS') NOT NULL,
    metric_value DECIMAL(20,8),
    metric_data JSON,
    measurement_period ENUM('REAL_TIME', 'HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY') DEFAULT 'REAL_TIME',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_token (token_symbol),
    INDEX idx_metric (metric_type),
    INDEX idx_period (measurement_period),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 11: Community Manager
CREATE TABLE IF NOT EXISTS community_manager (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 11,
    platform ENUM('TELEGRAM', 'DISCORD', 'TWITTER', 'REDDIT', 'FORUM') NOT NULL,
    content_type ENUM('POST', 'COMMENT', 'ANNOUNCEMENT', 'EVENT') NOT NULL,
    content_data JSON,
    engagement_metrics JSON,
    status ENUM('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED') DEFAULT 'DRAFT',
    scheduled_time TIMESTAMP NULL,
    published_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_platform (platform),
    INDEX idx_status (status),
    INDEX idx_scheduled (scheduled_time),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 10: Project Onboarding
CREATE TABLE IF NOT EXISTS project_onboarding (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 10,
    project_id VARCHAR(255) NOT NULL UNIQUE,
    project_name VARCHAR(255) NOT NULL,
    onboarding_status ENUM('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'PAUSED') DEFAULT 'NOT_STARTED',
    current_stage VARCHAR(100),
    progress_data JSON,
    requirements_data JSON,
    completion_percentage DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_project (project_id),
    INDEX idx_status (onboarding_status),
    INDEX idx_stage (current_stage),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 17: Oracle Data Feeds
CREATE TABLE IF NOT EXISTS oracle_data_feeds (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 17,
    feed_type ENUM('PRICE', 'WEATHER', 'NEWS', 'ECONOMIC', 'CUSTOM') NOT NULL,
    data_source VARCHAR(255) NOT NULL,
    feed_data JSON NOT NULL,
    data_quality_score DECIMAL(3,2) CHECK (data_quality_score >= 0 AND data_quality_score <= 1),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiry_timestamp TIMESTAMP NULL,
    INDEX idx_agent_id (agent_id),
    INDEX idx_type (feed_type),
    INDEX idx_source (data_source),
    INDEX idx_timestamp (timestamp),
    INDEX idx_expiry (expiry_timestamp)
) ENGINE=InnoDB;

-- Agent 15: Marketing Growth
CREATE TABLE IF NOT EXISTS marketing_growth (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 15,
    campaign_id VARCHAR(255),
    campaign_name VARCHAR(255),
    platform ENUM('FACEBOOK', 'GOOGLE', 'TWITTER', 'LINKEDIN', 'TIKTOK', 'INSTAGRAM', 'YOUTUBE') NOT NULL,
    campaign_type ENUM('AWARENESS', 'LEADS', 'SALES', 'RETENTION', 'VIRAL') NOT NULL,
    metrics_data JSON,
    target_audience JSON,
    budget_data JSON,
    performance_score DECIMAL(5,2) DEFAULT 0,
    status ENUM('PLANNING', 'ACTIVE', 'PAUSED', 'COMPLETED', 'ARCHIVED') DEFAULT 'PLANNING',
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_campaign (campaign_id),
    INDEX idx_platform (platform),
    INDEX idx_type (campaign_type),
    INDEX idx_status (status),
    INDEX idx_performance (performance_score DESC),
    INDEX idx_dates (start_date, end_date),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Marketing Assets
CREATE TABLE IF NOT EXISTS marketing_assets (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 15,
    asset_type ENUM('IMAGE', 'VIDEO', 'DOCUMENT', 'TEMPLATE', 'AD_CREATIVE') NOT NULL,
    asset_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500),
    file_metadata JSON,
    usage_metrics JSON,
    status ENUM('DRAFT', 'APPROVED', 'ACTIVE', 'ARCHIVED', 'DELETED') DEFAULT 'DRAFT',
    campaign_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_type (asset_type),
    INDEX idx_status (status),
    INDEX idx_campaign (campaign_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Marketing Asset Analytics
CREATE TABLE IF NOT EXISTS marketing_asset_analytics (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 15,
    asset_id CHAR(36) NOT NULL,
    metric_type ENUM('VIEWS', 'CLICKS', 'CONVERSIONS', 'ENGAGEMENT', 'REACH', 'IMPRESSIONS') NOT NULL,
    metric_value DECIMAL(15,4),
    metric_data JSON,
    measurement_date DATE DEFAULT (CURRENT_DATE),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_asset (asset_id),
    INDEX idx_metric (metric_type),
    INDEX idx_date (measurement_date),
    INDEX idx_value (metric_value DESC),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 20: AI Assistant Logs
CREATE TABLE IF NOT EXISTS ai_assistant_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 20,
    session_id VARCHAR(255),
    user_id VARCHAR(255),
    request_data JSON,
    response_data JSON,
    intent_detected VARCHAR(255),
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    response_time_ms INT,
    tokens_used INT,
    model_version VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_session (session_id),
    INDEX idx_user (user_id),
    INDEX idx_intent (intent_detected),
    INDEX idx_confidence (confidence_score DESC),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 18: Security Monitoring
CREATE TABLE IF NOT EXISTS security_monitoring (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 18,
    event_type ENUM('LOGIN_ATTEMPT', 'SUSPICIOUS_ACTIVITY', 'BREACH_ATTEMPT', 'PERMISSION_CHANGE', 'DATA_ACCESS') NOT NULL,
    event_data JSON,
    severity ENUM('INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'INFO',
    source_ip VARCHAR(45),
    user_agent TEXT,
    affected_user_id VARCHAR(255),
    resolved BOOLEAN DEFAULT FALSE,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    INDEX idx_agent_id (agent_id),
    INDEX idx_event_type (event_type),
    INDEX idx_severity (severity, created_at DESC),
    INDEX idx_source_ip (source_ip),
    INDEX idx_user (affected_user_id),
    INDEX idx_resolved (resolved),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- Agent 19: Education Platform
CREATE TABLE IF NOT EXISTS education_platform (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    agent_id INT DEFAULT 19,
    user_id VARCHAR(255) NOT NULL,
    course_id VARCHAR(255) NOT NULL,
    course_name VARCHAR(255),
    progress_status ENUM('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CERTIFIED') DEFAULT 'NOT_STARTED',
    progress_percentage DECIMAL(5,2) DEFAULT 0,
    quiz_scores JSON,
    time_spent_minutes INT DEFAULT 0,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_agent_id (agent_id),
    INDEX idx_user (user_id),
    INDEX idx_course (course_id),
    INDEX idx_progress (progress_status),
    INDEX idx_percentage (progress_percentage DESC),
    INDEX idx_activity (last_activity)
) ENGINE=InnoDB;

-- Additional tables for system functionality
CREATE TABLE IF NOT EXISTS real_time_notifications (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(255),
    agent_id INT,
    notification_type ENUM('info', 'success', 'warning', 'error', 'investment_alert', 'agent_update', 'market_change') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON,
    is_read BOOLEAN DEFAULT FALSE,
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    read_at TIMESTAMP NULL,
    INDEX idx_user (user_id),
    INDEX idx_agent (agent_id),
    INDEX idx_read (is_read, created_at DESC),
    INDEX idx_priority (priority, created_at DESC),
    INDEX idx_expires (expires_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS investment_advisor_profiles (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(255) NOT NULL UNIQUE,
    risk_tolerance ENUM('conservative', 'moderate', 'aggressive', 'very_aggressive') DEFAULT 'moderate',
    investment_horizon ENUM('short_term', 'medium_term', 'long_term') DEFAULT 'medium_term',
    preferred_assets JSON,
    portfolio_size_category ENUM('small', 'medium', 'large', 'institutional') DEFAULT 'medium',
    investment_goals JSON,
    monthly_budget_min DECIMAL(15,2),
    monthly_budget_max DECIMAL(15,2),
    diversification_preference ENUM('conservative', 'balanced', 'aggressive') DEFAULT 'balanced',
    sector_preferences JSON,
    geographic_preference ENUM('domestic', 'global', 'emerging_markets') DEFAULT 'global',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_risk (risk_tolerance),
    INDEX idx_horizon (investment_horizon)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS investment_recommendations (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(255) NOT NULL,
    recommendation_type ENUM('asset_allocation', 'portfolio_rebalance', 'new_investment', 'risk_adjustment', 'opportunity') NOT NULL,
    recommendation_data JSON NOT NULL,
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    reasoning TEXT,
    priority_score INT CHECK (priority_score >= 0 AND priority_score <= 100) DEFAULT 50,
    is_acted_upon BOOLEAN DEFAULT FALSE,
    acted_upon_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_type (recommendation_type),
    INDEX idx_priority (priority_score DESC, created_at DESC),
    INDEX idx_confidence (confidence_score DESC),
    INDEX idx_acted (is_acted_upon),
    INDEX idx_expires (expires_at)
) ENGINE=InnoDB;
EOF

run_sql "/tmp/001_create_tables.sql"

# Run additional migration files if they exist
echo -e "${YELLOW}Running additional migrations...${NC}"

MIGRATIONS_DIR="$SCRIPT_DIR/../migrations/mysql"
if [ -d "$MIGRATIONS_DIR" ]; then
    for migration in "$MIGRATIONS_DIR"/*.sql; do
        if [ -f "$migration" ]; then
            run_sql "$migration"
        fi
    done
fi

# Create views for monitoring
echo -e "${YELLOW}Creating monitoring views...${NC}"

cat > /tmp/002_views.sql << EOF
USE $DB_NAME;

-- Performance monitoring view
CREATE OR REPLACE VIEW agent_performance_stats AS
SELECT 
    'smart_contract_deployer' as table_name,
    COUNT(*) as total_records,
    COUNT(*) FILTER (WHERE deployment_status = 'PENDING') as pending_records,
    COUNT(*) FILTER (WHERE deployment_status = 'SUCCESS') as success_records,
    MAX(updated_at) as last_activity
FROM smart_contract_deployer
UNION ALL
SELECT 
    'market_maker_orders' as table_name,
    COUNT(*) as total_records,
    COUNT(*) FILTER (WHERE status = 'active') as active_records,
    COUNT(*) FILTER (WHERE status = 'completed') as completed_records,
    MAX(updated_at) as last_activity
FROM market_maker_orders;

-- Security monitoring view
CREATE OR REPLACE VIEW security_events_summary AS
SELECT 
    event_type,
    severity,
    COUNT(*) as event_count,
    MAX(created_at) as latest_event,
    COUNT(*) FILTER (WHERE resolved = FALSE) as unresolved_count
FROM security_monitoring
GROUP BY event_type, severity;

-- Marketing performance view
CREATE OR REPLACE VIEW marketing_performance AS
SELECT 
    platform,
    campaign_type,
    AVG(performance_score) as avg_performance,
    COUNT(*) as campaign_count,
    SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) as active_campaigns
FROM marketing_growth
GROUP BY platform, campaign_type;
EOF

run_sql "/tmp/002_views.sql"

# Setup triggers and stored procedures
echo -e "${YELLOW}Setting up triggers and procedures...${NC}"

cat > /tmp/003_triggers.sql << EOF
USE $DB_NAME;

DELIMITER //

-- Trigger to validate contract addresses
CREATE TRIGGER validate_contract_address
BEFORE INSERT ON smart_contract_deployer
FOR EACH ROW
BEGIN
    IF NEW.contract_address IS NOT NULL THEN
        SET NEW.contract_address = TRIM(NEW.contract_address);
    END IF;
END//

-- Trigger to calculate analytics trend
CREATE TRIGGER update_market_metrics
AFTER UPDATE ON token_economics
FOR EACH ROW
BEGIN
    -- This would typically trigger a data processing job
    -- For now, just log the update
    INSERT INTO ai_assistant_logs (
        agent_id, session_id, user_id, 
        request_data, response_data, 
        intent_detected, confidence_score, response_time_ms
    ) VALUES (
        9, 'system', 'database',
        JSON_OBJECT('action', 'update', 'table', 'token_economics', 'id', NEW.id),
        JSON_OBJECT('status', 'success'),
        'system_update', 1.0, 1
    );
END//

DELIMITER ;
EOF

run_sql "/tmp/003_triggers.sql"

# Clean up temporary files
rm -f /tmp/setup_db.sql /tmp/001_create_tables.sql /tmp/002_views.sql /tmp/003_triggers.sql

echo -e "${GREEN}✅ MySQL setup completed successfully!${NC}"
echo -e "${BLUE}Database: $DB_NAME${NC}"
echo -e "${BLUE}User: $DB_USER${NC}"
echo -e "${BLUE}Host: $DB_HOST:$DB_PORT${NC}"

# Show connection info
echo -e "${YELLOW}Connection string:${NC}"
echo -e "${GREEN}mysql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME${NC}"

echo -e "\n${BLUE}Next steps:${NC}"
echo -e "1. Update your application config with the connection string"
echo -e "2. Run seeding scripts: ./scripts/seed-database.sh"
echo -e "3. Setup monitoring: ./monitoring/setup-monitoring.sh"
echo -e "4. Configure backup: ./backup/setup-backup.sh"