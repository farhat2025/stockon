#!/bin/bash

# Database Monitoring Setup Script
# Comprehensive monitoring for Multi-Agent Database System

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MONITORING_DIR="$SCRIPT_DIR/monitoring"
DB_TYPE="${DB_TYPE:-postgresql}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-stockon_agents}"
DB_USER="${DB_USER:-stockon_user}"
DB_PASSWORD="${DB_PASSWORD:-stockon_secure_pass}"
PROMETHEUS_PORT="${PROMETHEUS_PORT:-9090}"
GRAFANA_PORT="${GRAFANA_PORT:-3000}"
ALERT_WEBHOOK="${ALERT_WEBHOOK:-}"

echo -e "${BLUE}=== Database Monitoring Setup ===${NC}"

# Create monitoring directory structure
create_monitoring_structure() {
    echo -e "${YELLOW}Creating monitoring directory structure...${NC}"
    
    mkdir -p "$MONITORING_DIR"/{prometheus,grafana,exporters,alerts,logs,dashboards,config}
    
    # Create agent-specific monitoring directories
    for agent_id in {2..20}; do
        mkdir -p "$MONITORING_DIR/agent$agent_id"
    done
    
    echo -e "${GREEN}✅ Monitoring directory structure created${NC}"
}

# PostgreSQL Monitoring Setup
setup_postgresql_monitoring() {
    echo -e "${YELLOW}Setting up PostgreSQL monitoring...${NC}"
    
    # Prometheus configuration for PostgreSQL
    cat > "$MONITORING_DIR/config/prometheus.yml" << EOF
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "/etc/prometheus/rules/*.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093

scrape_configs:
  - job_name: 'postgresql'
    static_configs:
      - targets: ['$DB_HOST:$DB_PORT']
    metrics_path: /metrics
    scrape_interval: 15s
    
  - job_name: 'postgres-exporter'
    static_configs:
      - targets: ['postgres-exporter:9187']
    scrape_interval: 30s
    
  - job_name: 'database-performance'
    static_configs:
      - targets: ['database-performance:8080']
    scrape_interval: 60s
    
  - job_name: 'agent-metrics'
    static_configs:
      - targets: ['agent-metrics:8081']
    scrape_interval: 30s

# Global labels for multi-agent monitoring
scrape_configs:
  - job_name: 'agents'
    static_configs:
      - targets: ['agent2:8002', 'agent5:8005', 'agent7:8007', 'agent12:8012', 'agent18:8018']
    scrape_interval: 30s
    metrics_path: /metrics
    relabel_configs:
      - source_labels: [__address__]
        target_label: agent_service
EOF

    # PostgreSQL Exporter configuration
    cat > "$MONITORING_DIR/config/postgres-exporter.env" << EOF
DATA_SOURCE_NAME="postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME?sslmode=disable"
PG_EXPORTER_WEB_LISTEN_ADDRESS=":9187"
PG_EXPORTER_WEB_TELEMETRY_PATH="/metrics"
PG_EXPORTER_DISABLE_DEFAULT_METRICS=false
PG_EXPORTER_DISABLE_SETTINGS_METRICS=false
PG_EXPORTER_AUTO_DISCOVER_DATABASES=true
PG_EXPORTER_EXCLUDE_DATABASES="template0,template1,postgres"
EOF

    # Custom PostgreSQL monitoring metrics
    cat > "$MONITORING_DIR/exporters/postgresql-custom-metrics.sql" << EOF
-- Custom PostgreSQL Metrics for Multi-Agent System

-- Agent-specific table metrics
CREATE OR REPLACE FUNCTION get_agent_table_stats()
RETURNS TABLE (
    schemaname TEXT,
    tablename TEXT,
    n_tup_ins BIGINT,
    n_tup_upd BIGINT,
    n_tup_del BIGINT,
    n_live_tup BIGINT,
    n_dead_tup BIGINT,
    last_vacuum TIMESTAMPTZ,
    last_autovacuum TIMESTAMPTZ,
    last_analyze TIMESTAMPTZ,
    last_autoanalyze TIMESTAMPTZ
) AS \$\$
BEGIN
    RETURN QUERY
    SELECT
        schemaname,
        tablename,
        n_tup_ins,
        n_tup_upd,
        n_tup_del,
        n_live_tup,
        n_dead_tup,
        last_vacuum,
        last_autovacuum,
        last_analyze,
        last_autoanalyze
    FROM pg_stat_user_tables
    WHERE schemaname = 'public';
END;
\$\$ LANGUAGE plpgsql;

-- Lock monitoring for agents
CREATE OR REPLACE FUNCTION get_agent_locks()
RETURNS TABLE (
    locktype TEXT,
    relation REGCLASS,
    page INTEGER,
    tuple INTEGER,
    virtualxid VARCHAR,
    transactionid XID,
    classid OID,
    objid OID,
    objsubid SMALLINT,
    virtualtransaction VARCHAR,
    pid INTEGER,
    mode TEXT,
    granted BOOLEAN,
    fastpath BOOLEAN
) AS \$\$
BEGIN
    RETURN QUERY
    SELECT
        l.locktype,
        l.relation,
        l.page,
        l.tuple,
        l.virtualxid,
        l.transactionid,
        l.classid,
        l.objid,
        l.objsubid,
        l.virtualtransaction,
        l.pid,
        l.mode,
        l.granted,
        l.fastpath
    FROM pg_locks l
    WHERE l.pid != pg_backend_pid();
END;
\$\$ LANGUAGE plpgsql;

-- Connection and query performance
CREATE OR REPLACE FUNCTION get_connection_stats()
RETURNS TABLE (
    datname TEXT,
    numbackends INTEGER,
    xact_commit BIGINT,
    xact_rollback BIGINT,
    blks_read BIGINT,
    blks_hit BIGINT,
    tup_returned BIGINT,
    tup_fetched BIGINT,
    tup_inserted BIGINT,
    tup_updated BIGINT,
    tup_deleted BIGINT,
    conflicts BIGINT,
    temp_files BIGINT,
    temp_bytes BIGINT,
    deadlocks BIGINT,
    blk_read_time DOUBLE PRECISION,
    blk_write_time DOUBLE PRECISION
) AS \$\$
BEGIN
    RETURN QUERY
    SELECT
        s.datname,
        s.numbackends,
        s.xact_commit,
        s.xact_rollback,
        s.blks_read,
        s.blks_hit,
        s.tup_returned,
        s.tup_fetched,
        s.tup_inserted,
        s.tup_updated,
        s.tup_deleted,
        s.conflicts,
        s.temp_files,
        s.temp_bytes,
        s.deadlocks,
        s.blk_read_time,
        s.blk_write_time
    FROM pg_stat_database s
    WHERE s.datname = '$DB_NAME';
END;
\$\$ LANGUAGE plpgsql;

-- Enable logging for monitoring
ALTER SYSTEM SET log_statement = 'mod';
ALTER SYSTEM SET log_min_duration_statement = 1000;
ALTER SYSTEM SET log_checkpoints = on;
ALTER SYSTEM SET log_connections = on;
ALTER SYSTEM SET log_disconnections = on;
ALTER SYSTEM SET log_lock_waits = on;
ALTER SYSTEM SET log_temp_files = 10MB;
ALTER SYSTEM SET log_autovacuum_min_duration = 0;
SELECT pg_reload_conf();
EOF

    # Database performance monitoring script
    cat > "$MONITORING_DIR/exporters/database-performance.js" << 'EOF'
const { Pool } = require('pg');

class DatabasePerformanceMonitor {
    constructor(config) {
        this.config = config;
        this.pool = new Pool({
            host: config.host,
            port: config.port,
            database: config.database,
            user: config.user,
            password: config.password,
            max: 10,
            idleTimeoutMillis: 30000,
        });
        this.metrics = new Map();
    }

    async collectMetrics() {
        try {
            // Agent table statistics
            const tableStats = await this.pool.query('SELECT * FROM get_agent_table_stats()');
            
            // Lock statistics
            const lockStats = await this.pool.query('SELECT * FROM get_agent_locks()');
            
            // Connection statistics
            const connectionStats = await this.pool.query('SELECT * FROM get_connection_stats()');
            
            // Update metrics
            this.updateMetrics('postgres_table_stats', tableStats.rows);
            this.updateMetrics('postgres_locks', lockStats.rows);
            this.updateMetrics('postgres_connections', connectionStats.rows);
            
        } catch (error) {
            console.error('Error collecting metrics:', error);
        }
    }

    updateMetrics(metricName, data) {
        this.metrics.set(metricName, {
            timestamp: new Date().toISOString(),
            data: data,
            count: data.length
        });
    }

    getMetrics() {
        return Object.fromEntries(this.metrics);
    }

    start() {
        setInterval(() => {
            this.collectMetrics();
        }, 30000); // Collect every 30 seconds
        
        // Express server for metrics endpoint
        const express = require('express');
        const app = express();
        
        app.get('/metrics', (req, res) => {
            res.json(this.getMetrics());
        });
        
        app.get('/health', (req, res) => {
            res.json({ status: 'healthy', timestamp: new Date().toISOString() });
        });
        
        app.listen(8080, () => {
            console.log('Database Performance Monitor running on port 8080');
        });
    }
}

module.exports = DatabasePerformanceMonitor;
EOF

    echo -e "${GREEN}✅ PostgreSQL monitoring setup completed${NC}"
}

