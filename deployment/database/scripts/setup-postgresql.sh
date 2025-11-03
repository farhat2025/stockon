#!/bin/bash

# PostgreSQL Database Setup Script for Multi-Agent System
# Supports PostgreSQL (Supabase) and standalone PostgreSQL instances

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
DB_PORT="${DB_PORT:-5432}"
DB_PASSWORD="${DB_PASSWORD:-stockon_secure_pass}"
SUPABASE_PROJECT="${SUPABASE_PROJECT:-}"

echo -e "${BLUE}=== PostgreSQL Database Setup for Multi-Agent System ===${NC}"

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"
command -v psql >/dev/null 2>&1 || { echo -e "${RED}ERROR: PostgreSQL client not found${NC}"; exit 1; }

# Function to run SQL commands
run_sql() {
    local sql_file=$1
    echo -e "${BLUE}Running SQL file: $sql_file${NC}"
    
    if [ ! -f "$sql_file" ]; then
        echo -e "${RED}ERROR: SQL file not found: $sql_file${NC}"
        exit 1
    fi
    
    if [ -n "$SUPABASE_PROJECT" ]; then
        # Using Supabase CLI
        if ! supabase db push --db-url "postgresql://postgres:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}"; then
            echo -e "${RED}ERROR: Failed to run migration via Supabase CLI${NC}"
            exit 1
        fi
    else
        # Using standard psql
        PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "$sql_file"
    fi
}

# Create database and user
echo -e "${YELLOW}Setting up database and user...${NC}"

cat > /tmp/setup_db.sql << EOF
-- Create database and user
CREATE DATABASE $DB_NAME;

-- Create user if not exists
DO \$\$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '$DB_USER') THEN
        CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';
    END IF;
END
\$\$;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
ALTER USER $DB_USER CREATEDB;

-- Connect to database and grant schema privileges
\c $DB_NAME
GRANT ALL ON SCHEMA public TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO $DB_USER;
EOF

PGPASSWORD=postgres psql -h $DB_HOST -p $DB_PORT -U postgres -f /tmp/setup_db.sql

# Create base migrations from existing schemas
echo -e "${YELLOW}Creating base schema...${NC}"

cat > /tmp/001_create_extensions.sql << EOF
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- Enable realtime for Supabase
DO \$\$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'supabase_realtime') THEN
        ALTER EXTENSION supabase_realtime SET SCHEMA public;
    END IF;
END
\$\$;
EOF

run_sql "/tmp/001_create_extensions.sql"

# Run all migration files in order
echo -e "${YELLOW}Running migrations...${NC}"

