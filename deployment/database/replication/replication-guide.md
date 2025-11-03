# Replication and Clustering Setup Guides
# Multi-Agent Database System High Availability and Scalability

## 📋 Table of Contents

1. [PostgreSQL Replication](#postgresql-replication)
2. [MySQL Replication](#mysql-replication)
3. [MongoDB Replication](#mongodb-replication)
4. [Load Balancing](#load-balancing)
5. [Failover Strategies](#failover-strategies)
6. [Disaster Recovery](#disaster-recovery)
7. [Monitoring Replication](#monitoring-replication)

---

## 🐘 PostgreSQL Replication

### Streaming Replication Setup

#### Primary Server Configuration
```bash
# On primary server - postgresql.conf
wal_level = replica
max_wal_senders = 10
max_replication_slots = 10
wal_keep_size = 1GB
hot_standby = on
archive_mode = on
archive_command = 'cp %p /var/lib/postgresql/archive/%f'
```

```bash
# On primary server - pg_hba.conf
# Allow replication connections
host replication replicator 192.168.1.0/24 md5
```

```sql
-- Create replication user on primary
CREATE USER replicator WITH REPLICATION ENCRYPTED PASSWORD 'secure_replication_password';
```

#### Standby Server Setup
```bash
# On standby server - Install PostgreSQL
sudo apt-get install postgresql-14

# Stop PostgreSQL
sudo systemctl stop postgresql

# Remove default data directory
sudo rm -rf /var/lib/postgresql/14/main/*

# Take base backup from primary
pg_basebackup -h 192.168.1.10 -U replicator -D /var/lib/postgresql/14/main -P -W -R

# Create recovery configuration
cat > /var/lib/postgresql/14/main/postgresql.auto.conf << EOF
# Standby server configuration
primary_conninfo = 'host=192.168.1.10 port=5432 user=replicator password=secure_replication_password application_name=standby_server'
primary_slot_name = 'standby_slot'
restore_command = 'cp /var/lib/postgresql/archive/%f %p'
EOF

# Start PostgreSQL
sudo systemctl start postgresql
```

### Logical Replication Setup
```sql
-- Enable logical replication
ALTER SYSTEM SET wal_level = logical;
SELECT pg_reload_conf();

-- Create publication for specific tables
CREATE PUBLICATION agent_data_pub FOR TABLE 
    smart_contract_deployer,
    market_maker_orders,
    security_monitoring,
    ai_assistant_logs;

-- Grant replication privileges
GRANT SELECT ON ALL TABLES IN SCHEMA public TO replicator;
```

### High Availability with Patroni

#### Patroni Configuration
```yaml
# /etc/patroni.yml
scope: postgres-cluster
name: postgres-node1

restapi:
  listen: 192.168.1.10:8008
  connect_address: 192.168.1.10:8008

etcd:
  hosts: 192.168.1.11:2379,192.168.1.12:2379,192.168.1.13:2379
  protocol: http

bootstrap:
  dcs:
    ttl: 30
    loop_wait: 10
    retry_timeout: 10
    maximum_lag_on_failover: 1048576
    postgresql:
      parameters:
        wal_level: replica
        max_connections: 100
        max_wal_senders: 10
        wal_keep_size: 1GB
        archive_mode: on
        archive_command: 'cp %p /var/lib/postgresql/archive/%f'
        hot_standby: on
        log_destination: stderr
        logging_collector: on

  initdb:
    - encoding: UTF8
    - data-checksums

    pg_hba:
      - host replication replicator 192.168.1.0/24 md5
      - host all all 192.168.1.0/24 md5

postgresql:
  listen: 192.168.1.10:5432
  connect_address: 192.168.1.10:5432
  data_dir: /var/lib/postgresql/14/main
  authentication:
    replication:
      username: replicator
      password: secure_replication_password
    superuser:
      username: postgres
      password: postgres_password

  parameters:
    unix_socket_directories: '/tmp'
    max_connections: 100
    shared_buffers: 256MB
    effective_cache_size: 1GB
    maintenance_work_mem: 64MB
    checkpoint_completion_target: 0.7
    wal_buffers: 16MB
    default_statistics_target: 100
    random_page_cost: 1.1
    effective_io_concurrency: 200

tags:
  nofailover: false
  noloadbalance: false
  clonefrom: false
```

### Connection Pooling with PgBouncer

#### PgBouncer Configuration
```ini
# /etc/pgbouncer/pgbouncer.ini
[databases]
stockon_agents = host=192.168.1.10 port=5432 dbname=stockon_agents
stockon_agents_ro = host=192.168.1.11 port=5432 dbname=stockon_agents

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
unix_socket_dir = /tmp
user = postgres
auth_file = /etc/pgbouncer/userlist.txt
auth_type = md5

pool_mode = transaction
server_reset_query = DISCARD ALL

max_client_conn = 100
default_pool_size = 20
min_pool_size = 5
reserve_pool_size = 5
max_db_connections = 100
max_user_connections = 100

log_connections = 1
log_disconnections = 1
log_pooler_errors = 1
```

```ini
# /etc/pgbouncer/userlist.txt
"replicator" "md5<replication_password_hash>"
"stockon_user" "md5<application_password_hash>"
```

---

## 🐬 MySQL Replication

### Master-Slave Replication

#### Master Configuration
```ini
# /etc/mysql/mysql.conf.d/mysqld.cnf
[mysqld]
server-id = 1
log-bin = mysql-bin
binlog-format = ROW
binlog-do-db = stockon_agents
expire_logs_days = 7
max_binlog_size = 100M

# GTID mode for easier failover
gtid_mode = ON
enforce_gtid_consistency = ON

# Semi-synchronous replication
rpl_semi_sync_master_enabled = 1
rpl_semi_sync_master_timeout = 10000
```

```sql
-- On master server
CREATE USER 'replicator'@'%' IDENTIFIED BY 'replication_password';
GRANT REPLICATION SLAVE ON *.* TO 'replicator'@'%';
FLUSH PRIVILEGES;

-- Get master status
SHOW MASTER STATUS;
```

#### Slave Configuration
```ini
# /etc/mysql/mysql.conf.d/mysqld.cnf
[mysqld]
server-id = 2
relay-log = mysql-relay-log
read-only = 1

# GTID mode
gtid_mode = ON
enforce_gtid_consistency = ON
log-slave-updates = 1

# Semi-synchronous replication
rpl_semi_sync_slave_enabled = 1
```

```sql
-- On slave server
CHANGE MASTER TO
    MASTER_HOST = '192.168.1.20',
    MASTER_USER = 'replicator',
    MASTER_PASSWORD = 'replication_password',
    MASTER_AUTO_POSITION = 1;

START SLAVE;
SHOW SLAVE STATUS\G;
```

### MySQL Group Replication

#### Group Replication Configuration
```ini
# /etc/mysql/mysql.conf.d/mysqld.cnf
[mysqld]
# Server identification
server-id = 1
binlog-format = ROW
log-bin = mysql-bin

# Group replication
transaction_write_set_extraction = XXHASH64
loose-group_replication_group_name = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee"
loose-group_replication_start_on_boot = off
loose-group_replication_local_address = "192.168.1.20:33061"
loose-group_replication_group_seeds = "192.168.1.20:33061,192.168.1.21:33061,192.168.1.22:33061"
loose-group_replication_bootstrap_group = off

# Performance optimization
loose-group_replication_communication_stack = XCOM
loose-group_replication_single_primary_mode = ON
```

```sql
-- Bootstrap Group Replication on first node
SET GLOBAL group_replication_bootstrap_group = ON;
START GROUP_REPLICATION;
SET GLOBAL group_replication_bootstrap_group = OFF;

-- Add other nodes
CHANGE MASTER TO
    MASTER_USER='mysql_innodb_cluster_admin',
    MASTER_PASSWORD='admin_password',
    MASTER_AUTO_POSITION = 1
FOR CHANNEL 'group_replication_recovery';

START GROUP_REPLICATION;
```

---

## 🍃 MongoDB Replication

### Replica Set Configuration

#### Replica Set Setup
```yaml
# /etc/mongod.conf
storage:
  dbPath: /var/lib/mongodb
  journal:
    enabled: true

systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod.log

net:
  port: 27017
  bindIp: 0.0.0.0

replication:
  replSetName: "rs0"
  oplogSizeMB: 10240
```

#### Replica Set Initialization
```javascript
// Connect to primary and initialize replica set
rs.initiate({
   _id: "rs0",
   members: [
      { _id: 0, host: "mongo-node1:27017" },
      { _id: 1, host: "mongo-node2:27017" },
      { _id: 2, host: "mongo-node3:27017" }
   ]
});

// Check replica set status
rs.status();
```

#### Application Connection String
```javascript
// Connection string with read preferences
const uri = "mongodb://mongo-node1:27017,mongo-node2:27017,mongo-node3:27017/stockon_agents?replicaSet=rs0&readPreference=secondaryPreferred&w=majority";
```

### Sharding Configuration

#### Config Server Setup
```yaml
# config server mongod.conf
storage:
  dbPath: /var/lib/mongodb-config
  journal:
    enabled: true

systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod-config.log

net:
  port: 27019
  bindIp: 0.0.0.0

replication:
  replSetName: "configReplSet"

sharding:
  clusterRole: configsvr
```

#### Shard Server Setup
```yaml
# shard server mongod.conf
storage:
  dbPath: /var/lib/mongodb-shard
  journal:
    enabled: true

systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod-shard.log

net:
  port: 27018
  bindIp: 0.0.0.0

replication:
  replSetName: "shard1ReplSet"

sharding:
  clusterRole: shardsvr
```

#### Mongos Configuration
```yaml
# mongos router configuration
sharding:
  configDB: configReplSet/config-node1:27019,config-node2:27019,config-node3:27019

systemLog:
  destination: file
  path: /var/log/mongodb/mongos.log
  logAppend: true

net:
  port: 27017
  bindIp: 0.0.0.0
```

#### Shard Collection
```javascript
// Add shard to cluster
sh.addShard("shard1ReplSet/shard-node1:27018,shard-node2:27018,shard-node3:27018");

// Shard collections for better performance
sh.enableSharding("stockon_agents");

// Shard by agent_id for even distribution
sh.shardCollection("stockon_agents.smart_contract_deployer", { "agent_id": 1 });
sh.shardCollection("stockon_agents.market_maker_orders", { "agent_id": 1 });
sh.shardCollection("stockon_agents.ai_assistant_logs", { "agent_id": 1 });
sh.shardCollection("stockon_agents.security_monitoring", { "created_at": "hashed" });
```

---

## ⚖️ Load Balancing

### PostgreSQL Load Balancing

#### HAProxy Configuration
```ini
# /etc/haproxy/haproxy.cfg
global
    daemon
    maxconn 4096

defaults
    mode http
    timeout connect 5000ms
    timeout client 50000ms
    timeout server 50000ms
    option httplog
    option dontlognull
    option redispatch
    retries 3

# Frontend for PostgreSQL connections
frontend postgres_frontend
    bind *:5432
    default_backend postgres_servers

# PostgreSQL backend
backend postgres_servers
    balance roundrobin
    option pgsql-check
    
    server postgres1 192.168.1.10:5432 check inter 3s rise 2 fall 3
    server postgres2 192.168.1.11:5432 check inter 3s rise 2 fall 3 backup
    server postgres3 192.168.1.12:5432 check inter 3s rise 2 fall 3 backup

# Read-only load balancer
frontend postgres_readonly
    bind *:5433
    default_backend postgres_readonly_servers

backend postgres_readonly_servers
    balance roundrobin
    option pgsql-check
    
    server postgres_readonly1 192.168.1.11:5432 check inter 3s rise 2 fall 3
    server postgres_readonly2 192.168.1.12:5432 check inter 3s rise 2 fall 3
```

### MySQL Load Balancing

#### MySQL Router Configuration
```ini
# /etc/mysqlrouter/mysqlrouter.conf
[DEFAULT]
logging_folder = /var/log/mysqlrouter
runtime_folder = /var/run/mysqlrouter
data_folder = /var/lib/mysqlrouter
keyring_folder = /var/lib/mysqlrouter/keyring
connect_timeout = 5

[logger]
level = INFO

[routing:readwrites]
bind_address = 0.0.0.0
bind_port = 6446
destinations = mysql-node1:3306,mysql-node2:3306,mysql-node3:3306
routing_strategy = round-robin

[routing:readonly]
bind_address = 0.0.0.0
bind_port = 6447
destinations = mysql-node2:3306,mysql-node3:3306
routing_strategy = round-robin
```

### MongoDB Load Balancing

#### MongoDB Load Balancer
```javascript
// Connection with load balancing
const uri = "mongodb://load-balancer:27017,backup-lb:27017/stockon_agents?replicaSet=rs0&readPreference=secondaryPreferred&w=majority&readConcernLevel=majority";

// Application-level routing
const MongoClient = require('mongodb').MongoClient;

class MongoDBLoadBalancer {
    constructor(connectionString) {
        this.connectionString = connectionString;
        this.readPreference = 'secondaryPreferred';
    }

    async executeRead(query) {
        const client = new MongoClient(this.connectionString, {
            readPreference: this.readPreference
        });
        
        try {
            await client.connect();
            const db = client.db('stockon_agents');
            return await db.collection(query.collection).find(query.filter).toArray();
        } finally {
            await client.close();
        }
    }

    async executeWrite(query) {
        const client = new MongoClient(this.connectionString, {
            readPreference: 'primary'
        });
        
        try {
            await client.connect();
            const db = client.db('stockon_agents');
            return await db.collection(query.collection).insertOne(query.document);
        } finally {
            await client.close();
        }
    }
}
```

---

## 🔄 Failover Strategies

### Automated Failover

#### Patroni Failover Script
```bash
#!/bin/bash
# /usr/local/bin/patroni-failover.sh

PRIMARY_HOST="192.168.1.10"
STANDBY_HOSTS=("192.168.1.11" "192.168.1.12")

check_primary() {
    if ! nc -z $PRIMARY_HOST 5432; then
        echo "Primary server is down!"
        return 1
    fi
    return 0
}

promote_standby() {
    local standby=$1
    echo "Promoting standby server: $standby"
    
    curl -X POST http://$standby:8008/failover \
        -H "Content-Type: application/json" \
        -d '{"leader":"'$standby'"}'
}

trigger_failover() {
    for standby in "${STANDBY_HOSTS[@]}"; do
        if nc -z $standby 5432; then
            promote_standby $standby
            echo "Failover completed to: $standby"
            return 0
        fi
    done
    echo "No available standby servers!"
    return 1
}

# Main failover logic
if ! check_primary; then
    trigger_failover
fi
```

#### Health Check Script
```bash
#!/bin/bash
# /usr/local/bin/db-health-check.sh

DB_HOST=$1
DB_PORT=$2
DB_NAME=$3

check_database_health() {
    local host=$1
    local port=$2
    
    # Check basic connectivity
    if ! nc -z $host $port; then
        echo "DOWN: Cannot connect to $host:$port"
        return 1
    fi
    
    # Check database responsiveness
    case $DB_TYPE in
        "postgresql")
            if ! psql -h $host -p $port -U postgres -d $DB_NAME -c "SELECT 1;" >/dev/null 2>&1; then
                echo "DOWN: Database not responding"
                return 1
            fi
            ;;
        "mysql")
            if ! mysql -h $host -P $port -u root -e "SELECT 1;" >/dev/null 2>&1; then
                echo "DOWN: Database not responding"
                return 1
            fi
            ;;
        "mongodb")
            if ! mongo --host $host --port $port --eval "db.adminCommand('ping')" >/dev/null 2>&1; then
                echo "DOWN: Database not responding"
                return 1
            fi
            ;;
    esac
    
    echo "UP: Database is healthy"
    return 0
}

# Monitor all database servers
for server in "$@"; do
    check_database_health $server
done
```

### DNS Failover

#### Dynamic DNS Configuration
```bash
# /etc/named/db.stockon.com
$TTL 300
@       IN      SOA     ns1.stockon.com. admin.stockon.com. (
                        2023110301      ; Serial
                        3600            ; Refresh
                        1800            ; Retry
                        604800          ; Expire
                        300 )           ; Minimum

; A records for database servers
db1.stockon.com.    IN      A       192.168.1.10
db2.stockon.com.    IN      A       192.168.1.11
db3.stockon.com.    IN      A       192.168.1.12

; Round-robin DNS for load balancing
db.stockon.com.     IN      A       192.168.1.10
db.stockon.com.     IN      A       192.168.1.11
db.stockon.com.     IN      A       192.168.1.12

; Read replicas
db-read.stockon.com. IN     A       192.168.1.11
db-read.stockon.com. IN     A       192.168.1.12
```

---

## 🚨 Disaster Recovery

### Backup and Restore Procedures

#### Automated Backup Script
```bash
#!/bin/bash
# /usr/local/bin/disaster-recovery-backup.sh

BACKUP_DIR="/backup/disaster-recovery"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_TYPE="postgresql"

create_backup() {
    case $DB_TYPE in
        "postgresql")
            # Physical backup
            pg_basebackup -h $PRIMARY_HOST -U replicator -D $BACKUP_DIR/physical_$TIMESTAMP -Ft -z -P -W
            
            # Logical backup for critical tables
            pg_dump -h $PRIMARY_HOST -U postgres -t smart_contract_deployer -t market_maker_orders -t security_monitoring | gzip > $BACKUP_DIR/logical_$TIMESTAMP.sql.gz
            ;;
        "mysql")
            mysqldump --single-transaction --routines --triggers --all-databases | gzip > $BACKUP_DIR/full_backup_$TIMESTAMP.sql.gz
            ;;
        "mongodb")
            mongodump --gzip --archive=$BACKUP_DIR/mongodb_$TIMESTAMP.gz
            ;;
    esac
    
    # Upload to cloud storage
    aws s3 sync $BACKUP_DIR s3://disaster-recovery-backups/database/
    
    # Cleanup old backups
    find $BACKUP_DIR -type f -mtime +30 -delete
}

create_backup
```

#### Restore Procedures
```bash
#!/bin/bash
# /usr/local/bin/disaster-recovery-restore.sh

RECOVERY_POINT=$1
BACKUP_DIR="/backup/disaster-recovery"
DB_TYPE="postgresql"

restore_from_backup() {
    case $DB_TYPE in
        "postgresql")
            # Stop PostgreSQL
            systemctl stop postgresql
            
            # Clean data directory
            rm -rf /var/lib/postgresql/*/main/*
            
            # Restore physical backup
            tar -xzf $BACKUP_DIR/physical_$RECOVERY_POINT.tar.gz -C /var/lib/postgresql/14/main/
            
            # Set proper permissions
            chown -R postgres:postgres /var/lib/postgresql/14/main/
            chmod 700 /var/lib/postgresql/14/main/
            
            # Start PostgreSQL
            systemctl start postgresql
            
            # Restore logical backup if needed
            if [ -f "$BACKUP_DIR/logical_$RECOVERY_POINT.sql.gz" ]; then
                gunzip -c $BACKUP_DIR/logical_$RECOVERY_POINT.sql.gz | psql -h localhost -U postgres -d stockon_agents
            fi
            ;;
        "mysql")
            systemctl stop mysql
            gunzip -c $BACKUP_DIR/full_backup_$RECOVERY_POINT.sql.gz | mysql -u root -p
            systemctl start mysql
            ;;
        "mongodb")
            systemctl stop mongod
            mongorestore --gzip --archive=$BACKUP_DIR/mongodb_$RECOVERY_POINT.gz
            systemctl start mongod
            ;;
    esac
}

restore_from_backup
```

### Business Continuity Planning

#### Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO)

| Component | RTO | RPO | Strategy |
|-----------|-----|-----|----------|
| Primary Database | 15 minutes | 5 minutes | Synchronous replication |
| Read Replicas | 1 hour | 15 minutes | Asynchronous replication |
| Analytics Database | 4 hours | 1 hour | Scheduled replication |
| Archive Data | 24 hours | 24 hours | Daily backup |
| Configuration | 1 hour | 0 | Version control |

#### Testing Failover
```bash
#!/bin/bash
# /usr/local/bin/test-failover.sh

echo "Testing failover procedures..."

# 1. Test primary health check
echo "1. Testing primary server health..."
./db-health-check.sh postgres-node1 postgres-node2 postgres-node3

# 2. Test replica synchronization
echo "2. Testing replica synchronization..."
psql -h postgres-node2 -c "SELECT client_addr, state, sent_lsn, write_lsn, flush_lsn, replay_lsn FROM pg_stat_replication;"

# 3. Simulate primary failure
echo "3. Simulating primary failure..."
# Note: In production, this would be done carefully during maintenance windows

# 4. Test failover automation
echo "4. Testing failover automation..."
./patroni-failover.sh

# 5. Verify failover success
echo "5. Verifying failover success..."
./db-health-check.sh postgres-node2 postgres-node3

# 6. Test application connectivity
echo "6. Testing application connectivity..."
psql -h postgres-node2 -c "SELECT 1;"

echo "Failover testing completed"
```

---

## 📊 Monitoring Replication

### Replication Lag Monitoring

#### PostgreSQL Replication Monitoring
```sql
-- Monitor replication status
SELECT 
    application_name,
    client_addr,
    state,
    sent_lsn,
    write_lsn,
    flush_lsn,
    replay_lsn,
    write_lag,
    flush_lag,
    replay_lag
FROM pg_stat_replication;

-- Calculate replication lag in seconds
SELECT 
    application_name,
    EXTRACT(EPOCH FROM now() - pg_last_xact_replay_timestamp()) AS replay_lag_seconds
FROM pg_stat_replication;

-- Monitor slot usage
SELECT 
    slot_name,
    plugin,
    slot_type,
    active,
    active_pid,
    xmin,
    catalog_xmin,
    restart_lsn,
    confirmed_flush_lsn
FROM pg_replication_slots;
```

#### MySQL Replication Monitoring
```sql
-- Check slave status
SHOW SLAVE STATUS\G

-- Monitor replication lag
SELECT 
    seconds_behind_master,
    last_io_error,
    last_sql_error
FROM mysql.slave_status;

-- Monitor binlog position
SHOW BINARY LOGS;

-- Monitor GTID mode
SELECT * FROM mysql.gtid_executed;
```

#### MongoDB Replication Monitoring
```javascript
// Check replica set status
rs.status()

// Monitor replication lag
db.printSlaveReplicationInfo()

// Check oplog size and usage
db.printReplicationInfo()

// Monitor member health
db.runCommand({ replSetGetStatus: 1 }).members.forEach(function(member) {
    print(member.name + ": " + member.self + " - " + member.health);
});
```

### Replication Alerts

#### Alert Rules
```yaml
# /etc/prometheus/rules/replication.yml
groups:
- name: replication_alerts
  rules:
  - alert: ReplicationLag
    expr: pg_replication_lag_seconds > 30
    for: 1m
    labels:
      severity: warning
    annotations:
      summary: "Database replication lag detected"
      description: "Replication lag is {{ $value }} seconds, above threshold of 30 seconds"

  - alert: ReplicationDown
    expr: pg_replication_up == 0
    for: 0s
    labels:
      severity: critical
    annotations:
      summary: "Database replication is down"
      description: "Replication connection has been lost"

  - alert: DiskSpaceLow
    expr: disk_free_percent < 10
    for: 5m
    labels:
      severity: critical
    annotations:
      summary: "Low disk space on database server"
      description: "Disk usage is {{ $value }}%, below 10% threshold"

  - alert: ReplicationSlotFull
    expr: pg_replication_slot_max_confirmed_lsn_distance_bytes > 1073741824  # 1GB
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "Replication slot approaching capacity"
      description: "Replication slot {{ $labels.slot_name }} has unconsumed WAL of {{ $value }} bytes"
```

This comprehensive replication and clustering guide provides production-ready configurations for high availability, disaster recovery, and scalability across PostgreSQL, MySQL, and MongoDB for the multi-agent database system.