#!/bin/bash

# MongoDB Database Setup Script for Multi-Agent System
# Supports MongoDB 5.0+ with replica sets for production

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
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-27017}"
ADMIN_USER="${ADMIN_USER:-admin}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-stockon_admin_pass}"
APP_USER="${APP_USER:-stockon_user}"
APP_PASSWORD="${APP_PASSWORD:-stockon_app_pass}"

echo -e "${BLUE}=== MongoDB Database Setup for Multi-Agent System ===${NC}"

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"
command -v mongosh >/dev/null 2>&1 || command -v mongo >/dev/null 2>&1 || { echo -e "${RED}ERROR: MongoDB client not found${NC}"; exit 1; }

# Function to run MongoDB commands
run_mongo() {
    local db_name=$1
    local command=$2
    
    if command -v mongosh >/dev/null 2>&1; then
        # Using mongosh (MongoDB Shell)
        if [ -n "$ADMIN_USER" ] && [ -n "$ADMIN_PASSWORD" ]; then
            mongosh --host $DB_HOST --port $DB_PORT -u $ADMIN_USER -p $ADMIN_PASSWORD --authenticationDatabase admin --eval "$command" $db_name
        else
            mongosh --host $DB_HOST --port $DB_PORT --eval "$command" $db_name
        fi
    else
        # Using legacy mongo shell
        if [ -n "$ADMIN_USER" ] && [ -n "$ADMIN_PASSWORD" ]; then
            mongo --host $DB_HOST --port $DB_PORT -u $ADMIN_USER -p $ADMIN_PASSWORD --authenticationDatabase admin --eval "$command" $db_name
        else
            mongo --host $DB_HOST --port $DB_PORT --eval "$command" $db_name
        fi
    fi
}

# Setup authentication and users
echo -e "${YELLOW}Setting up authentication...${NC}"

cat > /tmp/setup_users.js << EOF
// Create admin user if it doesn't exist
use admin;

try {
    db.createUser({
        user: "$ADMIN_USER",
        pwd: "$ADMIN_PASSWORD",
        roles: [
            { role: "userAdminAnyDatabase", db: "admin" },
            { role: "readWriteAnyDatabase", db: "admin" },
            { role: "dbAdminAnyDatabase", db: "admin" }
        ]
    });
    print("Admin user created successfully");
} catch(e) {
    if (e.code === 51003) {
        print("Admin user already exists");
    } else {
        throw e;
    }
}

// Switch to application database and create user
use $DB_NAME;

try {
    db.createUser({
        user: "$APP_USER",
        pwd: "$APP_PASSWORD",
        roles: [
            { role: "readWrite", db: "$DB_NAME" },
            { role: "dbAdmin", db: "$DB_NAME" }
        ]
    });
    print("Application user created successfully");
} catch(e) {
    if (e.code === 51003) {
        print("Application user already exists");
    } else {
        throw e;
    }
}
EOF

if [ -n "$ADMIN_USER" ] && [ -n "$ADMIN_PASSWORD" ]; then
    run_mongo "admin" "$(cat /tmp/setup_users.js)"
else
    echo -e "${YELLOW}WARNING: No admin credentials provided. Skipping user creation.${NC}"
fi

# Create collections and indexes
echo -e "${YELLOW}Creating collections and indexes...${NC}"

cat > /tmp/setup_collections.js << EOF
use $DB_NAME;

// Create all collections with proper indexes

// Smart Contract Deployer Collections
db.createCollection("smart_contract_deployer");
db.smart_contract_deployer.createIndex({ "agent_id": 1 });
db.smart_contract_deployer.createIndex({ "blockchain_network": 1 });
db.smart_contract_deployer.createIndex({ "deployment_status": 1 });
db.smart_contract_deployer.createIndex({ "created_at": -1 });
db.smart_contract_deployer.createIndex({ "contract_address": 1 });

// Market Maker Orders Collection
db.createCollection("market_maker_orders");
db.market_maker_orders.createIndex({ "agent_id": 1 });
db.market_maker_orders.createIndex({ "token_symbol": 1 });
db.market_maker_orders.createIndex({ "status": 1 });
db.market_maker_orders.createIndex({ "created_at": -1 });
db.market_maker_orders.createIndex({ "order_type": 1, "status": 1 });

