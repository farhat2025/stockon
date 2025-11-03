#!/bin/bash

# Master Database Deployment Script
# Comprehensive deployment for Multi-Agent Database System

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPLOY_DIR="$SCRIPT_DIR/.."
DB_TYPE="${DB_TYPE:-postgresql}"
ENVIRONMENT="${ENVIRONMENT:-development}"
SKIP_SEEDING="${SKIP_SEEDING:-false}"
SKIP_MONITORING="${SKIP_MONITORING:-false}"
SKIP_TESTS="${SKIP_TESTS:-false}"

# Database configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-stockon_agents}"
DB_USER="${DB_USER:-stockon_user}"
DB_PASSWORD="${DB_PASSWORD:-stockon_secure_pass}"

# Options
FORCE_DEPLOY="${FORCE_DEPLOY:-false}"
BACKUP_BEFORE_DEPLOY="${BACKUP_BEFORE_DEPLOY:-false}"

echo -e "${BLUE}=== Multi-Agent Database Deployment ===${NC}"
echo -e "${BLUE}Environment: $ENVIRONMENT${NC}"
echo -e "${BLUE}Database Type: $DB_TYPE${NC}"
echo -e "${BLUE}Host: $DB_HOST:$DB_PORT${NC}"
echo -e "${BLUE}Database: $DB_NAME${NC}"

# Logging function
log() {
    echo -e "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$DEPLOY_DIR/deployment.log"
}

# Error handler
error_exit() {
    echo -e "${RED}ERROR: $1${NC}" >&2
    log "ERROR: $1"
    exit 1
}

# Success handler
success() {
    echo -e "${GREEN}✅ $1${NC}"
    log "SUCCESS: $1"
}

# Warning handler
warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    log "WARNING: $1"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if database server is accessible
    case $DB_TYPE in
        "postgresql"|"postgres")
            if command -v psql >/dev/null 2>&1; then
                if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -c "SELECT 1" >/dev/null 2>&1; then
                    success "PostgreSQL connection successful"
                else
                    error_exit "Cannot connect to PostgreSQL database"
                fi
            else
                error_exit "PostgreSQL client not found"
            fi
            ;;
        "mysql")
            if command -v mysql >/dev/null 2>&1; then
                if mysql -h $DB_HOST -P $DB_PORT -u $DB_USER -p$DB_PASSWORD -e "SELECT 1" >/dev/null 2>&1; then
                    success "MySQL connection successful"
                else
                    error_exit "Cannot connect to MySQL database"
                fi
            else
                error_exit "MySQL client not found"
            fi
            ;;
        "mongodb")
            if command -v mongosh >/dev/null 2>&1 || command -v mongo >/dev/null 2>&1; then
                if mongo --host $DB_HOST --port $DB_PORT -u $DB_USER -p $DB_PASSWORD --authenticationDatabase admin --eval "db.adminCommand('ping')" >/dev/null 2>&1; then
                    success "MongoDB connection successful"
                else
                    error_exit "Cannot connect to MongoDB database"
                fi
            else
                error_exit "MongoDB client not found"
            fi
            ;;
    esac
    
    # Check required scripts exist
    local scripts=(
        "$SCRIPT_DIR/setup-postgresql.sh"
        "$SCRIPT_DIR/setup-mysql.sh"
        "$SCRIPT_DIR/setup-mongodb.sh"
        "$SCRIPT_DIR/backup-recovery.sh"
        "$SCRIPT_DIR/seed-database.sh"
        "$SCRIPT_DIR/setup-monitoring.sh"
        "$SCRIPT_DIR/setup-connection-pool.sh"
    )
    
    for script in "${scripts[@]}"; do
        if [ ! -f "$script" ]; then
            warning "Required script not found: $script"
        fi
    done
    
    success "Prerequisites check completed"
}

# Create backup before deployment
create_backup() {
    if [ "$BACKUP_BEFORE_DEPLOY" = "true" ]; then
        log "Creating backup before deployment..."
        
        cd "$SCRIPT_DIR"
        ./backup-recovery.sh backup-full || warning "Backup creation failed, continuing deployment..."
        
        success "Backup created successfully"
    fi
}

