#!/bin/bash

# Connection Pool Setup Script for Multi-Agent Database System
# Supports PostgreSQL, MySQL, and MongoDB connection pooling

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
POOL_SIZE="${POOL_SIZE:-20}"
MIN_POOL_SIZE="${MIN_POOL_SIZE:-5}"
MAX_CLIENT_CONN="${MAX_CLIENT_CONN:-100}"

echo -e "${BLUE}=== Connection Pool Setup for $DB_TYPE ===${NC}"

# Create connection pool configurations directory
mkdir -p "$SCRIPT_DIR/pool-configs"

case "$DB_TYPE" in
    "postgresql"|"postgres")
        echo -e "${YELLOW}Setting up PostgreSQL connection pool...${NC}"
        setup_postgresql_pool
        ;;
    "mysql")
        echo -e "${YELLOW}Setting up MySQL connection pool...${NC}"
        setup_mysql_pool
        ;;
    "mongodb")
        echo -e "${YELLOW}Setting up MongoDB connection pool...${NC}"
        setup_mongodb_pool
        ;;
    *)
        echo -e "${RED}ERROR: Unsupported database type: $DB_TYPE${NC}"
        exit 1
        ;;
esac

setup_postgresql_pool() {
    # PostgreSQL Connection Pool Configuration
    cat > "$SCRIPT_DIR/pool-configs/postgresql-pool.json" << EOF
{
  "pool": {
    "min": $MIN_POOL_SIZE,
    "max": $POOL_SIZE,
    "acquireTimeoutMillis": 30000,
    "createTimeoutMillis": 30000,
    "destroyTimeoutMillis": 5000,
    "idleTimeoutMillis": 30000,
    "reapIntervalMillis": 1000,
    "createRetryIntervalMillis": 200,
    "propagateCreateError": false,
    "allowExitOnIdle": false
  },
  "database": {
    "host": "$DB_HOST",
    "port": $DB_PORT,
    "database": "$DB_NAME",
    "user": "$DB_USER",
    "password": "$DB_PASSWORD",
    "ssl": false
  },
  "performance": {
    "statement_timeout": 30000,
    "lock_timeout": 10000,
    "idle_in_transaction_session_timeout": 60000,
    "log_min_duration_statement": 1000
  },
  "monitoring": {
    "enabled": true,
    "log_pool_events": true,
    "log_slow_queries": true,
    "slow_query_threshold": 2000
  },
  "agent_optimization": {
    "smart_contract_deployer": {
      "pool_size": 10,
      "statement_timeout": 60000,
      "work_mem": "32MB"
    },
    "market_maker_orders": {
      "pool_size": 25,
      "statement_timeout": 10000,
      "work_mem": "16MB"
    },
    "security_monitoring": {
      "pool_size": 15,
      "statement_timeout": 5000,
      "log_level": "debug"
    },
    "ai_assistant_logs": {
      "pool_size": 20,
      "statement_timeout": 15000,
      "enable_partition_wise": true
    }
  }
}
EOF

    # Node.js pg-pool configuration
    cat > "$SCRIPT_DIR/pool-configs/pg-pool.js" << 'EOF'
const { Pool } = require('pg');

// PostgreSQL Connection Pool Configuration
class PostgreSQLPoolManager {
    constructor(config) {
        this.config = config;
        this.pools = new Map();
        this.initializePools();
    }

    initializePools() {
        const agentConfigs = this.config.agent_optimization;
        
        Object.entries(agentConfigs).forEach(([agent, config]) => {
            const pool = new Pool({
                host: this.config.database.host,
                port: this.config.database.port,
                database: this.config.database.database,
                user: this.config.database.user,
                password: this.config.database.password,
                ssl: this.config.database.ssl,
                min: config.pool_size || this.config.pool.min,
                max: config.pool_size || this.config.pool.max,
                idleTimeoutMillis: this.config.pool.idleTimeoutMillis,
                connectionTimeoutMillis: this.config.pool.acquireTimeoutMillis,
                statement_timeout: config.statement_timeout || this.config.performance.statement_timeout,
                query_timeout: config.statement_timeout || this.config.performance.statement_timeout,
                application_name: `agent_${agent}`,
                // Enable SSL in production
                ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
            });

            // Pool event listeners
            pool.on('connect', (client) => {
                if (this.config.monitoring.log_pool_events) {
                    console.log(`New client connected for ${agent}`);
                }
                
                // Set session variables for optimization
                client.query('SET work_mem = $1', [config.work_mem || '16MB']);
                client.query('SET log_min_duration_statement = $1', [this.config.performance.log_min_duration_statement]);
            });

            pool.on('error', (err, client) => {
                console.error(`Unexpected error on ${agent} pool`, err);
            });

            pool.on('remove', (client) => {
                if (this.config.monitoring.log_pool_events) {
                    console.log(`Client removed from ${agent} pool`);
                }
            });

            this.pools.set(agent, pool);
        });

        // Default pool for general queries
        this.defaultPool = new Pool({
            host: this.config.database.host,
            port: this.config.database.port,
            database: this.config.database.database,
            user: this.config.database.user,
            password: this.config.database.password,
            ssl: this.config.database.ssl,
            min: this.config.pool.min,
            max: this.config.pool.max,
            idleTimeoutMillis: this.config.pool.idleTimeoutMillis,
            application_name: 'default_pool'
        });
    }

    getPool(agent = 'default') {
        return this.pools.get(agent) || this.defaultPool;
    }

    async query(text, params, agent = 'default') {
        const pool = this.getPool(agent);
        const start = Date.now();
        
        try {
            const result = await pool.query(text, params);
            const duration = Date.now() - start;
            
            if (this.config.monitoring.log_slow_queries && 
                duration > this.config.monitoring.slow_query_threshold) {
                console.log(`Slow query detected on ${agent}: ${duration}ms`, { 
                    query: text.substring(0, 100), 
                    duration, 
                    rows: result.rowCount 
                });
            }
            
            return result;
        } catch (error) {
            console.error(`Query error on ${agent}:`, error);
            throw error;
        }
    }

    async close() {
        const closePromises = Array.from(this.pools.values()).map(pool => pool.end());
        closePromises.push(this.defaultPool.end());
        await Promise.all(closePromises);
        console.log('All connection pools closed');
    }

    // Health check method
    async healthCheck() {
        const results = {};
        
        for (const [agent, pool] of this.pools.entries()) {
            try {
                const client = await pool.connect();
                await client.query('SELECT 1');
                client.release();
                results[agent] = { status: 'healthy', poolSize: pool.totalCount };
            } catch (error) {
                results[agent] = { status: 'unhealthy', error: error.message };
            }
        }
        
        return results;
    }
}

module.exports = PostgreSQLPoolManager;
EOF

    # Python psycopg2 pool configuration
    cat > "$SCRIPT_DIR/pool-configs/pg-pool.py" << 'EOF'
import os
import json
import asyncio
import asyncpg
from asyncpg.pool import Pool
from typing import Dict, Any
import logging

class PostgreSQLPoolManager:
    def __init__(self, config_path: str = "pool-configs/postgresql-pool.json"):
        with open(config_path, 'r') as f:
            self.config = json.load(f)
        
        self.pools: Dict[str, Pool] = {}
        self.default_pool = None
        
    async def initialize_pools(self):
        """Initialize connection pools for all agents"""
        agent_configs = self.config['agent_optimization']
        
        for agent, config in agent_configs.items():
            pool = await asyncpg.create_pool(
                host=self.config['database']['host'],
                port=self.config['database']['port'],
                user=self.config['database']['user'],
                password=self.config['database']['password'],
                database=self.config['database']['database'],
                min_size=config.get('pool_size', self.config['pool']['min']),
                max_size=config.get('pool_size', self.config['pool']['max']),
                command_timeout=config.get('statement_timeout', self.config['performance']['statement_timeout']),
                server_settings={
                    'application_name': f'agent_{agent}',
                    'work_mem': config.get('work_mem', '16MB'),
                    'log_min_duration_statement': str(self.config['performance']['log_min_duration_statement'])
                }
            )
            self.pools[agent] = pool
            
        # Default pool for general queries
        self.default_pool = await asyncpg.create_pool(
            host=self.config['database']['host'],
            port=self.config['database']['port'],
            user=self.config['database']['user'],
            password=self.config['database']['password'],
            database=self.config['database']['database'],
            min_size=self.config['pool']['min'],
            max_size=self.config['pool']['max'],
            server_settings={
                'application_name': 'default_pool'
            }
        )
    
    def get_pool(self, agent: str = 'default'):
        """Get connection pool for specific agent"""
        return self.pools.get(agent, self.default_pool)
    
    async def execute_query(self, query: str, *args, agent: str = 'default'):
        """Execute query with performance monitoring"""
        pool = self.get_pool(agent)
        start_time = asyncio.get_event_loop().time()
        
        try:
            async with pool.acquire() as connection:
                result = await connection.fetch(query, *args)
                duration = asyncio.get_event_loop().time() - start_time
                
                if self.config['monitoring']['log_slow_queries'] and \
                   duration * 1000 > self.config['monitoring']['slow_query_threshold']:
                    logging.warning(f"Slow query on {agent}: {duration:.2f}s - {query[:100]}")
                
                return result
        except Exception as e:
            logging.error(f"Query error on {agent}: {e}")
            raise
    
    async def health_check(self) -> Dict[str, Any]:
        """Perform health check on all pools"""
        results = {}
        
        for agent, pool in self.pools.items():
            try:
                async with pool.acquire() as conn:
                    await conn.fetchval('SELECT 1')
                results[agent] = {
                    'status': 'healthy',
                    'pool_size': pool.get_size(),
                    'free_size': pool.get_free_size()
                }
            except Exception as e:
                results[agent] = {
                    'status': 'unhealthy',
                    'error': str(e)
                }
        
        return results
    
    async def close_all(self):
        """Close all connection pools"""
        close_tasks = []
        
        for pool in self.pools.values():
            close_tasks.append(pool.close())
        
        if self.default_pool:
            close_tasks.append(self.default_pool.close())
        
        await asyncio.gather(*close_tasks, return_exceptions=True)
        print("All connection pools closed")

# Usage example:
# async def main():
#     pool_manager = PostgreSQLPoolManager()
#     await pool_manager.initialize_pools()
#     
#     # Execute agent-specific query
#     result = await pool_manager.execute_query(
#         "SELECT * FROM smart_contract_deployer WHERE agent_id = 12",
#         agent='smart_contract_deployer'
#     )
#     
#     # Health check
#     health = await pool_manager.health_check()
#     print(health)
#     
#     await pool_manager.close_all()

if __name__ == "__main__":
    asyncio.run(main())
EOF

    echo -e "${GREEN}✅ PostgreSQL connection pool configuration created${NC}"
}