# MySQL Monitoring Setup
setup_mysql_monitoring() {
    echo -e "${YELLOW}Setting up MySQL monitoring...${NC}"
    
    # MySQL Exporter configuration
    cat > "$MONITORING_DIR/config/mysql-exporter.env" << EOF
DATA_SOURCE_NAME="$DB_USER:$DB_PASSWORD@tcp($DB_HOST:$DB_PORT)/$DB_NAME"
MYSQL_EXPORTER_WEB_LISTEN_ADDRESS=":9104"
MYSQL_EXPORTER_WEB_TELEMETRY_PATH="/metrics"
MYSQL_EXPORTER_DISABLE_EXAMPLES=true
EOF

    # Custom MySQL monitoring queries
    cat > "$MONITORING_DIR/exporters/mysql-custom-metrics.sql" << EOF
-- Custom MySQL Metrics for Multi-Agent System

-- Agent table statistics
SELECT 
    TABLE_SCHEMA as schema_name,
    TABLE_NAME as table_name,
    TABLE_ROWS,
    DATA_LENGTH,
    INDEX_LENGTH,
    CREATE_TIME,
    UPDATE_TIME,
    CHECK_TIME,
    TABLE_COMMENT
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = '$DB_NAME'
ORDER BY TABLE_NAME;

-- Process list for connection monitoring
SELECT 
    ID,
    USER,
    HOST,
    DB,
    COMMAND,
    TIME,
    STATE,
    INFO
FROM information_schema.PROCESSLIST
WHERE DB = '$DB_NAME';

-- InnoDB buffer pool statistics
SHOW GLOBAL STATUS LIKE 'Innodb_buffer_pool%';

-- Query cache statistics
SHOW GLOBAL STATUS LIKE 'Qcache%';
EOF

    echo -e "${GREEN}✅ MySQL monitoring setup completed${NC}"
}