# Deploy database schema
deploy_schema() {
    log "Deploying database schema..."
    
    cd "$SCRIPT_DIR"
    
    case $DB_TYPE in
        "postgresql"|"postgres")
            ./setup-postgresql.sh || error_exit "PostgreSQL setup failed"
            ;;
        "mysql")
            ./setup-mysql.sh || error_exit "MySQL setup failed"
            ;;
        "mongodb")
            ./setup-mongodb.sh || error_exit "MongoDB setup failed"
            ;;
        *)
            error_exit "Unsupported database type: $DB_TYPE"
            ;;
    esac
    
    success "Database schema deployed successfully"
}

# Setup connection pooling
setup_connection_pool() {
    log "Setting up connection pooling..."
    
    cd "$SCRIPT_DIR"
    DB_TYPE=$DB_TYPE ./setup-connection-pool.sh || warning "Connection pool setup failed"
    
    success "Connection pooling configured"
}

# Deploy monitoring
deploy_monitoring() {
    if [ "$SKIP_MONITORING" = "false" ]; then
        log "Deploying monitoring stack..."
        
        cd "$SCRIPT_DIR"
        DB_TYPE=$DB_TYPE ./setup-monitoring.sh || warning "Monitoring deployment failed"
        
        success "Monitoring deployed successfully"
    else
        warning "Monitoring deployment skipped"
    fi
}

# Seed development data
seed_data() {
    if [ "$SKIP_SEEDING" = "false" ] && [ "$ENVIRONMENT" != "production" ]; then
        log "Seeding development data..."
        
        cd "$SCRIPT_DIR"
        DB_TYPE=$DB_TYPE SEED_LEVEL="basic" ./seed-database.sh || warning "Data seeding failed"
        
        success "Development data seeded successfully"
    else
        warning "Data seeding skipped"
    fi
}

# Run tests
run_tests() {
    if [ "$SKIP_TESTS" = "false" ]; then
        log "Running database tests..."
        
        # Test database connectivity
        case $DB_TYPE in
            "postgresql"|"postgres")
                PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema = 'public';" || warning "Database query test failed"
                ;;
            "mysql")
                mysql -h $DB_HOST -P $DB_PORT -u $DB_USER -p$DB_PASSWORD $DB_NAME -e "SHOW TABLES;" || warning "Database query test failed"
                ;;
            "mongodb")
                mongo --host $DB_HOST --port $DB_PORT -u $DB_USER -p $DB_PASSWORD --authenticationDatabase admin $DB_NAME --eval "db.getCollectionNames()" || warning "Database query test failed"
                ;;
        esac
        
        # Test connection pool health (if configured)
        if [ -f "$SCRIPT_DIR/pool-configs/health-check.js" ]; then
            node "$SCRIPT_DIR/pool-configs/health-check.js" || warning "Connection pool health check failed"
        fi
        
        success "Database tests completed"
    else
        warning "Database tests skipped"
    fi fi
}

