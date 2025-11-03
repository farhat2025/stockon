# Database Configuration Templates

This directory contains configuration templates for different database systems and environments.

## 📁 File Structure

```
configs/
├── postgresql.conf.template          # PostgreSQL configuration
├── mysql.cnf.template               # MySQL configuration
├── mongodb.conf.template            # MongoDB configuration
├── performance-tuning.md            # Performance optimization guide
├── environment-variables.md         # Environment configuration
└── ssl-configuration.md             # SSL/TLS setup guide
```

## 🚀 Quick Start

1. Copy the appropriate template for your database system
2. Modify the configuration based on your environment
3. Apply the configuration to your database server
4. Restart the database service

## ⚙️ Configuration Types

### PostgreSQL Templates

#### Development Environment
- **Memory Settings**: Conservative allocation
- **Connection Limits**: Low concurrent connections
- **Performance Settings**: Development-friendly
- **Logging**: Verbose for debugging

#### Staging Environment
- **Memory Settings**: Medium allocation
- **Connection Limits**: Moderate concurrent connections
- **Performance Settings**: Optimized for testing
- **Logging**: Informational level

#### Production Environment
- **Memory Settings**: High allocation for production workloads
- **Connection Limits**: High concurrent connections
- **Performance Settings**: Fully optimized
- **Logging**: Minimal with monitoring integration

### MySQL Templates

#### InnoDB Configuration
- **Buffer Pool**: Optimized for memory allocation
- **Log Files**: Sized for workload
- **Connection Settings**: Connection pooling enabled
- **Query Cache**: Configured based on use case

#### Replication Configuration
- **Master-Slave**: Semi-synchronous replication
- **Group Replication**: Multi-master setup
- **GTID Mode**: Enabled for easier management

### MongoDB Templates

#### WiredTiger Configuration
- **Cache Size**: Optimized for available RAM
- **Compression**: Enabled for storage efficiency
- **Journal Settings**: Configured for durability

#### Replica Set Configuration
- **Election Settings**: Optimized for failover
- **Read Preferences**: Configured for load distribution
- **Write Concerns**: Set for data consistency

## 🔧 Customization Guide

### Memory Allocation

Calculate optimal memory settings:

```bash
# PostgreSQL shared_buffers (25% of total RAM on dedicated DB server)
total_ram=$(free -g | awk '/^Mem:/{print $2}')
shared_buffers=$(echo "$total_ram * 0.25" | bc | cut -d. -f1)
echo "Recommended shared_buffers: ${shared_buffers}GB"

# MySQL innodb_buffer_pool_size (50-70% of total RAM)
innodb_buffer_pool=$(echo "$total_ram * 0.6" | bc | cut -d. -f1)
echo "Recommended innodb_buffer_pool_size: ${innodb_buffer_pool}GB"

# MongoDB wiredTiger cache (50% of RAM minus 1GB for other uses)
mongo_cache=$(echo "$total_ram * 0.5" | bc | cut -d. -f1)
echo "Recommended wiredTiger cache size: ${mongo_cache}GB"
```

### Connection Pooling

Configure connection pools based on expected load:

```javascript
// Development: Small pool
{
  min: 2,
  max: 10
}

// Production: Large pool
{
  min: 10,
  max: 100
}

// High Load: Very large pool
{
  min: 20,
  max: 200
}
```

## 📊 Performance Tuning

### Query Performance

1. **Enable Query Statistics**
   - PostgreSQL: `track_activities`, `track_counts`
   - MySQL: `performance_schema`
   - MongoDB: `profiling`

2. **Optimize Indexes**
   - Create covering indexes
   - Remove unused indexes
   - Use partial indexes for specific queries

3. **Tune Memory Settings**
   - Work memory for complex queries
   - Sort buffer sizes
   - Join buffer allocations

### Monitoring Integration

Configure logging for monitoring systems:

```ini
# PostgreSQL
log_destination = 'stderr,csvlog'
logging_collector = on
log_min_duration_statement = 1000  # Log queries > 1 second

# MySQL
log_queries_not_using_indexes = 1
slow_query_log = 1
slow_query_log_file = /var/log/mysql/mysql-slow.log
long_query_time = 2

# MongoDB
profile = 2
slowms = 100
slowOpThresholdMs = 50
```

## 🔒 Security Configuration

### SSL/TLS Setup

1. **Generate Certificates**
   ```bash
   # Generate private key
   openssl genrsa -out server.key 2048
   
   # Generate certificate signing request
   openssl req -new -key server.key -out server.csr
   
   # Generate self-signed certificate (for development)
   openssl x509 -req -days 365 -in server.csr -signkey server.key -out server.crt
   ```