setup_mysql_pool() {
    # MySQL Connection Pool Configuration
    cat > "$SCRIPT_DIR/pool-configs/mysql-pool.js" << 'EOF'
const mysql = require('mysql2/promise');

// MySQL Connection Pool Configuration
class MySQLPoolManager {
    constructor(config) {
        this.config = config;
        this.pools = new Map();
        this.initializePools();
    }

    initializePools() {
        const agentConfigs = this.config.agent_optimization;
        
        Object.entries(agentConfigs).forEach(([agent, config]) => {
            const pool = mysql.createPool({
                host: this.config.database.host,
                port: this.config.database.port,
                user: this.config.database.user,
                password: this.config.database.password,
                database: this.config.database.database,
                connectionLimit: config.pool_size || this.config.pool.max,
                acquireTimeout: this.config.pool.acquireTimeoutMillis,
                timeout: this.config.pool.idleTimeoutMillis,
                reconnect: true,
                charset: 'utf8mb4',
                // Enable SSL in production
                ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
            });

            this.pools.set(agent, pool);
        });

        // Default pool
        this.defaultPool = mysql.createPool({
            host: this.config.database.host,
            port: this.config.database.port,
            user: this.config.database.user,
            password: this.config.database.password,
            database: this.config.database.database,
            connectionLimit: this.config.pool.max,
            acquireTimeout: this.config.pool.acquireTimeoutMillis,
            timeout: this.config.pool.idleTimeoutMillis,
            reconnect: true,
            charset: 'utf8mb4'
        });
    }

    getPool(agent = 'default') {
        return this.pools.get(agent) || this.defaultPool;
    }

    async query(sql, params = [], agent = 'default') {
        const pool = this.getPool(agent);
        const start = Date.now();
        
        try {
            const [rows, fields] = await pool.execute(sql, params);
            const duration = Date.now() - start;
            
            if (this.config.monitoring.log_slow_queries && 
                duration > this.config.monitoring.slow_query_threshold) {
                console.log(`Slow query detected on ${agent}: ${duration}ms`, { 
                    query: sql.substring(0, 100), 
                    duration, 
                    rows: rows.length 
                });
            }
            
            return { rows, fields };
        } catch (error) {
            console.error(`Query error on ${agent}:`, error);
            throw error;
        }
    }

    async close() {
        const closePromises = Array.from(this.pools.values()).map(pool => pool.end());
        closePromises.push(this.defaultPool.end());
        await Promise.all(closePromises);
        console.log('All MySQL connection pools closed');
    }
}

module.exports = MySQLPoolManager;
EOF

    echo -e "${GREEN}✅ MySQL connection pool configuration created${NC}"
}