// KYC/AML Verification Collection
db.createCollection("kyc_verifications");
db.kyc_verifications.createIndex({ "agent_id": 1 });
db.kyc_verifications.createIndex({ "user_id": 1 });
db.kyc_verifications.createIndex({ "status": 1 });
db.kyc_verifications.createIndex({ "verification_type": 1 });
db.kyc_verifications.createIndex({ "created_at": -1 });

// Analytics Insights Collection
db.createCollection("analytics_insights");
db.analytics_insights.createIndex({ "agent_id": 1 });
db.analytics_insights.createIndex({ "insight_type": 1 });
db.analytics_insights.createIndex({ "confidence_score": -1 });
db.analytics_insights.createIndex({ "created_at": -1 });
db.analytics_insights.createIndex({ "data_source": 1 });

// Legal Compliance Collection
db.createCollection("legal_compliance");
db.legal_compliance.createIndex({ "agent_id": 1 });
db.legal_compliance.createIndex({ "case_type": 1 });
db.legal_compliance.createIndex({ "status": 1 });
db.legal_compliance.createIndex({ "risk_level": 1 });
db.legal_compliance.createIndex({ "created_at": -1 });

// Token Economics Collection
db.createCollection("token_economics");
db.token_economics.createIndex({ "agent_id": 1 });
db.token_economics.createIndex({ "token_symbol": 1 });
db.token_economics.createIndex({ "metric_type": 1 });
db.token_economics.createIndex({ "measurement_period": 1 });
db.token_economics.createIndex({ "created_at": -1 });

// Community Manager Collection
db.createCollection("community_manager");
db.community_manager.createIndex({ "agent_id": 1 });
db.community_manager.createIndex({ "platform": 1 });
db.community_manager.createIndex({ "status": 1 });
db.community_manager.createIndex({ "scheduled_time": 1 });
db.community_manager.createIndex({ "created_at": -1 });

// Project Onboarding Collection
db.createCollection("project_onboarding");
db.project_onboarding.createIndex({ "agent_id": 1 });
db.project_onboarding.createIndex({ "project_id": 1 }, { unique: true });
db.project_onboarding.createIndex({ "onboarding_status": 1 });
db.project_onboarding.createIndex({ "current_stage": 1 });
db.project_onboarding.createIndex({ "created_at": -1 });

// Oracle Data Feeds Collection
db.createCollection("oracle_data_feeds");
db.oracle_data_feeds.createIndex({ "agent_id": 1 });
db.oracle_data_feeds.createIndex({ "feed_type": 1 });
db.oracle_data_feeds.createIndex({ "data_source": 1 });
db.oracle_data_feeds.createIndex({ "timestamp": -1 });
db.oracle_data_feeds.createIndex({ "expiry_timestamp": 1 });

// Marketing Growth Collection
db.createCollection("marketing_growth");
db.marketing_growth.createIndex({ "agent_id": 1 });
db.marketing_growth.createIndex({ "campaign_id": 1 });
db.marketing_growth.createIndex({ "platform": 1 });
db.marketing_growth.createIndex({ "campaign_type": 1 });
db.marketing_growth.createIndex({ "status": 1 });
db.marketing_growth.createIndex({ "performance_score": -1 });
db.marketing_growth.createIndex({ "start_date": 1, "end_date": 1 });
db.marketing_growth.createIndex({ "created_at": -1 });

// Marketing Assets Collection
db.createCollection("marketing_assets");
db.marketing_assets.createIndex({ "agent_id": 1 });
db.marketing_assets.createIndex({ "asset_type": 1 });
db.marketing_assets.createIndex({ "status": 1 });
db.marketing_assets.createIndex({ "campaign_id": 1 });
db.marketing_assets.createIndex({ "created_at": -1 });

// Marketing Asset Analytics Collection
db.createCollection("marketing_asset_analytics");
db.marketing_asset_analytics.createIndex({ "agent_id": 1 });
db.marketing_asset_analytics.createIndex({ "asset_id": 1 });
db.marketing_asset_analytics.createIndex({ "metric_type": 1 });
db.marketing_asset_analytics.createIndex({ "measurement_date": -1 });
db.marketing_asset_analytics.createIndex({ "metric_value": -1 });

// AI Assistant Logs Collection
db.createCollection("ai_assistant_logs");
db.ai_assistant_logs.createIndex({ "agent_id": 1 });
db.ai_assistant_logs.createIndex({ "session_id": 1 });
db.ai_assistant_logs.createIndex({ "user_id": 1 });
db.ai_assistant_logs.createIndex({ "intent_detected": 1 });
db.ai_assistant_logs.createIndex({ "confidence_score": -1 });
db.ai_assistant_logs.createIndex({ "created_at": -1 });