# MongoDB Monitoring Setup
setup_mongodb_monitoring() {
    echo -e "${YELLOW}Setting up MongoDB monitoring...${NC}"
    
    # MongoDB Exporter configuration
    cat > "$MONITORING_DIR/config/mongodb-exporter.env" << EOF
MONGODB_URI="mongodb://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME"
MONGODB_EXPORTER_WEB_LISTEN_ADDRESS=":9216"
MONGODB_EXPORTER_WEB_TELEMETRY_PATH="/metrics"
MONGODB_EXPORTER_WEB_ROUTE_PREFIX="/metrics"
EOF

    # MongoDB monitoring script
    cat > "$MONITORING_DIR/exporters/mongodb-performance.js" << 'EOF'
const { MongoClient } = require('mongodb');

class MongoDBPerformanceMonitor {
    constructor(config) {
        this.config = config;
        this.client = new MongoClient(config.uri, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        this.metrics = new Map();
    }

    async connect() {
        await this.client.connect();
        this.db = this.client.db(this.config.database);
    }

    async collectMetrics() {
        try {
            // Database statistics
            const dbStats = await this.db.stats();
            
            // Collection statistics for agent tables
            const collections = await this.db.listCollections().toArray();
            const collectionStats = [];
            
            for (const collection of collections) {
                if (collection.name.includes('agent')) {
                    const stats = await this.db.collection(collection.name).stats();
                    collectionStats.push({
                        collection: collection.name,
                        count: stats.count,
                        size: stats.size,
                        avgObjSize: stats.avgObjSize,
                        storageSize: stats.storageSize,
                    });
                }
            }
            
            // Connection statistics
            const serverStatus = await this.db.admin().serverStatus();
            
            this.updateMetrics('mongodb_db_stats', dbStats);
            this.updateMetrics('mongodb_collections', collectionStats);
            this.updateMetrics('mongodb_server_status', serverStatus);
            
        } catch (error) {
            console.error('Error collecting MongoDB metrics:', error);
        }
    }

    updateMetrics(metricName, data) {
        this.metrics.set(metricName, {
            timestamp: new Date().toISOString(),
            data: data,
            count: Array.isArray(data) ? data.length : 1
        });
    }

    getMetrics() {
        return Object.fromEntries(this.metrics);
    }

    async start() {
        await this.connect();
        
        setInterval(() => {
            this.collectMetrics();
        }, 30000); // Collect every 30 seconds
        
        const express = require('express');
        const app = express();
        
        app.get('/metrics', (req, res) => {
            res.json(this.getMetrics());
        });
        
        app.get('/health', (req, res) => {
            res.json({ status: 'healthy', timestamp: new Date().toISOString() });
        });
        
        app.listen(8080, () => {
            console.log('MongoDB Performance Monitor running on port 8080');
        });
    }
}

module.exports = MongoDBPerformanceMonitor;
EOF

    echo -e "${GREEN}✅ MongoDB monitoring setup completed${NC}"
}

# Grafana Dashboard Setup
setup_grafana_dashboards() {
    echo -e "${YELLOW}Setting up Grafana dashboards...${NC}"
    
    # PostgreSQL Database Overview Dashboard
    cat > "$MONITORING_DIR/dashboards/postgresql-overview.json" << 'EOF'
{
  "dashboard": {
    "id": null,
    "title": "PostgreSQL Database Overview - Multi-Agent System",
    "tags": ["database", "postgresql", "agents"],
    "style": "dark",
    "timezone": "browser",
    "refresh": "30s",
    "time": {
      "from": "now-1h",
      "to": "now"
    },
    "panels": [
      {
        "id": 1,
        "title": "Database Connections",
        "type": "stat",
        "targets": [
          {
            "expr": "pg_stat_database_numbackends{datname=\"stockon_agents\"}",
            "legendFormat": "Active Connections"
          }
        ],
        "fieldConfig": {
          "defaults": {
            "color": {
              "mode": "thresholds"
            },
            "thresholds": {
              "steps": [
                {"color": "green", "value": 0},
                {"color": "yellow", "value": 50},
                {"color": "red", "value": 90}
              ]
            }
          }
        }
      },
      {
        "id": 2,
        "title": "Query Performance",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(pg_stat_statements_total_calls[5m])",
            "legendFormat": "Queries per Second"
          }
        ]
      },
      {
        "id": 3,
        "title": "Agent Table Activity",
        "type": "table",
        "targets": [
          {
            "expr": "pg_stat_user_tables_n_tup_ins",
            "legendFormat": "Table Insert Rate"
          }
        ]
      },
      {
        "id": 4,
        "title": "Lock Wait Time",
        "type": "graph",
        "targets": [
          {
            "expr": "pg_locks_max_wait_time",
            "legendFormat": "Max Lock Wait Time"
          }
        ]
      },
      {
        "id": 5,
        "title": "Buffer Cache Hit Ratio",
        "type": "stat",
        "targets": [
          {
            "expr": "rate(pg_stat_database_blks_hit[5m]) / (rate(pg_stat_database_blks_hit[5m]) + rate(pg_stat_database_blks_read[5m])) * 100",
            "legendFormat": "Cache Hit Ratio"
          }
        ]
      }
    ]
  }
}
EOF

    # Agent Performance Dashboard
    cat > "$MONITORING_DIR/dashboards/agent-performance.json" << 'EOF'
{
  "dashboard": {
    "id": null,
    "title": "Agent Performance Monitoring",
    "tags": ["agents", "performance"],
    "style": "dark",
    "timezone": "browser",
    "refresh": "30s",
    "time": {
      "from": "now-1h",
      "to": "now"
    },
    "panels": [
      {
        "id": 1,
        "title": "Smart Contract Deployments (Agent 12)",
        "type": "graph",
        "targets": [
          {
            "expr": "smart_contract_deployer_deployment_status{status=\"SUCCESS\"}",
            "legendFormat": "Successful Deployments"
          }
        ]
      },
      {
        "id": 2,
        "title": "Market Maker Orders (Agent 5)",
        "type": "graph",
        "targets": [
          {
            "expr": "market_maker_orders_active_orders",
            "legendFormat": "Active Orders"
          }
        ]
      },
      {
        "id": 3,
        "title": "Security Events (Agent 18)",
        "type": "graph",
        "targets": [
          {
            "expr": "security_monitoring_event_count",
            "legendFormat": "Security Events"
          }
        ]
      },
      {
        "id": 4,
        "title": "AI Assistant Logs (Agent 20)",
        "type": "stat",
        "targets": [
          {
            "expr": "ai_assistant_logs_total_requests",
            "legendFormat": "Total Requests"
          }
        ]
      }
    ]
  }
}
EOF

    echo -e "${GREEN}✅ Grafana dashboards created${NC}"
}