setup_mongodb_pool() {
    # MongoDB Connection Pool Configuration
    cat > "$SCRIPT_DIR/pool-configs/mongodb-pool.js" << 'EOF'
const { MongoClient } = require('mongodb');

// MongoDB Connection Pool Configuration
class MongoDBPoolManager {
    constructor(config) {
        this.config = config;
        this.clients = new Map();
        this.defaultClient = null;
        this.initializePools();
    }

    initializePools() {
        const agentConfigs = this.config.agent_optimization;
        
        Object.entries(agentConfigs).forEach(([agent, config]) => {
            const client = new MongoClient(this.config.database.connection_string, {
                maxPoolSize: config.pool_size || this.config.pool.max,
                minPoolSize: config.pool_size || this.config.pool.min,
                maxIdleTimeMS: this.config.pool.idleTimeoutMillis,
                serverSelectionTimeoutMS: this.config.pool.acquireTimeoutMillis,
                socketTimeoutMS: this.config.pool.idleTimeoutMillis,
                retryWrites: true,
                retryReads: true,
                // Enable SSL in production
                ssl: process.env.NODE_ENV === 'production',
                sslValidate: process.env.NODE_ENV === 'production'
            });

            this.clients.set(agent, client);
        });

        // Default client
        this.defaultClient = new MongoClient(this.config.database.connection_string, {
            maxPoolSize: this.config.pool.max,
            minPoolSize: this.config.pool.min,
            maxIdleTimeMS: this.config.pool.idleTimeoutMillis,
            serverSelectionTimeoutMS: this.config.pool.acquireTimeoutMillis,
            socketTimeoutMS: this.config.pool.idleTimeoutMillis
        });
    }

    getClient(agent = 'default') {
        return this.clients.get(agent) || this.defaultClient;
    }

    async getDatabase(agent = 'default', dbName = null) {
        const client = this.getClient(agent);
        if (!client.topology.isConnected()) {
            await client.connect();
        }
        return client.db(dbName || this.config.database.database);
    }

    async query(collectionName, query = {}, options = {}, agent = 'default') {
        const db = await this.getDatabase(agent);
        const collection = db.collection(collectionName);
        const start = Date.now();
        
        try {
            const cursor = collection.find(query, options);
            const results = await cursor.toArray();
            const duration = Date.now() - start;
            
            if (this.config.monitoring.log_slow_queries && 
                duration > this.config.monitoring.slow_query_threshold) {
                console.log(`Slow query detected on ${agent}: ${duration}ms`, { 
                    collection: collectionName, 
                    query: JSON.stringify(query).substring(0, 100), 
                    duration, 
                    results: results.length 
                });
            }
            
            return results;
        } catch (error) {
            console.error(`Query error on ${agent}:`, error);
            throw error;
        }
    }

    async healthCheck() {
        const results = {};
        
        for (const [agent, client] of this.clients.entries()) {
            try {
                await client.db().admin().ping();
                results[agent] = { status: 'healthy' };
            } catch (error) {
                results[agent] = { status: 'unhealthy', error: error.message };
            }
        }
        
        return results;
    }

    async close() {
        const closePromises = Array.from(this.clients.values()).map(client => client.close());
        if (this.defaultClient) {
            closePromises.push(this.defaultClient.close());
        }
        await Promise.all(closePromises);
        console.log('All MongoDB connection pools closed');
    }
}

module.exports = MongoDBPoolManager;
EOF

    # MongoDB connection string template
    cat > "$SCRIPT_DIR/pool-configs/mongodb-connection-string.txt" << EOF
mongodb://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME?maxPoolSize=$POOL_SIZE&minPoolSize=$MIN_POOL_SIZE&maxIdleTimeMS=30000&serverSelectionTimeoutMS=30000
EOF

    echo -e "${GREEN}✅ MongoDB connection pool configuration created${NC}"
}