2. **Configure SSL in Database**
   ```ini
   # PostgreSQL
   ssl = on
   ssl_cert_file = 'server.crt'
   ssl_key_file = 'server.key'
   
   # MySQL
   ssl-ca = ca-cert.pem
   ssl-cert = server-cert.pem
   ssl-key = server-key.pem
   
   # MongoDB
   net:
     ssl:
       mode: requireSSL
       PEMKeyFile: /etc/ssl/mongodb.pem
   ```

### Authentication

Configure secure authentication:

```sql
-- PostgreSQL: Use SCRAM-SHA-256
CREATE USER app_user WITH ENCRYPTED PASSWORD 'secure_password';

-- MySQL: Use strong authentication
CREATE USER 'app_user'@'%' IDENTIFIED WITH mysql_native_password BY 'secure_password';

-- MongoDB: Use SCRAM-SHA-256
db.createUser({
  user: "app_user",
  pwd: "secure_password",
  roles: [{ role: "readWrite", db: "stockon_agents" }]
});
```

## 🔧 Maintenance Configuration

### Automated Maintenance

Configure automated maintenance tasks:

```bash
# PostgreSQL: Autovacuum settings
autovacuum = on
autovacuum_max_workers = 3
autovacuum_naptime = 1min
autovacuum_vacuum_threshold = 50
autovacuum_analyze_threshold = 50
autovacuum_vacuum_scale_factor = 0.2
autovacuum_analyze_scale_factor = 0.1

# MySQL: Automatic optimization
innodb_buffer_pool_dump_at_shutdown = ON
innodb_buffer_pool_load_at_startup = ON
innodb_file_per_table = ON
innodb_flush_log_at_trx_commit = 2

# MongoDB: Automatic compaction
storage:
  wiredTiger:
    collectionConfig:
      blockCompressor: snappy
```

### Backup Configuration

Configure backup settings:

```bash
# PostgreSQL: WAL archiving
wal_level = replica
archive_mode = on
archive_command = 'cp %p /backup/archive/%f'
archive_timeout = 1800  # Archive every 30 minutes

# MySQL: Binary log configuration
log-bin = mysql-bin
expire_logs_days = 7
max_binlog_size = 100M

# MongoDB: Oplog sizing
replication:
  oplogSizeMB: 10240  # 10GB oplog
```

## 🧪 Testing Configuration

### Performance Testing

Configure for load testing:

```ini
# Enable performance testing features
# PostgreSQL
shared_preload_libraries = 'pg_stat_statements'

# MySQL
performance_schema = ON
performance_schema_max_table_instances = 500

# MongoDB
operationProfiling:
  mode: slowOp
  slowOpThresholdMs: 50
```

### Monitoring Integration

Configure for monitoring tools:

```yaml
# Prometheus exporters
scrape_configs:
  - job_name: 'postgresql'
    static_configs:
      - targets: ['localhost:9187']
    
  - job_name: 'mysql'
    static_configs:
      - targets: ['localhost:9104']
    
  - job_name: 'mongodb'
    static_configs:
      - targets: ['localhost:9216']
```

## 📝 Configuration Validation

### Syntax Validation

Validate configuration syntax:

```bash
# PostgreSQL
postgres --check-config

# MySQL
mysqld --validate-config

# MongoDB
mongod --config /etc/mongod.conf --validate
```

### Performance Testing

Test configuration with realistic load:

```bash
# PostgreSQL: pgbench
pgbench -h localhost -U postgres -d stockon_agents -c 10 -j 2 -T 300

# MySQL: sysbench
sysbench oltp_read_write --mysql-host=localhost --mysql-user=test --mysql-password=test --mysql-db=test --tables=1 --table-size=10000 run

# MongoDB: mongoperf
mongoperf --config /path/to/mongoperf.conf
```

## 📚 Best Practices

1. **Version Control**: Store configurations in version control
2. **Documentation**: Document all changes and rationale
3. **Testing**: Test configurations in development first
4. **Monitoring**: Monitor performance after configuration changes
5. **Backup**: Always backup before making changes
6. **Rollback**: Have a rollback plan ready

## 🆘 Troubleshooting

### Common Issues

#### Connection Timeouts
- Increase `connection_timeout` settings
- Check network connectivity
- Verify firewall rules

#### Memory Issues
- Adjust memory allocation settings
- Monitor memory usage
- Optimize queries

#### Slow Performance
- Check index usage
- Analyze query plans
- Tune memory settings

### Getting Help

1. Check database logs
2. Review monitoring dashboards
3. Consult documentation
4. Contact database team

This configuration templates guide provides production-ready configurations for the multi-agent database system across PostgreSQL, MySQL, and MongoDB platforms.