# Alert Manager Configuration
setup_alert_manager() {
    echo -e "${YELLOW}Setting up Alert Manager...${NC}"
    
    cat > "$MONITORING_DIR/config/alert-manager.yml" << EOF
global:
  smtp_smarthost: 'localhost:587'
  smtp_from: 'alerts@stockon.com'
  smtp_auth_username: 'alerts@stockon.com'
  smtp_auth_password: '$ALERT_WEBHOOK'

route:
  group_by: ['alertname']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: 'web.hook'
  routes:
  - match:
      severity: critical
    receiver: 'critical-alerts'
  - match:
      severity: warning
    receiver: 'warning-alerts'

receivers:
- name: 'web.hook'
  webhook_configs:
  - url: '$ALERT_WEBHOOK'

- name: 'critical-alerts'
  webhook_configs:
  - url: '$ALERT_WEBHOOK'
  email_configs:
  - to: 'admin@stockon.com'
    subject: 'CRITICAL: Database Alert'
    body: |
      {{ range .Alerts }}
      Alert: {{ .Annotations.summary }}
      Description: {{ .Annotations.description }}
      {{ end }}

- name: 'warning-alerts'
  webhook_configs:
  - url: '$ALERT_WEBHOOK'
  email_configs:
  - to: 'team@stockon.com'
    subject: 'WARNING: Database Alert'
EOF

    # Alert rules
    cat > "$MONITORING_DIR/config/database-alerts.yml" << 'EOF'
groups:
- name: database.rules
  rules:
  - alert: DatabaseDown
    expr: pg_up == 0
    for: 1m
    labels:
      severity: critical
    annotations:
      summary: "Database is down"
      description: "PostgreSQL database has been down for more than 1 minute"

  - alert: HighConnectionCount
    expr: pg_stat_database_numbackends / pg_settings_max_connections > 0.8
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "High connection count"
      description: "Database connection count is above 80% of maximum"

  - alert: SlowQueries
    expr: rate(pg_stat_statements_mean_time[5m]) > 1000
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "Slow queries detected"
      description: "Average query time is above 1 second"

  - alert: ReplicationLag
    expr: pg_replication_lag > 30
    for: 5m
    labels:
      severity: critical
    annotations:
      summary: "Replication lag detected"
      description: "Replica is lagging behind primary by more than 30 seconds"

  - alert: DiskSpaceLow
    expr: disk_free_percent < 10
    for: 5m
    labels:
      severity: critical
    annotations:
      summary: "Low disk space"
      description: "Disk space is below 10%"

  - alert: AgentTableBacklog
    expr: agent_table_backlog > 1000
    for: 10m
    labels:
      severity: warning
    annotations:
      summary: "Agent table has backlog"
      description: "{{ $labels.agent }} table has more than 1000 unprocessed records"
EOF

    echo -e "${GREEN}✅ Alert Manager configured${NC}"
}

