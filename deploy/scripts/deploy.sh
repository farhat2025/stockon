#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════════
# STOCKON Platform Comprehensive Deployment Script
# Version: 2.0.0
# Updated: 2025-11-03
# 
# This script handles the complete deployment of the STOCKON platform including:
# - Database setup and migrations
# - Application build and deployment
# - Security configuration
# - Health checks and monitoring
# - Rollback procedures
# ═══════════════════════════════════════════════════════════════════════════════

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$SCRIPT_DIR")")"
ENVIRONMENT=${1:-development}
COMPOSE_FILE="$SCRIPT_DIR/docker/docker-compose.yml"
BACKUP_DIR="$PROJECT_ROOT/backups"
LOGS_DIR="$PROJECT_ROOT/logs"
CONFIG_DIR="$SCRIPT_DIR/configs"
ENV_DIR="$SCRIPT_DIR/environments"

# Default configuration
DB_NAME="stockon"
DB_USER="stockon"
DB_PASSWORD="stockon_dev"
REDIS_PASSWORD=""

echo -e "${CYAN}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                STOCKON PLATFORM DEPLOYMENT                  ║"
echo "║                      Version 2.0.0                          ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to create directory structure
create_directories() {
    print_step "Creating directory structure..."
    
    local dirs=(
        "$BACKUP_DIR"
        "$LOGS_DIR"
        "$PROJECT_ROOT/uploads"
        "$PROJECT_ROOT/static"
        "$PROJECT_ROOT/media"
    )
    
    for dir in "${dirs[@]}"; do
        if [ ! -d "$dir" ]; then
            mkdir -p "$dir"
            print_status "Created directory: $dir"
        fi
    done
}

# Function to validate environment
validate_environment() {
    print_step "Validating environment..."
    
    # Check required tools
    local required_commands=("docker" "docker-compose" "curl" "jq")
    
    for cmd in "${required_commands[@]}"; do
        if ! command_exists "$cmd"; then
            print_error "Required command '$cmd' not found. Please install it first."
            exit 1
        fi
    done
    
    # Check environment file
    local env_file="$ENV_DIR/.env.$ENVIRONMENT"
    if [ ! -f "$env_file" ]; then
        print_error "Environment file not found: $env_file"
        print_error "Please copy .env.example to .env.$ENVIRONMENT and configure it."
        exit 1
    fi
    
    print_status "Environment validation passed"
}