// Security Monitoring Collection
db.createCollection("security_monitoring");
db.security_monitoring.createIndex({ "agent_id": 1 });
db.security_monitoring.createIndex({ "event_type": 1 });
db.security_monitoring.createIndex({ "severity": 1, "created_at": -1 });
db.security_monitoring.createIndex({ "source_ip": 1 });
db.security_monitoring.createIndex({ "affected_user_id": 1 });
db.security_monitoring.createIndex({ "resolved": 1, "created_at": -1 });
db.security_monitoring.createIndex({ "created_at": -1 });

// Education Platform Collection
db.education_platform.createIndex({ "agent_id": 1 });
db.education_platform.createIndex({ "user_id": 1 });
db.education_platform.createIndex({ "course_id": 1 });
db.education_platform.createIndex({ "progress_status": 1 });
db.education_platform.createIndex({ "progress_percentage": -1 });
db.education_platform.createIndex({ "last_activity": -1 });

// Additional System Collections
db.real_time_notifications.createIndex({ "user_id": 1 });
db.real_time_notifications.createIndex({ "agent_id": 1 });
db.real_time_notifications.createIndex({ "is_read": 1, "created_at": -1 });
db.real_time_notifications.createIndex({ "priority": 1, "created_at": -1 });
db.real_time_notifications.createIndex({ "expires_at": 1 });

db.investment_advisor_profiles.createIndex({ "user_id": 1 }, { unique: true });
db.investment_advisor_profiles.createIndex({ "risk_tolerance": 1 });
db.investment_advisor_profiles.createIndex({ "investment_horizon": 1 });

db.investment_recommendations.createIndex({ "user_id": 1 });
db.investment_recommendations.createIndex({ "recommendation_type": 1 });
db.investment_recommendations.createIndex({ "priority_score": -1, "created_at": -1 });
db.investment_recommendations.createIndex({ "confidence_score": -1 });
db.investment_recommendations.createIndex({ "is_acted_upon": 1 });
db.investment_recommendations.createIndex({ "expires_at": 1 });

print("Collections and indexes created successfully");
EOF

run_mongo "$DB_NAME" "$(cat /tmp/setup_collections.js)"

# Create views and aggregation pipelines
echo -e "${YELLOW}Creating views and aggregation pipelines...${NC}"

cat > /tmp/setup_views.js << EOF
use $DB_NAME;

// Create performance monitoring view
db.createView("agent_performance_stats", "smart_contract_deployer", [
    {
        \$lookup: {
            from: "market_maker_orders",
            localField: "agent_id",
            foreignField: "agent_id",
            as: "market_orders"
        }
    },
    {
        \$group: {
            _id: null,
            total_contracts: { \$sum: 1 },
            pending_contracts: {
                \$sum: { \$cond: [ { \$eq: ["\$deployment_status", "PENDING"] }, 1, 0 ] }
            },
            successful_contracts: {
                \$sum: { \$cond: [ { \$eq: ["\$deployment_status", "SUCCESS"] }, 1, 0 ] }
            },
            total_orders: { \$sum: { \$size: "\$market_orders" } }
        }
    }
]);

// Security events aggregation
db.createView("security_events_summary", "security_monitoring", [
    {
        \$group: {
            _id: {
                event_type: "\$event_type",
                severity: "\$severity"
            },
            event_count: { \$sum: 1 },
            latest_event: { \$max: "\$created_at" },
            unresolved_count: {
                \$sum: { \$cond: [ { \$eq: ["\$resolved", false] }, 1, 0 ] }
            }
        }
    }
]);

// Marketing performance aggregation
db.createView("marketing_performance", "marketing_growth", [
    {
        \$group: {
            _id: {
                platform: "\$platform",
                campaign_type: "\$campaign_type"
            },
            avg_performance: { \$avg: "\$performance_score" },
            campaign_count: { \$sum: 1 },
            active_campaigns: {
                \$sum: { \$cond: [ { \$eq: ["\$status", "ACTIVE"] }, 1, 0 ] }
            }
        }
    }
]);

print("Views created successfully");
EOF

run_mongo "$DB_NAME" "$(cat /tmp/setup_views.js)"

# Setup Change Streams for real-time features
echo -e "${YELLOW}Setting up change streams...${NC}"

