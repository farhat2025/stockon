# Database Performance Tuning Guidelines
# Multi-Agent Database System Optimization

## 📋 Table of Contents

1. [PostgreSQL Optimization](#postgresql-optimization)
2. [MySQL Optimization](#mysql-optimization)
3. [MongoDB Optimization](#mongodb-optimization)
4. [Agent-Specific Optimizations](#agent-specific-optimizations)
5. [Query Optimization](#query-optimization)
6. [Index Strategy](#index-strategy)
7. [Memory Management](#memory-management)
8. [Connection Pooling](#connection-pooling)
9. [Monitoring Performance](#monitoring-performance)
10. [Troubleshooting](#troubleshooting)

---

## 🐘 PostgreSQL Optimization

### Memory Configuration

#### Development Environment
```ini
# postgresql.conf - Development
shared_buffers = 256MB                    # 25% of total RAM
effective_cache_size = 1GB                # Estimate of OS cache
work_mem = 4MB                           # Per sort/hash operation
maintenance_work_mem = 64MB               # For VACUUM, CREATE INDEX
wal_buffers = 16MB                        # WAL buffer size
checkpoint_completion_target = 0.7        # Spread checkpoint
checkpoint_timeout = 10min                # Maximum time between checkpoints
min_wal_size = 80MB                       # Minimum WAL space
max_wal_size = 1GB                        # Maximum WAL space
random_page_cost = 1.1                    # Assume fast SSD storage
effective_io_concurrency = 200            # Concurrent I/O operations
max_connections = 100                     # Maximum concurrent connections
```

#### Production Environment
```ini
# postgresql.conf - Production (Large Instance)
shared_buffers = 8GB                      # 25% of total RAM
effective_cache_size = 24GB               # Estimate of OS cache
work_mem = 64MB                          # Per sort/hash operation
maintenance_work_mem = 2GB               # For VACUUM, CREATE INDEX
wal_buffers = 256MB                       # WAL buffer size
checkpoint_completion_target = 0.9        # Spread checkpoint 90%
checkpoint_timeout = 30min                # Maximum time between checkpoints
min_wal_size = 4GB                        # Minimum WAL space
max_wal_size = 16GB                       # Maximum WAL space
random_page_cost = 1.1                    # Assume fast SSD storage
effective_io_concurrency = 400            # Concurrent I/O operations
max_connections = 500                     # Maximum concurrent connections
```

### Query Performance Settings

```sql
-- Enable query planning optimizations
SET enable_partitionwise_join = on;
SET enable_partitionwise_aggregate = on;
SET enable_parallel_hash = on;
SET enable_parallel_append = on;
SET enable_memoize = on;

-- Set appropriate work memory for complex queries
SET work_mem = '256MB';  -- For complex analytics

-- Optimize for specific agent workloads
-- Agent 7 (Analytics) - Complex queries
SET enable_parallel_hash = on;
SET max_parallel_workers_per_gather = 8;
SET parallel_tuple_cost = 0.1;

-- Agent 12 (Smart Contracts) - Fast lookups
SET enable_partitionwise_join = off;
SET enable_partitionwise_aggregate = off;
```

### WAL and Checkpoint Optimization

```sql
-- For high-write workloads (Agent 5 Market Maker)
ALTER SYSTEM SET wal_level = replica;
ALTER SYSTEM SET max_wal_senders = 10;
ALTER SYSTEM SET max_replication_slots = 10;
ALTER SYSTEM SET wal_compression = on;
ALTER SYSTEM SET checkpoint_timeout = '15min';
ALTER SYSTEM SET max_wal_size = '4GB';
ALTER SYSTEM SET min_wal_size = '1GB';

-- Archive configuration
ALTER SYSTEM SET archive_mode = on;
ALTER SYSTEM SET archive_command = 'cp %p /var/lib/postgresql/archive/%f';
ALTER SYSTEM SET archive_timeout = 1800;  -- 30 minutes

SELECT pg_reload_conf();
```

---

## 🐬 MySQL Optimization

### InnoDB Settings

#### Development
```ini
# my.cnf - Development
innodb_buffer_pool_size = 256M
innodb_log_file_size = 64M
innodb_log_buffer_size = 8M
innodb_flush_log_at_trx_commit = 2
innodb_flush_method = O_DIRECT
innodb_file_per_table = 1
innodb_open_files = 400
innodb_io_capacity = 200
max_connections = 100
query_cache_size = 32M
query_cache_type = 1
table_open_cache = 2000
sort_buffer_size = 2M
read_buffer_size = 2M
read_rnd_buffer_size = 8M
join_buffer_size = 2M
thread_cache_size = 50
tmp_table_size = 32M
max_heap_table_size = 32M
```

#### Production
```ini
# my.cnf - Production (Large Instance)
innodb_buffer_pool_size = 8G
innodb_log_file_size = 512M
innodb_log_buffer_size = 64M
innodb_flush_log_at_trx_commit = 1
innodb_flush_method = O_DIRECT
innodb_file_per_table = 1
innodb_open_files = 2000
innodb_io_capacity = 2000
innodb_io_capacity_max = 4000
innodb_read_io_threads = 8
innodb_write_io_threads = 8
max_connections = 500
query_cache_size = 128M
query_cache_type = 1
table_open_cache = 10000
sort_buffer_size = 8M
read_buffer_size = 4M
read_rnd_buffer_size = 8M
join_buffer_size = 4M
thread_cache_size = 100
tmp_table_size = 256M
max_heap_table_size = 256M
innodb_buffer_pool_instances = 8
innodb_thread_concurrency = 0
innodb_concurrency_tickets = 5000
```

### Query Cache Optimization

```sql
-- Enable query cache for read-heavy workloads
SET GLOBAL query_cache_type = ON;
SET GLOBAL query_cache_size = 134217728;  -- 128MB

-- Monitor query cache performance
SHOW STATUS LIKE 'Qcache%';

-- Clear query cache when needed
RESET QUERY CACHE;
```

---

## 🍃 MongoDB Optimization

### WiredTiger Settings

```yaml
# mongod.conf - Development
storage:
  dbPath: /var/lib/mongodb
  journal:
    enabled: true
  wiredTiger:
    engineConfig:
      cacheSizeGB: 1
      journalCompressor: snappy
      directoryForIndexes: false
    collectionConfig:
      blockCompressor: snappy
    indexConfig:
      prefixCompression: true

systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod.log

net:
  port: 27017
  bindIp: 127.0.0.1
  maxIncomingConnections: 100

processManagement:
  timeZoneInfo: /usr/share/zoneinfo

replication:
  replSetName: rs0

operationProfiling:
  slowOpThresholdMs: 100
  mode: slowOp
```

```yaml
# mongod.conf - Production (Large Instance)
storage:
  dbPath: /var/lib/mongodb
  journal:
    enabled: true
  wiredTiger:
    engineConfig:
      cacheSizeGB: 8
      journalCompressor: zstd
      directoryForIndexes: false
      maxCacheOverflowFileSizeGB: 2
    collectionConfig:
      blockCompressor: zstd
      indexConfig:
        prefixCompression: true

systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod.log

net:
  port: 27017
  bindIp: 0.0.0.0
  maxIncomingConnections: 1000
  compression:
    compressors: "zstd,snappy,zlib"

security:
  authorization: enabled
  keyFile: /etc/mongodb-keyfile

replication:
  replSetName: rs0

operationProfiling:
  slowOpThresholdMs: 50
  mode: slowOp

setParameter:
  wiredTigerCacheSizeGB: 8
```

---

## 🤖 Agent-Specific Optimizations

### Smart Contract Deployer (Agent 12)

```sql
-- Optimize for fast contract lookups
CREATE INDEX CONCURRENTLY idx_smart_contract_deployer_hash_lookup 
ON smart_contract_deployer(deployment_hash) 
WHERE deployment_hash IS NOT NULL;

-- Partition by blockchain network for better performance
CREATE TABLE smart_contract_deployer_partitioned (
    LIKE smart_contract_deployer INCLUDING ALL
) PARTITION BY LIST (blockchain_network);

-- Create partitions for major networks
CREATE TABLE scd_ethereum PARTITION OF smart_contract_deployer_partitioned
    FOR VALUES IN ('ethereum');
CREATE TABLE scd_polygon PARTITION OF smart_contract_deployer_partitioned
    FOR VALUES IN ('polygon');
CREATE TABLE scd_bsc PARTITION OF smart_contract_deployer_partitioned
    FOR VALUES IN ('bsc');
```

### Market Maker Orders (Agent 5)

```sql
-- Optimize for high-frequency trading
CREATE INDEX CONCURRENTLY idx_market_maker_orders_speed 
ON market_maker_orders(token_symbol, order_status, created_at DESC);

-- Partial index for active orders
CREATE INDEX CONCURRENTLY idx_market_maker_orders_active 
ON market_maker_orders(agent_id, created_at DESC)
WHERE order_status = 'active';

-- Composite index for common queries
CREATE INDEX CONCURRENTLY idx_market_maker_orders_composite 
ON market_maker_orders(agent_id, token_symbol, order_type, order_status);

-- Set specific memory for market maker operations
SET work_mem = '32MB';
SET enable_parallel_hash = on;
```

### Security Monitoring (Agent 18)

```sql
-- Optimize for real-time security queries
CREATE INDEX CONCURRENTLY idx_security_monitoring_realtime 
ON security_monitoring(created_at DESC, severity, event_type)
WHERE created_at > NOW() - INTERVAL '24 hours';

-- Index for IP-based queries
CREATE INDEX CONCURRENTLY idx_security_monitoring_ip 
ON security_monitoring(source_ip, created_at DESC);

-- Index for user-based security events
CREATE INDEX CONCURRENTLY idx_security_monitoring_user 
ON security_monitoring(affected_user_id, created_at DESC, severity);

-- Enable detailed logging for security events
ALTER SYSTEM SET log_statement = 'mod';
ALTER SYSTEM SET log_min_duration_statement = 0;  -- Log all queries
ALTER SYSTEM SET log_checkpoints = on;
ALTER SYSTEM SET log_lock_waits = on;
```

### AI Assistant Logs (Agent 20)

```sql
-- Optimize for session-based queries
CREATE INDEX CONCURRENTLY idx_ai_assistant_logs_session_performance 
ON ai_assistant_logs(session_id, created_at DESC, response_time_ms);

-- Index for user session tracking
CREATE INDEX CONCURRENTLY idx_ai_assistant_logs_user_sessions 
ON ai_assistant_logs(user_id, created_at DESC, intent_detected);

-- Performance monitoring index
CREATE INDEX CONCURRENTLY idx_ai_assistant_logs_performance 
ON ai_assistant_logs(created_at DESC, confidence_score, response_time_ms)
WHERE response_time_ms > 5000;  -- Slow queries

-- Enable compression for large logs
ALTER TABLE ai_assistant_logs SET (fillfactor = 90);
```

---

## 🔍 Query Optimization

### Universal Query Patterns

```sql
-- 1. Use proper JOIN types
EXPLAIN ANALYZE
SELECT s.contract_name, m.token_symbol, m.price
FROM smart_contract_deployer s
JOIN market_maker_orders m ON s.blockchain_network = m.exchange
WHERE s.deployment_status = 'SUCCESS'
ORDER BY m.created_at DESC
LIMIT 100;

-- 2. Use covering indexes
CREATE INDEX CONCURRENTLY idx_agent_covering_index 
ON smart_contract_deployer(deployment_status, created_at DESC, agent_id, contract_name, blockchain_network);

-- 3. Use partial indexes for specific conditions
CREATE INDEX CONCURRENTLY idx_notifications_unread 
ON real_time_notifications(user_id, created_at DESC)
WHERE is_read = false;

-- 4. Use expression indexes
CREATE INDEX CONCURRENTLY idx_token_economics_upper_symbol 
ON token_economics(UPPER(token_symbol));

-- 5. Use array indexes for JSONB data
CREATE INDEX CONCURRENTLY idx_preferred_assets_gin 
ON investment_advisor_profiles USING GIN (preferred_assets);
```

### Performance Analysis Queries

```sql
-- Find slow queries
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    min_time,
    max_time,
    stddev_time,
    rows
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 20;

-- Find unused indexes
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY schemaname, tablename, indexname;

-- Find table bloat
SELECT 
    schemaname,
    tablename,
    n_dead_tup,
    n_live_tup,
    ROUND(n_dead_tup::float / NULLIF(n_live_tup + n_dead_tup, 0) * 100, 2) AS dead_percent
FROM pg_stat_user_tables
WHERE n_dead_tup > 1000
ORDER BY dead_percent DESC;
```

---

## 📊 Index Strategy

### Index Types and Usage

```sql
-- 1. B-tree indexes (default)
CREATE INDEX idx_user_id ON real_time_notifications(user_id);

-- 2. Hash indexes (for exact equality)
CREATE INDEX idx_token_hash ON token_economics USING HASH (token_symbol);

-- 3. GIN indexes (for JSONB and arrays)
CREATE INDEX idx_metadata_gin ON analytics_insights USING GIN (insight_data);
CREATE INDEX idx_recommendations_gin ON investment_recommendations USING GIN (recommendation_data);

-- 4. GiST indexes (for geometric data)
CREATE INDEX idx_location_gist ON project_locations USING GIST (location);

-- 5. Partial indexes (conditional)
CREATE INDEX idx_active_users ON marketing_growth(user_id) 
WHERE status = 'ACTIVE';

-- 6. Expression indexes (functional)
CREATE INDEX idx_upper_name ON users ((UPPER(first_name || ' ' || last_name)));

-- 7. Unique indexes with conditions
CREATE UNIQUE INDEX idx_unique_active_token ON token_economics(token_symbol) 
WHERE status = 'ACTIVE';
```

### Index Maintenance

```sql
-- Regular index maintenance script
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN 
        SELECT 
            schemaname,
            tablename,
            indexname,
            idx_scan,
            idx_tup_read,
            idx_tup_fetch,
            n_tup_ins,
            n_tup_upd,
            n_tup_del
        FROM pg_stat_user_indexes s
        JOIN pg_stat_user_tables t ON s.relid = t.relid
        WHERE s.schemaname = 'public'
        ORDER BY s.idx_scan ASC, s.idx_tup_read DESC
    LOOP
        -- Log index usage statistics
        RAISE NOTICE 'Index: %.% (%) - Scans: %, Reads: %, Writes: % + updates: % + deletes: %',
            r.schemaname, r.tablename, r.indexname, 
            r.idx_scan, r.idx_tup_read,
            r.n_tup_ins, r.n_tup_upd, r.n_tup_del;
    END LOOP;
END $$;
```

---

## 🧠 Memory Management

### PostgreSQL Memory Tuning

```sql
-- Check current memory settings
SHOW shared_buffers;
SHOW work_mem;
SHOW maintenance_work_mem;
SHOW effective_cache_size;

-- Calculate optimal shared_buffers
-- Rule: 15-25% of total RAM on dedicated database server
-- Rule: 10-15% of total RAM on shared server

-- Set work_mem for different query types
SET work_mem = '4MB';  -- Small queries
SET work_mem = '64MB'; -- Large analytical queries
SET work_mem = '256MB'; -- Complex joins and sorts

-- For specific agents
-- Agent 7 (Analytics): Large work_mem for complex queries
-- Agent 12 (Smart Contracts): Moderate work_mem for lookups
-- Agent 5 (Market Maker): Small work_mem for simple filters
```

### Connection Memory Management

```sql
-- Connection memory allocation
-- max_connections * work_mem should not exceed available RAM

-- Check memory usage per connection
SELECT 
    pid,
    usename,
    application_name,
    client_addr,
    state,
    query_start,
    state_change,
    query
FROM pg_stat_activity
WHERE state = 'active'
ORDER BY query_start DESC;
```

---

## 🔄 Connection Pooling

### Optimal Pool Sizes

#### Development Environment
```javascript
// Connection pool configuration
{
  min: 2,
  max: 10,
  acquireTimeoutMillis: 30000,
  createTimeoutMillis: 30000,
  destroyTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  reapIntervalMillis: 1000,
  createRetryIntervalMillis: 200
}
```

#### Production Environment
```javascript
// Optimized for high load
{
  min: 10,
  max: 50,
  acquireTimeoutMillis: 30000,
  createTimeoutMillis: 30000,
  destroyTimeoutMillis: 5000,
  idleTimeoutMillis: 60000,
  reapIntervalMillis: 1000,
  createRetryIntervalMillis: 200,
  propagateCreateError: false,
  allowExitOnIdle: false
}
```

### Agent-Specific Pool Configuration

```javascript
// Different pools for different agent types
{
  "smart_contract_deployer": {
    "min": 5,
    "max": 15,
    "statement_timeout": 60000
  },
  "market_maker_orders": {
    "min": 10,
    "max": 30,
    "statement_timeout": 10000
  },
  "security_monitoring": {
    "min": 5,
    "max": 20,
    "statement_timeout": 5000
  },
  "ai_assistant_logs": {
    "min": 8,
    "max": 25,
    "statement_timeout": 15000
  }
}
```

---

## 📈 Monitoring Performance

### Key Performance Indicators (KPIs)

```sql
-- Database Health Metrics
SELECT 
    'Connections' as metric,
    count(*) as value,
    'current connections' as unit
FROM pg_stat_activity
UNION ALL
SELECT 
    'Cache Hit Ratio',
    ROUND(
        (sum(blks_hit) * 100.0 / sum(blks_hit + blks_read)), 2
    ) as value,
    'percentage' as unit
FROM pg_stat_database
WHERE datname = 'stockon_agents'
UNION ALL
SELECT 
    'Active Transactions',
    count(*) as value,
    'transactions' as unit
FROM pg_stat_activity
WHERE state = 'active'
UNION ALL
SELECT 
    'Lock Wait Time',
    ROUND(avg(wait_time/1000.0), 2) as value,
    'milliseconds' as unit
FROM pg_stat_activity
WHERE state = 'active' AND wait_event IS NOT NULL;
```

### Agent-Specific Metrics

```sql
-- Smart Contract Deployment Performance
SELECT 
    DATE_TRUNC('hour', created_at) as hour,
    COUNT(*) as deployments,
    COUNT(*) FILTER (WHERE deployment_status = 'SUCCESS') as successful,
    AVG(EXTRACT(EPOCH FROM updated_at - created_at)) as avg_duration_seconds
FROM smart_contract_deployer
WHERE created_at >= NOW() - INTERVAL '24 hours'
GROUP BY DATE_TRUNC('hour', created_at)
ORDER BY hour;

-- Market Maker Order Processing
SELECT 
    DATE_TRUNC('minute', created_at) as minute,
    COUNT(*) as orders,
    AVG(EXTRACT(EPOCH FROM updated_at - created_at)) as avg_processing_time,
    COUNT(DISTINCT token_symbol) as unique_tokens
FROM market_maker_orders
WHERE created_at >= NOW() - INTERVAL '1 hour'
GROUP BY DATE_TRUNC('minute', created_at)
ORDER BY minute;

-- Security Event Analysis
SELECT 
    severity,
    event_type,
    COUNT(*) as event_count,
    COUNT(*) FILTER (WHERE resolved = false) as unresolved_count,
    AVG(EXTRACT(EPOCH FROM COALESCE(resolved_at, NOW()) - created_at)) as avg_resolution_time
FROM security_monitoring
WHERE created_at >= NOW() - INTERVAL '24 hours'
GROUP BY severity, event_type
ORDER BY severity, event_count DESC;
```

---

## 🛠️ Troubleshooting

### Common Performance Issues

#### 1. Slow Queries
```sql
-- Find slow queries
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows,
    100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
FROM pg_stat_statements
WHERE mean_time > 1000  -- Queries slower than 1 second
ORDER BY mean_time DESC
LIMIT 10;

-- Get query plan
EXPLAIN (ANALYZE, BUFFERS, VERBOSE) 
SELECT * FROM smart_contract_deployer 
WHERE deployment_status = 'SUCCESS' 
AND created_at >= NOW() - INTERVAL '1 day';
```

#### 2. High Connection Count
```sql
-- Check connection sources
SELECT 
    client_addr,
    application_name,
    count(*) as connection_count
FROM pg_stat_activity
GROUP BY client_addr, application_name
ORDER BY connection_count DESC
LIMIT 10;

-- Kill idle connections
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE state = 'idle' 
AND state_change < NOW() - INTERVAL '1 hour';
```

#### 3. Lock Wait Issues
```sql
-- Find blocked queries
SELECT 
    blocked_locks.pid AS blocked_pid,
    blocked_activity.usename AS blocked_user,
    blocking_locks.pid AS blocking_pid,
    blocking_activity.usename AS blocking_user,
    blocked_activity.query AS blocked_statement,
    blocking_activity.query AS current_statement_in_blocking_process
FROM pg_catalog.pg_locks blocked_locks
JOIN pg_catalog.pg_stat_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid
JOIN pg_catalog.pg_locks blocking_locks ON blocking_locks.locktype = blocked_locks.locktype
JOIN pg_catalog.pg_stat_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid
WHERE NOT blocked_locks.granted
AND blocking_locks.granted;
```

#### 4. Disk Space Issues
```sql
-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
    pg_total_relation_size(schemaname||'.'||tablename) as size_bytes
FROM pg_tables
WHERE schemaname NOT IN ('information_schema', 'pg_catalog')
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
LIMIT 20;

-- Check index sizes
SELECT 
    schemaname,
    tablename,
    indexname,
    pg_size_pretty(pg_relation_size(indexrelid)) as size
FROM pg_stat_user_indexes
ORDER BY pg_relation_size(indexrelid) DESC
LIMIT 20;
```

### Performance Tuning Checklist

- [ ] **Memory Settings**: Adjust `shared_buffers`, `work_mem`, `maintenance_work_mem`
- [ ] **Connection Limits**: Set appropriate `max_connections`
- [ ] **Index Strategy**: Create covering indexes, remove unused indexes
- [ ] **Query Optimization**: Use proper JOINs, avoid SELECT *
- [ ] **VACUUM/ANALYZE**: Schedule regular maintenance
- [ ] **WAL Configuration**: Optimize for workload type
- [ ] **Monitoring**: Set up alerting for key metrics
- [ ] **Partitioning**: Consider partitioning large tables
- [ ] **Connection Pooling**: Use appropriate pool sizes
- [ ] **Hardware**: Ensure adequate CPU, RAM, and SSD storage

### Emergency Performance Procedures

```bash
#!/bin/bash
# Emergency performance recovery script

echo "Emergency Performance Recovery Started"

# 1. Kill long-running queries
echo "Terminating long-running queries..."
psql -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'active' AND query_start < NOW() - INTERVAL '5 minutes';"

# 2. Clear connection pool
echo "Resetting connection pools..."
# Add pool reset commands here

# 3. Force checkpoint
echo "Forcing checkpoint..."
psql -c "CHECKPOINT;"

# 4. Update statistics
echo "Updating table statistics..."
psql -c "ANALYZE;"

# 5. Clear cache if needed
echo "Clearing query cache if applicable..."
# Add cache clear commands here

echo "Emergency recovery completed"
```

This performance tuning guide provides comprehensive optimization strategies for the multi-agent database system. Regular monitoring and maintenance based on these guidelines will ensure optimal performance across all agent workloads.