# Function to setup environment file
setup_environment() {
    print_step "Setting up environment configuration..."
    
    local env_file="$ENV_DIR/.env.$ENVIRONMENT"
    
    # Source the environment file
    if [ -f "$env_file" ]; then
        # Load environment variables
        while IFS= read -r line; do
            # Skip comments and empty lines
            [[ "$line" =~ ^#.*$ ]] && continue
            [[ -z "$line" ]] && continue
            
            # Export the variable
            if [[ "$line" =~ ^[A-Za-z_][A-Za-z0-9_]*=.*$ ]]; then
                export "$line"
            fi
        done < "$env_file"
        
        print_status "Environment file loaded: $env_file"
    else
        print_warning "Environment file not found, using defaults"
    fi
}

# Function to build Docker images
build_images() {
    print_step "Building Docker images..."
    
    cd "$PROJECT_ROOT"
    
    # Build backend image
    if [ -f "$SCRIPT_DIR/docker/Dockerfile.backend" ]; then
        print_status "Building backend image..."
        docker build -f "$SCRIPT_DIR/docker/Dockerfile.backend" \
            -t stockon-backend:latest \
            .
    fi
    
    # Build frontend image
    if [ -f "$SCRIPT_DIR/docker/Dockerfile.frontend" ]; then
        print_status "Building frontend image..."
        docker build -f "$SCRIPT_DIR/docker/Dockerfile.frontend" \
            -t stockon-frontend:latest \
            .
    fi
    
    print_status "Docker images built successfully"
}

# Function to start services
start_services() {
    print_step "Starting services..."
    
    cd "$PROJECT_ROOT"
    
    # Stop existing services
    docker-compose -f "$COMPOSE_FILE" down --remove-orphans 2>/dev/null || true
    
    # Pull latest base images
    if [ "$ENVIRONMENT" = "production" ]; then
        print_status "Pulling latest base images..."
        docker-compose -f "$COMPOSE_FILE" pull --ignore-pull-failures
    fi
    
    # Start services
    print_status "Starting all services..."
    docker-compose -f "$COMPOSE_FILE" up -d
    
    print_status "Services started successfully"
}

# Function to wait for services
wait_for_services() {
    print_step "Waiting for services to be ready..."
    
    local max_wait=300  # 5 minutes
    local wait_time=0
    local interval=10
    
    # Wait for database
    print_status "Waiting for database..."
    while [ $wait_time -lt $max_wait ]; do
        if docker exec stockon_postgres pg_isready -U "$DB_USER" >/dev/null 2>&1; then
            print_status "Database is ready"
            break
        fi
        sleep $interval
        wait_time=$((wait_time + interval))
    done
    
    if [ $wait_time -ge $max_wait ]; then
        print_error "Database failed to start within timeout"
        exit 1
    fi
    
    # Wait for backend API
    print_status "Waiting for backend API..."
    wait_time=0
    while [ $wait_time -lt $max_wait ]; do
        if curl -f http://localhost:8000/health >/dev/null 2>&1; then
            print_status "Backend API is ready"
            break
        fi
        sleep $interval
        wait_time=$((wait_time + interval))
    done
    
    if [ $wait_time -ge $max_wait ]; then
        print_error "Backend API failed to start within timeout"
        exit 1
    fi
    
    # Wait for frontend
    print_status "Waiting for frontend..."
    wait_time=0
    while [ $wait_time -lt $max_wait ]; do
        if curl -f http://localhost:3000 >/dev/null 2>&1; then
            print_status "Frontend is ready"
            break
        fi
        sleep $interval
        wait_time=$((wait_time + interval))
    done
    
    if [ $wait_time -ge $max_wait ]; then
        print_warning "Frontend may not be ready yet"
    fi
}

# Function to run database migrations
run_migrations() {
    print_step "Running database migrations..."
    
    # Check if migrations exist
    if [ -d "$PROJECT_ROOT/supabase/migrations" ]; then
        print_status "Running Supabase migrations..."
        
        # Run migrations using docker
        docker exec -it stockon_postgres psql -U "$DB_USER" -d "$DB_NAME" -c "
            CREATE TABLE IF NOT EXISTS migrations (
                id SERIAL PRIMARY KEY,
                filename VARCHAR(255) NOT NULL,
                applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        " 2>/dev/null || true
        
        # Get list of migration files
        local migrations=($(ls "$PROJECT_ROOT/supabase/migrations"/*.sql 2>/dev/null || true))
        
        for migration in "${migrations[@]}"; do
            local filename=$(basename "$migration")
            local check_query="SELECT COUNT(*) FROM migrations WHERE filename = '$filename';"
            local exists=$(docker exec stockon_postgres psql -U "$DB_USER" -d "$DB_NAME" -t -c "$check_query" | xargs)
            
            if [ "$exists" = "0" ]; then
                print_status "Applying migration: $filename"
                docker exec -i stockon_postgres psql -U "$DB_USER" -d "$DB_NAME" < "$migration"
                docker exec stockon_postgres psql -U "$DB_USER" -d "$DB_NAME" -c "INSERT INTO migrations (filename) VALUES ('$filename');"
            else
                print_status "Migration already applied: $filename"
            fi
        done
    fi
    
    print_status "Database migrations completed"
}

# Function to run health checks
run_health_checks() {
    print_step "Running health checks..."
    
    local checks_passed=0
    local total_checks=4
    
    # Check backend health
    if curl -f http://localhost:8000/health >/dev/null 2>&1; then
        print_status "✅ Backend health check passed"
        checks_passed=$((checks_passed + 1))
    else
        print_error "❌ Backend health check failed"
    fi
    
    # Check metrics endpoint
    if curl -f http://localhost:8000/metrics >/dev/null 2>&1; then
        print_status "✅ Metrics endpoint check passed"
        checks_passed=$((checks_passed + 1))
    else
        print_warning "⚠️ Metrics endpoint check failed (this is OK for development)"
    fi
    
    # Check database connection
    if docker exec stockon_postgres pg_isready -U "$DB_USER" >/dev/null 2>&1; then
        print_status "✅ Database connection check passed"
        checks_passed=$((checks_passed + 1))
    else
        print_error "❌ Database connection check failed"
    fi
    
    # Check Redis connection
    if docker exec stockon_redis redis-cli ping >/dev/null 2>&1; then
        print_status "✅ Redis connection check passed"
        checks_passed=$((checks_passed + 1))
    else
        print_error "❌ Redis connection check failed"
    fi
    
    echo ""
    print_status "Health checks: $checks_passed/$total_checks passed"
    
    if [ $checks_passed -lt $((total_checks - 1)) ]; then
        print_error "Critical health checks failed. Deployment may have issues."
        return 1
    fi
}

# Function to display deployment information
display_deployment_info() {
    echo ""
    echo -e "${GREEN}"
    echo "╔══════════════════════════════════════════════════════════════╗"
    echo "║                   DEPLOYMENT COMPLETED                      ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    echo ""
    echo -e "${CYAN}🌐 Service URLs:${NC}"
    echo "   • Backend API:    http://localhost:8000"
    echo "   • Frontend:       http://localhost:3000"
    echo "   • API Docs:       http://localhost:8000/docs"
    echo "   • Health Check:   http://localhost:8000/health"
    echo "   • Metrics:        http://localhost:8000/metrics"
    echo ""
    echo -e "${CYAN}🔧 Management:${NC}"
    echo "   • View logs:      docker-compose -f $COMPOSE_FILE logs -f"
    echo "   • Stop services:  docker-compose -f $COMPOSE_FILE down"
    echo "   • Restart:        docker-compose -f $COMPOSE_FILE restart"
    echo ""
    echo -e "${CYAN}📊 Monitoring:${NC}"
    echo "   • Grafana:        http://localhost:3001 (admin/admin)"
    echo "   • Kibana:         http://localhost:5601"
    echo "   • Prometheus:     http://localhost:9090"
    echo "   • Elasticsearch:  http://localhost:9200"
    echo ""
    echo -e "${CYAN}📁 Logs Directory:${NC}"
    echo "   • Application:    $LOGS_DIR"
    echo "   • Docker logs:    docker-compose -f $COMPOSE_FILE logs"
    echo ""
}

# Function to create backup
create_backup() {
    if [ "$ENVIRONMENT" = "production" ]; then
        print_step "Creating backup..."
        
        local backup_file="$BACKUP_DIR/stockon_backup_$(date +%Y%m%d_%H%M%S).sql"
        
        # Create database backup
        docker exec stockon_postgres pg_dump -U "$DB_USER" "$DB_NAME" > "$backup_file"
        
        # Compress backup
        gzip "$backup_file"
        
        print_status "Backup created: ${backup_file}.gz"
        
        # Clean old backups (keep last 7 days)
        find "$BACKUP_DIR" -name "*.sql.gz" -mtime +7 -delete
    fi
}

# Function to rollback deployment
rollback_deployment() {
    print_warning "Rolling back deployment..."
    
    docker-compose -f "$COMPOSE_FILE" down --remove-orphans
    
    # You could add more sophisticated rollback logic here
    # such as restoring from backup, reverting to previous images, etc.
    
    print_status "Rollback completed"
}

# Function to cleanup
cleanup() {
    print_step "Cleaning up..."
    
    # Remove stopped containers
    docker container prune -f >/dev/null 2>&1 || true
    
    # Remove unused images
    docker image prune -f >/dev/null 2>&1 || true
    
    print_status "Cleanup completed"
}

# Function to show help
show_help() {
    echo "STOCKON Platform Deployment Script"
    echo ""
    echo "Usage: $0 [ENVIRONMENT] [OPTIONS]"
    echo ""
    echo "ENVIRONMENT:"
    echo "  development    Deploy to development environment (default)"
    echo "  staging        Deploy to staging environment"
    echo "  production     Deploy to production environment"
    echo ""
    echo "OPTIONS:"
    echo "  --help, -h     Show this help message"
    echo "  --build        Force rebuild of Docker images"
    echo "  --no-migrations Skip database migrations"
    echo "  --no-health-check Skip health checks"
    echo "  --rollback     Rollback to previous deployment"
    echo "  --cleanup      Run cleanup after deployment"
    echo ""
    echo "EXAMPLES:"
    echo "  $0                    # Deploy to development"
    echo "  $0 production         # Deploy to production"
    echo "  $0 --build staging    # Force rebuild and deploy to staging"
    echo "  $0 --rollback         # Rollback current deployment"
    echo ""
}

# Parse command line arguments
BUILD_IMAGES=false
RUN_MIGRATIONS=true
RUN_HEALTH_CHECKS=true
ROLLBACK=false
CLEANUP=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --help|-h)
            show_help
            exit 0
            ;;
        --build)
            BUILD_IMAGES=true
            shift
            ;;
        --no-migrations)
            RUN_MIGRATIONS=false
            shift
            ;;
        --no-health-check)
            RUN_HEALTH_CHECKS=false
            shift
            ;;
        --rollback)
            ROLLBACK=true
            shift
            ;;
        --cleanup)
            CLEANUP=true
            shift
            ;;
        development|staging|production)
            ENVIRONMENT="$1"
            shift
            ;;
        *)
            print_error "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

# Main deployment flow
main() {
    if [ "$ROLLBACK" = true ]; then
        rollback_deployment
        return
    fi
    
    print_status "Starting deployment for environment: $ENVIRONMENT"
    
    # Set trap for rollback on errors
    trap 'rollback_deployment; exit 1' ERR
    
    # Pre-deployment checks
    validate_environment
    setup_environment
    create_directories
    
    # Build and deploy
    if [ "$BUILD_IMAGES" = true ]; then
        build_images
    fi
    
    start_services
    
    # Wait for services
    wait_for_services
    
    # Post-deployment tasks
    if [ "$RUN_MIGRATIONS" = true ]; then
        run_migrations
    fi
    
    if [ "$RUN_HEALTH_CHECKS" = true ]; then
        run_health_checks
    fi
    
    # Create backup for production
    create_backup
    
    # Show deployment info
    display_deployment_info
    
    # Cleanup
    if [ "$CLEANUP" = true ]; then
        cleanup
    fi
    
    # Remove trap
    trap - ERR
    
    print_status "Deployment completed successfully! 🎉"
}

# Run main function
main "$@"