# Monitoring Dashboard Setup Script
setup_monitoring_dashboard() {
    echo -e "${YELLOW}Creating monitoring dashboard script...${NC}"
    
    cat > "$MONITORING_DIR/scripts/dashboard-setup.sh" << 'EOF'
#!/bin/bash

# Grafana Dashboard Setup Script

set -e

GRAFANA_URL="http://localhost:3000"
GRAFANA_USER="admin"
GRAFANA_PASSWORD="admin"

# Function to import dashboard
import_dashboard() {
    local dashboard_file=$1
    local dashboard_name=$(basename "$dashboard_file" .json)
    
    echo "Importing dashboard: $dashboard_name"
    
    curl -X POST \
        -H "Content-Type: application/json" \
        -u "$GRAFANA_USER:$GRAFANA_PASSWORD" \
        -d @"$dashboard_file" \
        "$GRAFANA_URL/api/dashboards/db"
}

# Import all dashboards
for dashboard in "$MONITORING_DIR/dashboards"/*.json; do
    if [ -f "$dashboard" ]; then
        import_dashboard "$dashboard"
    fi
done

echo "All dashboards imported successfully"
EOF

    chmod +x "$MONITORING_DIR/scripts/dashboard-setup.sh"
    
    echo -e "${GREEN}✅ Monitoring dashboard setup script created${NC}"
}

# Health Check Script
setup_health_checks() {
    echo -e "${YELLOW}Setting up health checks...${NC}"
    
    cat > "$MONITORING_DIR/scripts/health-check.sh" << 'EOF'
#!/bin/bash

# Database Health Check Script

DB_TYPE="${DB_TYPE:-postgresql}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-stockon_agents}"
DB_USER="${DB_USER:-stockon_user}"
DB_PASSWORD="${DB_PASSWORD:-stockon_secure_pass}"

# Function to check PostgreSQL health
check_postgresql() {
    echo "Checking PostgreSQL health..."
    
    # Basic connectivity
    if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT 1;" >/dev/null 2>&1; then
        echo "✅ PostgreSQL connection: OK"
    else
        echo "❌ PostgreSQL connection: FAILED"
        return 1
    fi
    
    # Check connection count
    local connection_count=$(PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT count(*) FROM pg_stat_activity WHERE datname = '$DB_NAME';" 2>/dev/null | tr -d ' ')
    echo "Active connections: $connection_count"
    
    # Check replication lag (if applicable)
    local replication_lag=$(PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM pg_stat_replication) THEN 'N/A' ELSE EXTRACT(EPOCH FROM now() - pg_last_xact_replay_timestamp())::INT END;" 2>/dev/null | tr -d ' ')
    echo "Replication lag: $replication_lag seconds"
    
    # Check disk space
    local disk_usage=$(df -h /var/lib/postgresql/data | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ "$disk_usage" -lt 80 ]; then
        echo "✅ Disk usage: ${disk_usage}% (OK)"
    else
        echo "⚠️  Disk usage: ${disk_usage}% (HIGH)"
    fi
}

# Function to check MySQL health
check_mysql() {
    echo "Checking MySQL health..."
    
    if mysql -h $DB_HOST -P $DB_PORT -u $DB_USER -p$DB_PASSWORD -e "SELECT 1;" >/dev/null 2>&1; then
        echo "✅ MySQL connection: OK"
    else
        echo "❌ MySQL connection: FAILED"
        return 1
    fi
}

# Function to check MongoDB health
check_mongodb() {
    echo "Checking MongoDB health..."
    
    if mongo --host $DB_HOST --port $DB_PORT -u $DB_USER -p$DB_PASSWORD --eval "db.adminCommand('ping')" >/dev/null 2>&1; then
        echo "✅ MongoDB connection: OK"
    else
        echo "❌ MongoDB connection: FAILED"
        return 1
    fi
}

# Main health check
echo "Running database health check..."
echo "================================"

case $DB_TYPE in
    "postgresql"|"postgres")
        check_postgresql
        ;;
    "mysql")
        check_mysql
        ;;
    "mongodb")
        check_mongodb
        ;;
    *)
        echo "❌ Unsupported database type: $DB_TYPE"
        exit 1
        ;;
esac

echo "Health check completed"
EOF

    chmod +x "$MONITORING_DIR/scripts/health-check.sh"
    
    echo -e "${GREEN}✅ Health check script created${NC}"
}

# Docker Compose for Monitoring Stack
setup_monitoring_stack() {
    echo -e "${YELLOW}Setting up monitoring Docker stack...${NC}"
    
    cat > "$MONITORING_DIR/docker-compose.yml" << EOF
version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    ports:
      - "$PROMETHEUS_PORT:9090"
    volumes:
      - ./config/prometheus.yml:/etc/prometheus/prometheus.yml
      - ./config/database-alerts.yml:/etc/prometheus/rules/database-alerts.yml
      - ./logs/prometheus:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--storage.tsdb.retention.time=30d'
      - '--web.enable-lifecycle'
    networks:
      - monitoring
    restart: unless-stopped

  grafana:
    image: grafana/grafana:latest
    container_name: grafana
    ports:
      - "$GRAFANA_PORT:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
      - GF_USERS_ALLOW_SIGN_UP=false
    volumes:
      - grafana-storage:/var/lib/grafana
      - ./dashboards:/etc/grafana/provisioning/dashboards
      - ./config/grafana-datasources.yml:/etc/grafana/provisioning/datasources/datasources.yml
    networks:
      - monitoring
    restart: unless-stopped

  alertmanager:
    image: prom/alertmanager:latest
    container_name: alertmanager
    ports:
      - "9093:9093"
    volumes:
      - ./config/alert-manager.yml:/etc/alertmanager/alertmanager.yml
      - ./logs/alertmanager:/alertmanager
    command:
      - '--config.file=/etc/alertmanager/alertmanager.yml'
      - '--storage.path=/alertmanager'
    networks:
      - monitoring
    restart: unless-stopped

  postgres-exporter:
    image: prometheuscommunity/postgres-exporter:latest
    container_name: postgres-exporter
    environment:
      - DATA_SOURCE_NAME=postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME?sslmode=disable
    ports:
      - "9187:9187"
    networks:
      - monitoring
    restart: unless-stopped

  node-exporter:
    image: prom/node-exporter:latest
    container_name: node-exporter
    ports:
      - "9100:9100"
    volumes:
      - /proc:/host/proc:ro
      - /sys:/host/sys:ro
      - /:/rootfs:ro
    command:
      - '--path.procfs=/host/proc'
      - '--path.rootfs=/rootfs'
      - '--path.sysfs=/host/sys'
      - '--collector.filesystem.mount-points-exclude=^/(sys|proc|dev|host|etc)($$|/)'
    networks:
      - monitoring
    restart: unless-stopped

volumes:
  grafana-storage:

networks:
  monitoring:
    driver: bridge
EOF

    # Grafana datasource configuration
    cat > "$MONITORING_DIR/config/grafana-datasources.yml" << EOF
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
    
  - name: PostgreSQL
    type: postgres
    access: proxy
    url: $DB_HOST:$DB_PORT
    database: $DB_NAME
    user: $DB_USER
    secureJsonData:
      password: $DB_PASSWORD
EOF

    echo -e "${GREEN}✅ Monitoring Docker stack configured${NC}"
}

# Start Monitoring Services
start_monitoring() {
    echo -e "${YELLOW}Starting monitoring services...${NC}"
    
    cd "$MONITORING_DIR"
    
    if command -v docker-compose >/dev/null 2>&1; then
        docker-compose up -d
        
        echo -e "${GREEN}✅ Monitoring services started${NC}"
        echo -e "\n${BLUE}Service URLs:${NC}"
        echo -e "• Prometheus: http://localhost:$PROMETHEUS_PORT"
        echo -e "• Grafana: http://localhost:$GRAFANA_PORT (admin/admin)"
        echo -e "• AlertManager: http://localhost:9093"
        echo -e "• Node Exporter: http://localhost:9100"
        echo -e "• PostgreSQL Exporter: http://localhost:9187"
    else
        echo -e "${YELLOW}Docker Compose not found. Starting individual services...${NC}"
        
        # Start individual services
        if command -v prometheus >/dev/null 2>&1; then
            prometheus --config.file="$MONITORING_DIR/config/prometheus.yml" &
            echo "Prometheus started on port $PROMETHEUS_PORT"
        fi
        
        if command -v grafana-server >/dev/null 2>&1; then
            grafana-server --config="$MONITORING_DIR/config/grafana.ini" &
            echo "Grafana started on port $GRAFANA_PORT"
        fi
    fi
}

# Main execution
main() {
    create_monitoring_structure
    
    case $DB_TYPE in
        "postgresql"|"postgres")
            setup_postgresql_monitoring
            ;;
        "mysql")
            setup_mysql_monitoring
            ;;
        "mongodb")
            setup_mongodb_monitoring
            ;;
    esac
    
    setup_grafana_dashboards
    setup_alert_manager
    setup_monitoring_dashboard
    setup_health_checks
    setup_monitoring_stack
    
    echo -e "${GREEN}✅ Monitoring setup completed successfully!${NC}"
    
    echo -e "\n${BLUE}Next steps:${NC}"
    echo -e "1. Start monitoring services: cd $MONITORING_DIR && docker-compose up -d"
    echo -e "2. Import dashboards: ./scripts/dashboard-setup.sh"
    echo -e "3. Run health check: ./scripts/health-check.sh"
    echo -e "4. Configure alerts in AlertManager"
    echo -e "5. Access monitoring at http://localhost:$GRAFANA_PORT"
    
    echo -e "\n${BLUE}Configuration files created:${NC}"
    echo -e "• $MONITORING_DIR/config/"
    echo -e "• $MONITORING_DIR/dashboards/"
    echo -e "• $MONITORING_DIR/scripts/"
    echo -e "• $MONITORING_DIR/docker-compose.yml"
}

main "$@"