cat > /tmp/setup_change_streams.js << EOF
use $DB_NAME;

// Create change stream helper functions
db.system.js.save({
    _id: "setupChangeStreams",
    value: function() {
        // This function would be called by applications to enable change streams
        // For change streams to work, the database must be part of a replica set
        print("Change streams can be enabled for the following collections:");
        print("- real_time_notifications");
        print("- investment_recommendations");
        print("- security_monitoring");
        print("- smart_contract_deployer");
        print("- market_maker_orders");
        print("- marketing_growth");
    }
});

// Create real-time data processing pipeline
db.system.js.save({
    _id: "createRealtimePipeline",
    value: function(collectionName) {
        return [
            {
                \$match: {
                    operationType: { \$in: ["insert", "update", "replace"] }
                }
            },
            {
                \$lookup: {
                    from: "real_time_notifications",
                    localField: "fullDocument.user_id",
                    foreignField: "user_id",
                    as: "notifications"
                }
            }
        ];
    }
});

print("Change stream helpers created");
EOF

run_mongo "$DB_NAME" "$(cat /tmp/setup_change_streams.js)"

# Enable replica set (required for change streams and production)
echo -e "${YELLOW}Checking replica set status...${NC}"

cat > /tmp/check_replica.js << EOF
use admin;

const status = rs.status();
if (status.ok === 1) {
    print("Replica set is running");
    printjson(status.members);
} else {
    print("Replica set is not configured. This is required for production use.");
    print("To initialize a replica set, run:");
    print("rs.initiate()");
}
EOF

run_mongo "admin" "$(cat /tmp/check_replica.js)"

# Create initial validation rules
echo -e "${YELLOW}Creating validation rules...${NC}"

cat > /tmp/setup_validation.js << EOF
use $DB_NAME;

// Validation rules for critical collections

db.runCommand({
    collMod: "smart_contract_deployer",
    validator: {
        \$jsonSchema: {
            bsonType: "object",
            required: ["agent_id", "contract_name", "blockchain_network"],
            properties: {
                agent_id: { bsonType: "int", minimum: 1 },
                contract_name: { bsonType: "string", minLength: 1 },
                blockchain_network: { 
                    bsonType: "string", 
                    enum: ["ethereum", "polygon", "bsc", "avalanche", "fantom"]
                },
                deployment_status: {
                    enum: ["PENDING", "DEPLOYING", "SUCCESS", "FAILED"]
                }
            }
        }
    },
    validationLevel: "moderate"
});

db.runCommand({
    collMod: "market_maker_orders",
    validator: {
        \$jsonSchema: {
            bsonType: "object",
            required: ["agent_id", "order_type", "token_symbol", "price", "quantity"],
            properties: {
                agent_id: { bsonType: "int", minimum: 1 },
                order_type: { enum: ["BUY", "SELL"] },
                token_symbol: { bsonType: "string", minLength: 2, maxLength: 10 },
                price: { bsonType: "double", minimum: 0 },
                quantity: { bsonType: "double", minimum: 0 },
                status: { enum: ["active", "completed", "cancelled", "partial"] }
            }
        }
    },
    validationLevel: "moderate"
});

print("Validation rules applied");
EOF

run_mongo "$DB_NAME" "$(cat /tmp/setup_validation.js)"

# Clean up temporary files
rm -f /tmp/setup_users.js /tmp/setup_collections.js /tmp/setup_views.js /tmp/setup_change_streams.js /tmp/check_replica.js /tmp/setup_validation.js

echo -e "${GREEN}✅ MongoDB setup completed successfully!${NC}"
echo -e "${BLUE}Database: $DB_NAME${NC}"
echo -e "${BLUE}Host: $DB_HOST:$DB_PORT${NC}"

# Show connection info
echo -e "${YELLOW}Connection string:${NC}"
echo -e "${GREEN}mongodb://$APP_USER:$APP_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME${NC}"

echo -e "\n${BLUE}Database Information:${NC}"
run_mongo "$DB_NAME" "db.stats()"

echo -e "\n${BLUE}Next steps:${NC}"
echo -e "1. Update your application config with the connection string"
echo -e "2. Run seeding scripts: ./scripts/seed-database.sh"
echo -e "3. Setup monitoring: ./monitoring/setup-monitoring.sh"
echo -e "4. Configure backup: ./backup/setup-backup.sh"
echo -e "5. Initialize replica set if not already done: rs.initiate()"