# Create environment-specific configurations
echo -e "${YELLOW}Creating environment-specific configurations...${NC}"

# Development environment
cat > "$SCRIPT_DIR/pool-configs/.env.development" << EOF
# Development Database Pool Configuration
DB_TYPE=$DB_TYPE
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD
POOL_SIZE=10
MIN_POOL_SIZE=2
MAX_CLIENT_CONN=50
NODE_ENV=development
LOG_LEVEL=debug
EOF

# Production environment
cat > "$SCRIPT_DIR/pool-configs/.env.production" << EOF
# Production Database Pool Configuration
DB_TYPE=$DB_TYPE
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD
POOL_SIZE=50
MIN_POOL_SIZE=10
MAX_CLIENT_CONN=200
NODE_ENV=production
LOG_LEVEL=warn
SSL_ENABLED=true
EOF

# Create health check script
cat > "$SCRIPT_DIR/pool-configs/health-check.js" << 'EOF'
#!/usr/bin/env node

const PostgreSQLPoolManager = require('./pg-pool.js');
const MySQLPoolManager = require('./mysql-pool.js');
const MongoDBPoolManager = require('./mongodb-pool.js');
const fs = require('fs');

async function healthCheck() {
    console.log('🔍 Running database pool health check...\n');
    
    try {
        // Load configuration
        const config = JSON.parse(fs.readFileSync('./pool-configs/postgresql-pool.json', 'utf8'));
        
        // Initialize pool managers
        const pgManager = new PostgreSQLPoolManager(config);
        const mySqlManager = new MySQLPoolManager(config);
        const mongoManager = new MongoDBPoolManager({
            database: {
                connection_string: process.env.MONGODB_CONNECTION_STRING || 'mongodb://localhost:27017/stockon_agents'
            },
            pool: config.pool,
            agent_optimization: config.agent_optimization,
            monitoring: config.monitoring
        });

        // Perform health checks
        const checks = [
            { name: 'PostgreSQL', manager: pgManager, method: 'healthCheck' },
            { name: 'MySQL', manager: mySqlManager, method: 'healthCheck' },
            { name: 'MongoDB', manager: mongoManager, method: 'healthCheck' }
        ];

        for (const check of checks) {
            try {
                console.log(`📊 ${check.name} Health Check:`);
                const result = await check.manager[check.method]();
                
                Object.entries(result).forEach(([agent, status]) => {
                    const icon = status.status === 'healthy' ? '✅' : '❌';
                    console.log(`  ${icon} ${agent}: ${status.status}`);
                    if (status.poolSize) {
                        console.log(`     Pool Size: ${status.poolSize}`);
                    }
                    if (status.error) {
                        console.log(`     Error: ${status.error}`);
                    }
                });
            } catch (error) {
                console.log(`❌ ${check.name}: Health check failed - ${error.message}`);
            }
            console.log('');
        }

        // Cleanup
        await Promise.allSettled([
            pgManager.close(),
            mySqlManager.close(),
            mongoManager.close()
        ]);

        console.log('✅ Health check completed');
        
    } catch (error) {
        console.error('❌ Health check failed:', error);
        process.exit(1);
    }
}

healthCheck();
EOF

chmod +x "$SCRIPT_DIR/pool-configs/health-check.js"

echo -e "${GREEN}✅ Connection pool setup completed!${NC}"
echo -e "\n${BLUE}Files created:${NC}"
echo -e "• $SCRIPT_DIR/pool-configs/"
echo -e "• Configuration files for all database types"
echo -e "• Health check script"
echo -e "• Environment-specific configs"

echo -e "\n${BLUE}Next steps:${NC}"
echo -e "1. Update database credentials in config files"
echo -e "2. Test connection pools: node pool-configs/health-check.js"
echo -e "3. Integrate with your application"
echo -e "4. Monitor pool metrics in production"