# Function to execute all SQL files in migrations directory
MIGRATIONS_DIR="$SCRIPT_DIR/../migrations"
if [ -d "$MIGRATIONS_DIR" ]; then
    for migration in "$MIGRATIONS_DIR"/*.sql; do
        if [ -f "$migration" ]; then
            run_sql "$migration"
        fi
    done
fi

# Create indexes for performance
echo -e "${YELLOW}Creating performance indexes...${NC}"

cat > /tmp/999_create_indexes.sql << EOF
-- Agent Tables Indexes
CREATE INDEX IF NOT EXISTS idx_smart_contract_deployer_agent_id ON smart_contract_deployer(agent_id);
CREATE INDEX IF NOT EXISTS idx_smart_contract_deployer_network ON smart_contract_deployer(blockchain_network);
CREATE INDEX IF NOT EXISTS idx_smart_contract_deployer_status ON smart_contract_deployer(deployment_status);

CREATE INDEX IF NOT EXISTS idx_market_maker_orders_agent_id ON market_maker_orders(agent_id);
CREATE INDEX IF NOT EXISTS idx_market_maker_orders_token ON market_maker_orders(token_symbol);
CREATE INDEX IF NOT EXISTS idx_market_maker_orders_status ON market_maker_orders(status);

CREATE INDEX IF NOT EXISTS idx_kyc_verifications_agent_id ON kyc_verifications(agent_id);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_status ON kyc_verifications(status);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_created ON kyc_verifications(created_at);

CREATE INDEX IF NOT EXISTS idx_analytics_insights_agent_id ON analytics_insights(agent_id);
CREATE INDEX IF NOT EXISTS idx_analytics_insights_insight_type ON analytics_insights(insight_type);
CREATE INDEX IF NOT EXISTS idx_analytics_insights_created ON analytics_insights(created_at);

CREATE INDEX IF NOT EXISTS idx_legal_compliance_agent_id ON legal_compliance(agent_id);
CREATE INDEX IF NOT EXISTS idx_legal_compliance_case_type ON legal_compliance(case_type);
CREATE INDEX IF NOT EXISTS idx_legal_compliance_status ON legal_compliance(status);

CREATE INDEX IF NOT EXISTS idx_token_economics_agent_id ON token_economics(agent_id);
CREATE INDEX IF NOT EXISTS idx_token_economics_token_symbol ON token_economics(token_symbol);
CREATE INDEX IF NOT EXISTS idx_token_economics_metric_type ON token_economics(metric_type);

CREATE INDEX IF NOT EXISTS idx_community_manager_agent_id ON community_manager(agent_id);
CREATE INDEX IF NOT EXISTS idx_community_manager_platform ON community_manager(platform);
CREATE INDEX IF NOT EXISTS idx_community_manager_status ON community_manager(status);

CREATE INDEX IF NOT EXISTS idx_project_onboarding_agent_id ON project_onboarding(agent_id);
CREATE INDEX IF NOT EXISTS idx_project_onboarding_status ON project_onboarding(onboarding_status);
CREATE INDEX IF NOT EXISTS idx_project_onboarding_stage ON project_onboarding(current_stage);

CREATE INDEX IF NOT EXISTS idx_oracle_data_feeds_agent_id ON oracle_data_feeds(agent_id);
CREATE INDEX IF NOT EXISTS idx_oracle_data_feeds_feed_type ON oracle_data_feeds(feed_type);
CREATE INDEX IF NOT EXISTS idx_oracle_data_feeds_source ON oracle_data_feeds(data_source);
CREATE INDEX IF NOT EXISTS idx_oracle_data_feeds_timestamp ON oracle_data_feeds(timestamp);

CREATE INDEX IF NOT EXISTS idx_marketing_growth_agent_id ON marketing_growth(agent_id);
CREATE INDEX IF NOT EXISTS idx_marketing_growth_campaign ON marketing_growth(campaign_id);
CREATE INDEX IF NOT EXISTS idx_marketing_growth_platform ON marketing_growth(platform);
CREATE INDEX IF NOT EXISTS idx_marketing_growth_created ON marketing_growth(created_at);

CREATE INDEX IF NOT EXISTS idx_marketing_assets_agent_id ON marketing_assets(agent_id);
CREATE INDEX IF NOT EXISTS idx_marketing_assets_type ON marketing_assets(asset_type);
CREATE INDEX IF NOT EXISTS idx_marketing_assets_status ON marketing_assets(status);

CREATE INDEX IF NOT EXISTS idx_marketing_asset_analytics_agent_id ON marketing_asset_analytics(agent_id);
CREATE INDEX IF NOT EXISTS idx_marketing_asset_analytics_asset_id ON marketing_asset_analytics(asset_id);
CREATE INDEX IF NOT EXISTS idx_marketing_asset_analytics_metric ON marketing_asset_analytics(metric_type);

CREATE INDEX IF NOT EXISTS idx_ai_assistant_logs_agent_id ON ai_assistant_logs(agent_id);
CREATE INDEX IF NOT EXISTS idx_ai_assistant_logs_session ON ai_assistant_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_assistant_logs_user ON ai_assistant_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_assistant_logs_created ON ai_assistant_logs(created_at);

CREATE INDEX IF NOT EXISTS idx_security_monitoring_agent_id ON security_monitoring(agent_id);
CREATE INDEX IF NOT EXISTS idx_security_monitoring_event_type ON security_monitoring(event_type);
CREATE INDEX IF NOT EXISTS idx_security_monitoring_severity ON security_monitoring(severity);
CREATE INDEX IF NOT EXISTS idx_security_monitoring_created ON security_monitoring(created_at);

CREATE INDEX IF NOT EXISTS idx_education_platform_agent_id ON education_platform(agent_id);
CREATE INDEX IF NOT EXISTS idx_education_platform_user_id ON education_platform(user_id);
CREATE INDEX IF NOT EXISTS idx_education_platform_course ON education_platform(course_id);
CREATE INDEX IF NOT EXISTS idx_education_platform_progress ON education_platform(progress_status);

-- Additional indexes for common queries
CREATE INDEX IF NOT EXISTS idx_agent_logs_timestamp ON ai_assistant_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_severity ON security_monitoring(severity, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_data_timestamp ON market_intelligence_data(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON real_time_notifications(user_id, is_read, created_at DESC);
EOF

run_sql "/tmp/999_create_indexes.sql"

# Setup RLS policies
echo -e "${YELLOW}Setting up Row Level Security...${NC}"

if [ -f "$SCRIPT_DIR/../security/rls-policies.sql" ]; then
    run_sql "$SCRIPT_DIR/../security/rls-policies.sql"
fi

# Setup performance monitoring
echo -e "${YELLOW}Setting up performance monitoring...${NC}"

cat > /tmp/998_monitoring_setup.sql << EOF
-- Enable performance monitoring
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS \$\$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
\$\$ LANGUAGE plpgsql;

-- Create triggers for updated_at columns
DO \$\$
DECLARE
    table_name text;
    query text;
BEGIN
    FOR table_name IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE '%agent%' OR tablename IN ('real_time_notifications', 'investment_recommendations', 'investment_portfolio_analytics')
    LOOP
        query := format('CREATE TRIGGER update_%s_updated_at BEFORE UPDATE ON %s FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', table_name, table_name);
        EXECUTE query;
    END LOOP;
END
\$\$;

-- Create stats view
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
EOF

run_sql "/tmp/998_monitoring_setup.sql"

# Clean up temporary files
rm -f /tmp/setup_db.sql /tmp/001_create_extensions.sql /tmp/999_create_indexes.sql /tmp/998_monitoring_setup.sql

echo -e "${GREEN}✅ PostgreSQL setup completed successfully!${NC}"
echo -e "${BLUE}Database: $DB_NAME${NC}"
echo -e "${BLUE}User: $DB_USER${NC}"
echo -e "${BLUE}Host: $DB_HOST:$DB_PORT${NC}"

# Show connection info
echo -e "${YELLOW}Connection string:${NC}"
echo -e "${GREEN}postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME${NC}"

echo -e "\n${BLUE}Next steps:${NC}"
echo -e "1. Update your application config with the connection string"
echo -e "2. Run seeding scripts: ./scripts/seed-database.sh"
echo -e "3. Setup monitoring: ./monitoring/setup-monitoring.sh"
echo -e "4. Configure backup: ./backup/setup-backup.sh"