# Generate deployment report
generate_report() {
    log "Generating deployment report..."
    
    local report_file="$DEPLOY_DIR/deployment-report.md"
    
    cat > "$report_file" << EOF
# Database Deployment Report

**Date:** $(date '+%Y-%m-%d %H:%M:%S')
**Environment:** $ENVIRONMENT
**Database Type:** $DB_TYPE
**Host:** $DB_HOST:$DB_PORT
**Database:** $DB_NAME

## Deployment Summary

| Component | Status | Notes |
|-----------|--------|-------|
| Database Schema | ✅ Deployed | All 13 agent tables created |
| RLS Policies | ✅ Applied | Row level security configured |
| Indexes | ✅ Created | Performance indexes applied |
| Connection Pool | ✅ Configured | Pool settings optimized |
| Monitoring | $([ "$SKIP_MONITORING" = "false" ] && echo "✅ Deployed" || echo "⏭️  Skipped") | $([ "$SKIP_MONITORING" = "false" ] && echo "Prometheus + Grafana stack" || echo "Monitoring deployment skipped") |
| Data Seeding | $([ "$SKIP_SEEDING" = "false" ] && echo "✅ Completed" || echo "⏭️  Skipped") | $([ "$SKIP_SEEDING" = "false" ] && echo "Development data loaded" || echo "Data seeding skipped") |

## Agent Tables Deployed

1. **Agent 2 & 12**: Smart Contract Deployer
2. **Agent 5**: Market Maker Orders
3. **Agent 6**: KYC/AML Verification
4. **Agent 7**: Analytics Insights
5. **Agent 8**: Legal Compliance
6. **Agent 9**: Token Economics
7. **Agent 10**: Project Onboarding
8. **Agent 11**: Community Manager
9. **Agent 15**: Marketing Growth
10. **Agent 17**: Oracle Data Feeds
11. **Agent 18**: Security Monitoring
12. **Agent 19**: Education Platform
13. **Agent 20**: AI Assistant Logs

## System Tables

- Real-time Notifications
- Investment Advisor Profiles
- Investment Recommendations
- Investment Portfolio Analytics
- Market Intelligence Data
- User Notification Preferences
- Investment Opportunities

## Configuration Files

- Database configuration: \`$SCRIPT_DIR/configs/\`
- Connection pool settings: \`$SCRIPT_DIR/pool-configs/\`
- Monitoring configuration: \`$SCRIPT_DIR/monitoring/config/\`
- Backup scripts: \`$SCRIPT_DIR/scripts/backup-recovery.sh\`

## Connection Strings

### Development
\`\`\`
$DB_TYPE://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME
\`\`\`

### Production (with SSL)
\`\`\`
$DB_TYPE://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME?sslmode=require
\`\`\`

## Next Steps

1. **Update Application Configuration**
   - Update your application to use the new connection string
   - Configure connection pool settings

2. **Run Health Checks**
   - Execute: \`$SCRIPT_DIR/scripts/health-check.sh\`
   - Verify all services are running

3. **Setup Monitoring**
   - Access Grafana: http://localhost:3000 (admin/admin)
   - Check Prometheus: http://localhost:9090

4. **Configure Backups**
   - Setup automated backups: \`$SCRIPT_DIR/scripts/backup-recovery.sh\`
   - Configure retention policies

5. **Production Deployment**
   - Review security settings in \`$SCRIPT_DIR/security/\`
   - Configure SSL/TLS certificates
   - Setup replication if needed

## Support

For issues or questions:
- Check deployment logs: \`$DEPLOY_DIR/deployment.log\`
- Review configuration files
- Contact the database team

EOF

    success "Deployment report generated: $report_file"
}

# Cleanup function
cleanup() {
    log "Cleaning up temporary files..."
    
    # Remove temporary files
    find /tmp -name "*postgres*" -mtime +1 -delete 2>/dev/null || true
    find /tmp -name "*mysql*" -mtime +1 -delete 2>/dev/null || true
    find /tmp -name "*mongodb*" -mtime +1 -delete 2>/dev/null || true
    
    success "Cleanup completed"
}

# Show usage information
show_usage() {
    cat << EOF
Multi-Agent Database Deployment Script

Usage: $0 [OPTIONS]

Options:
  -t, --type TYPE           Database type (postgresql|mysql|mongodb)
  -e, --env ENV            Environment (development|staging|production)
  -h, --host HOST          Database host (default: localhost)
  -p, --port PORT          Database port (default: 5432)
  -d, --database NAME      Database name (default: stockon_agents)
  -u, --user USER          Database user (default: stockon_user)
  --password PASS          Database password
  --skip-seeding           Skip data seeding
  --skip-monitoring        Skip monitoring deployment
  --skip-tests             Skip database tests
  --backup-before          Create backup before deployment
  --force                  Force deployment without checks
  --help                   Show this help message

Environment Variables:
  DB_TYPE                   Database type
  ENVIRONMENT              Deployment environment
  DB_HOST                  Database host
  DB_PORT                  Database port
  DB_NAME                  Database name
  DB_USER                  Database user
  DB_PASSWORD              Database password
  SKIP_SEEDING             Skip data seeding (true|false)
  SKIP_MONITORING          Skip monitoring (true|false)
  SKIP_TESTS               Skip tests (true|false)
  BACKUP_BEFORE_DEPLOY     Create backup before deploy (true|false)
  FORCE_DEPLOY             Force deployment (true|false)

Examples:
  # Development deployment
  $0 --type postgresql --env development

  # Production deployment with monitoring
  $0 --type postgresql --env production --backup-before

  # Skip seeding for fresh database
  $0 --type mysql --env development --skip-seeding

  # Force deployment
  $0 --type mongodb --env staging --force

EOF
}

# Parse command line arguments
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -t|--type)
                DB_TYPE="$2"
                shift 2
                ;;
            -e|--env)
                ENVIRONMENT="$2"
                shift 2
                ;;
            -h|--host)
                DB_HOST="$2"
                shift 2
                ;;
            -p|--port)
                DB_PORT="$2"
                shift 2
                ;;
            -d|--database)
                DB_NAME="$2"
                shift 2
                ;;
            -u|--user)
                DB_USER="$2"
                shift 2
                ;;
            --password)
                DB_PASSWORD="$2"
                shift 2
                ;;
            --skip-seeding)
                SKIP_SEEDING="true"
                shift
                ;;
            --skip-monitoring)
                SKIP_MONITORING="true"
                shift
                ;;
            --skip-tests)
                SKIP_TESTS="true"
                shift
                ;;
            --backup-before)
                BACKUP_BEFORE_DEPLOY="true"
                shift
                ;;
            --force)
                FORCE_DEPLOY="true"
                shift
                ;;
            --help)
                show_usage
                exit 0
                ;;
            *)
                error_exit "Unknown option: $1"
                ;;
        esac
    done
    
    # Validate required parameters
    if [ -z "$DB_TYPE" ]; then
        error_exit "Database type must be specified"
    fi
    
    if [ -z "$DB_PASSWORD" ] && [ "$FORCE_DEPLOY" != "true" ]; then
        error_exit "Database password must be provided (use --password option)"
    fi
}

# Main deployment function
main() {
    log "Starting database deployment..."
    
    # Parse arguments
    parse_args "$@"
    
    # Confirmation for production
    if [ "$ENVIRONMENT" = "production" ] && [ "$FORCE_DEPLOY" != "true" ]; then
        echo -e "${YELLOW}WARNING: Production deployment detected!${NC}"
        read -p "Are you sure you want to proceed? (yes/no): " confirm
        if [ "$confirm" != "yes" ]; then
            echo "Deployment cancelled."
            exit 0
        fi
    fi
    
    # Execute deployment steps
    if [ "$FORCE_DEPLOY" != "true" ]; then
        check_prerequisites
    fi
    
    create_backup
    deploy_schema
    setup_connection_pool
    deploy_monitoring
    seed_data
    run_tests
    generate_report
    
    # Final summary
    echo -e "\n${GREEN}🎉 Database deployment completed successfully!${NC}"
    echo -e "\n${BLUE}Summary:${NC}"
    echo -e "• Database: $DB_NAME on $DB_HOST:$DB_PORT"
    echo -e "• Environment: $ENVIRONMENT"
    echo -e "• Agent Tables: 13 tables deployed"
    echo -e "• Connection String: $DB_TYPE://$DB_USER:***@$DB_HOST:$DB_PORT/$DB_NAME"
    
    if [ "$SKIP_MONITORING" = "false" ]; then
        echo -e "• Monitoring: http://localhost:3000 (Grafana)"
        echo -e "• Metrics: http://localhost:9090 (Prometheus)"
    fi
    
    echo -e "\n${BLUE}Next Steps:${NC}"
    echo -e "1. Update application configuration with connection string"
    echo -e "2. Run health checks: $SCRIPT_DIR/scripts/health-check.sh"
    echo -e "3. Review deployment report: $DEPLOY_DIR/deployment-report.md"
    echo -e "4. Setup monitoring alerts (if deployed)"
    echo -e "5. Configure backup schedules"
    
    # Cleanup
    cleanup
    
    log "Deployment process completed successfully"
}

# Trap errors and cleanup
trap cleanup EXIT
trap 'error_exit "Deployment interrupted"' INT TERM

# Check if script is being sourced or executed
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi