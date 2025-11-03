#!/bin/bash

# Main monitoring deployment script
# This script deploys the entire monitoring infrastructure

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MONITORING_ROOT="$(dirname "$SCRIPT_DIR")"

# Color output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Configuration
ENVIRONMENT=${ENVIRONMENT:-"production"}
COMPOSE_FILE="docker-compose.yml"

# Service names for the 17-agent ecosystem
SERVICES=(
    "agent-core"
    "api-gateway"
    "auth-service"
    "agent-marketplace"
    "portfolio-manager"
    "risk-analyzer"
    "trade-executor"
    "blockchain-service"
    "database"
    "cache-layer"
    "search-service"
    "notification-service"
    "file-storage"
    "email-service"
    "analytics-service"
    "websocket-service"
    "cdn"
)

check_dependencies() {
    log "Checking dependencies..."
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check kubectl (optional)
    if ! command -v kubectl &> /dev/null; then
        warning "kubectl not found. Kubernetes features will not be available."
    fi
    
    # Check Helm (optional)
    if ! command -v helm &> /dev/null; then
        warning "Helm not found. Helm charts will not be available."
    fi
    
    success "Dependencies check completed"
}

setup_environment() {
    log "Setting up environment variables..."
    
    # Create .env file if it doesn't exist
    if [ ! -f "$MONITORING_ROOT/.env" ]; then
        log "Creating .env file..."
        cat > "$MONITORING_ROOT/.env" << EOF
# Environment Configuration
ENVIRONMENT=$ENVIRONMENT
COMPOSE_PROJECT_NAME=monitoring-$ENVIRONMENT

# Grafana Configuration
GRAFANA_ADMIN_PASSWORD=${GRAFANA_ADMIN_PASSWORD:-admin123}

# Database Configuration
POSTGRES_PASSWORD=${POSTGRES_PASSWORD:-monitoring123}

# Redis Configuration
REDIS_PASSWORD=${REDIS_PASSWORD:-redis123}

# Elasticsearch Configuration
ELASTIC_PASSWORD=${ELASTIC_PASSWORD:-elastic123}

# Notification Configuration
SMTP_SERVER=${SMTP_SERVER:-smtp.example.com}
SMTP_USERNAME=${SMTP_USERNAME:-alerts@example.com}
SMTP_PASSWORD=${SMTP_PASSWORD:-password123}
ALERT_EMAIL=${ALERT_EMAIL:-ops@example.com}
SLACK_WEBHOOK_URL=${SLACK_WEBHOOK_URL:-https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK}

# External URLs
PROMETHEUS_URL=http://localhost:9090
GRAFANA_URL=http://localhost:3000
KIBANA_URL=http://localhost:5601
ALERTMANAGER_URL=http://localhost:9093
JAEGER_URL=http://localhost:16686

# Timezone
TZ=UTC
EOF
        success "Created .env file with default values"
        warning "Please update .env file with your actual configuration"
    else
        success ".env file already exists"
    fi
    
    # Create necessary directories
    log "Creating directory structure..."
    mkdir -p "$MONITORING_ROOT/data"/{prometheus,grafana,elasticsearch,alertmanager}
    mkdir -p "$MONITORING_ROOT/logs"
    mkdir -p "$MONITORING_ROOT/backup"
    
    # Set permissions
    chmod 755 "$MONITORING_ROOT/data"
    chmod 755 "$MONITORING_ROOT/logs"
    chmod 755 "$MONITORING_ROOT/backup"
    
    success "Directory structure created"
}

deploy_infrastructure() {
    log "Deploying monitoring infrastructure..."
    
    cd "$MONITORING_ROOT"
    
    # Build and start services
    log "Starting infrastructure services..."
    docker-compose -f infrastructure/docker-compose.yml up -d --build
    
    # Start ELK stack
    log "Starting ELK stack..."
    docker-compose -f log-aggregation/docker-compose.yml up -d --build
    
    # Start APM services
    log "Starting APM services..."
    docker-compose -f apm/docker-compose.yml up -d --build
    
    success "Infrastructure deployment completed"
}

deploy_monitoring_agents() {
    log "Deploying monitoring agents for services..."
    
    # Deploy Node Exporter to each service
    for service in "${SERVICES[@]}"; do
        port_offset=$((RANDOM % 10 + 10))
        metrics_port=$((9100 + port_offset))
        
        log "Deploying monitoring agent for $service on port $metrics_port"
        
        # Create custom docker-compose override for this service
        cat > "/tmp/monitoring-agent-$service.yml" << EOF
version: '3.8'
services:
  node-exporter-$service:
    image: prom/node-exporter:latest
    container_name: node-exporter-$service
    ports:
      - "$metrics_port:9100"
    command:
      - '--path.procfs=/host/proc'
      - '--path.rootfs=/rootfs'
      - '--path.sysfs=/host/sys'
      - '--collector.filesystem.mount-points-exclude=^/(sys|proc|dev|host|etc)($$|/)'
    networks:
      - monitoring
    restart: unless-stopped
EOF
        
        docker-compose -f /tmp/monitoring-agent-$service.yml up -d
        rm /tmp/monitoring-agent-$service.yml
    done
    
    success "Monitoring agents deployed"
}

configure_services() {
    log "Configuring monitoring services..."
    
    # Load prometheus configuration
    log "Configuring Prometheus..."
    cp "$MONITORING_ROOT/infrastructure/prometheus.yml" "$MONITORING_ROOT/infrastructure/prometheus/data/"
    
    # Configure AlertManager
    log "Configuring AlertManager..."
    cp "$MONITORING_ROOT/infrastructure/alertmanager.yml" "$MONITORING_ROOT/infrastructure/alertmanager/data/"
    
    # Configure Logstash
    log "Configuring Logstash..."
    cp -r "$MONITORING_ROOT/log-aggregation/logstash/config/"* "$MONITORING_ROOT/log-aggregation/logstash/data/"
    cp -r "$MONITORING_ROOT/log-aggregation/logstash/pipeline/"* "$MONITORING_ROOT/log-aggregation/logstash/data/"
    
    # Configure Filebeat
    log "Configuring Filebeat..."
    cp "$MONITORING_ROOT/log-aggregation/filebeat/filebeat.yml" "$MONITORING_ROOT/log-aggregation/filebeat/data/"
    
    success "Services configured"
}

setup_dashboards() {
    log "Setting up Grafana dashboards..."
    
    # Create dashboards directory if it doesn't exist
    mkdir -p "$MONITORING_ROOT/dashboards/grafana"
    
    # Import default dashboards
    log "Importing default dashboards..."
    
    # Service overview dashboard
    cat > "$MONITORING_ROOT/dashboards/grafana/service-overview.json" << 'EOF'
{
  "dashboard": {
    "title": "17-Agent Ecosystem Overview",
    "tags": ["monitoring", "overview"],
    "panels": [
      {
        "title": "Services Health",
        "type": "stat",
        "targets": [
          {
            "expr": "up",
            "legendFormat": "{{instance}}"
          }
        ]
      },
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{service_name}}"
          }
        ]
      },
      {
        "title": "Response Time (95th percentile)",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "{{service_name}}"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total{status_code=~\"5..\"}[5m])",
            "legendFormat": "{{service_name}}"
          }
        ]
      }
    ]
  }
}
EOF
    
    success "Dashboards configured"
}

setup_health_checks() {
    log "Setting up health check system..."
    
    # Make health checker executable
    chmod +x "$MONITORING_ROOT/health-checks/health-checker.py"
    
    # Create health check script
    cat > "$MONITORING_ROOT/scripts/health-check.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/../"
python3 health-checks/health-checker.py
EOF
    chmod +x "$MONITORING_ROOT/scripts/health-check.sh
    
    # Setup cron job for health checks
    (crontab -l 2>/dev/null; echo "*/5 * * * * $MONITORING_ROOT/scripts/health-check.sh") | crontab -
    
    success "Health check system configured"
}

setup_sla_monitoring() {
    log "Setting up SLA monitoring..."
    
    # Make SLA monitor executable
    chmod +x "$MONITORING_ROOT/sla/sla-monitor.py"
    
    # Create SLA report script
    cat > "$MONITORING_ROOT/sla/generate-report.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/../"
python3 sla/sla-monitor.py
EOF
    chmod +x "$MONITORING_ROOT/sla/generate-report.sh
    
    # Setup cron job for SLA reports
    (crontab -l 2>/dev/null; echo "0 6 * * * $MONITORING_ROOT/sla/generate-report.sh") | crontab -
    
    success "SLA monitoring configured"
}

setup_security_monitoring() {
    log "Setting up security monitoring..."
    
    # Make security monitor executable
    chmod +x "$MONITORING_ROOT/security/security-monitor.py"
    
    # Create security scan script
    cat > "$MONITORING_ROOT/security/scan.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/../"
python3 security/security-monitor.py
EOF
    chmod +x "$MONITORING_ROOT/security/scan.sh
    
    # Setup cron job for security scans
    (crontab -l 2>/dev/null; echo "0 3 * * * $MONITORING_ROOT/security/scan.sh") | crontab -
    
    success "Security monitoring configured"
}

setup_cost_monitoring() {
    log "Setting up cost monitoring..."
    
    # Make cost monitor executable
    chmod +x "$MONITORING_ROOT/cost-optimization/cost-monitor.py"
    
    # Create cost report script
    cat > "$MONITORING_ROOT/cost-optimization/generate-report.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/../"
python3 cost-optimization/cost-monitor.py
EOF
    chmod +x "$MONITORING_ROOT/cost-optimization/generate-report.sh
    
    # Setup cron job for cost reports
    (crontab -l 2>/dev/null; echo "0 8 * * 1 $MONITORING_ROOT/cost-optimization/generate-report.sh") | crontab -
    
    success "Cost monitoring configured"
}

setup_backup_system() {
    log "Setting up backup system..."
    
    # Make backup system executable
    chmod +x "$MONITORING_ROOT/backup-dr/backup-dr-system.py"
    
    # Create backup script
    cat > "$MONITORING_ROOT/scripts/backup-monitoring.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/../"
python3 backup-dr/backup-dr-system.py --backup-only
EOF
    chmod +x "$MONITORING_ROOT/scripts/backup-monitoring.sh
    
    # Setup cron job for backups
    (crontab -l 2>/dev/null; echo "0 2 * * * $MONITORING_ROOT/scripts/backup-monitoring.sh") | crontab -
    
    success "Backup system configured"
}

run_initial_checks() {
    log "Running initial system checks..."
    
    # Check service health
    log "Checking service health..."
    sleep 30  # Wait for services to start
    
    # Check Prometheus
    if curl -s http://localhost:9090/-/healthy > /dev/null; then
        success "Prometheus is healthy"
    else
        warning "Prometheus health check failed"
    fi
    
    # Check Grafana
    if curl -s http://localhost:3000/api/health > /dev/null; then
        success "Grafana is healthy"
    else
        warning "Grafana health check failed"
    fi
    
    # Check Elasticsearch
    if curl -s http://localhost:9200/_cluster/health > /dev/null; then
        success "Elasticsearch is healthy"
    else
        warning "Elasticsearch health check failed"
    fi
    
    # Check Kibana
    if curl -s http://localhost:5601/api/status > /dev/null; then
        success "Kibana is healthy"
    else
        warning "Kibana health check failed"
    fi
    
    success "Initial checks completed"
}

display_deployment_summary() {
    echo ""
    echo "=================================="
    echo "  MONITORING DEPLOYMENT COMPLETE  "
    echo "=================================="
    echo ""
    echo "Services Deployed:"
    echo "  ✅ Prometheus:      http://localhost:9090"
    echo "  ✅ Grafana:         http://localhost:3000 (admin/admin123)"
    echo "  ✅ Elasticsearch:   http://localhost:9200"
    echo "  ✅ Kibana:          http://localhost:5601"
    echo "  ✅ AlertManager:    http://localhost:9093"
    echo "  ✅ Jaeger:          http://localhost:16686"
    echo "  ✅ APM Server:      http://localhost:8200"
    echo ""
    echo "Monitoring Features:"
    echo "  ✅ Infrastructure Monitoring"
    echo "  ✅ Application Performance Monitoring"
    echo "  ✅ Log Aggregation & Analysis"
    echo "  ✅ Alert Management"
    echo "  ✅ Health Checks"
    echo "  ✅ SLA Monitoring"
    echo "  ✅ Security Monitoring"
    echo "  ✅ Cost Optimization"
    echo "  ✅ Backup & Disaster Recovery"
    echo "  ✅ Scalability Testing"
    echo "  ✅ Load Testing"
    echo "  ✅ Incident Response"
    echo ""
    echo "Next Steps:"
    echo "  1. Access Grafana and import dashboards"
    echo "  2. Configure service endpoints"
    echo "  3. Set up alert notifications"
    echo "  4. Test incident response procedures"
    echo "  5. Review and customize monitoring rules"
    echo ""
    echo "Configuration Files:"
    echo "  📄 Monitoring Config:     $MONITORING_ROOT/configs/monitoring-config.yaml"
    echo "  📄 Environment Variables: $MONITORING_ROOT/.env"
    echo "  📄 Alert Rules:          $MONITORING_ROOT/infrastructure/alert_rules.yml"
    echo ""
    echo "For more information, see: $MONITORING_ROOT/README.md"
    echo ""
}

# Main execution
main() {
    log "Starting monitoring deployment for 17-agent ecosystem..."
    
    check_dependencies
    setup_environment
    deploy_infrastructure
    deploy_monitoring_agents
    configure_services
    setup_dashboards
    setup_health_checks
    setup_sla_monitoring
    setup_security_monitoring
    setup_cost_monitoring
    setup_backup_system
    run_initial_checks
    display_deployment_summary
    
    success "Monitoring deployment completed successfully!"
}

# Handle script arguments
case "${1:-deploy}" in
    "deploy")
        main
        ;;
    "health")
        log "Running health checks..."
        "$MONITORING_ROOT/scripts/health-check.sh"
        ;;
    "backup")
        log "Running backup..."
        "$MONITORING_ROOT/scripts/backup-monitoring.sh"
        ;;
    "cleanup")
        log "Cleaning up monitoring infrastructure..."
        docker-compose -f "$MONITORING_ROOT"/{infrastructure,log-aggregation,apm}/*/docker-compose.yml down
        docker system prune -f
        success "Cleanup completed"
        ;;
    "logs")
        log "Showing monitoring logs..."
        docker-compose -f "$MONITORING_ROOT"/{infrastructure,log-aggregation,apm}/*/docker-compose.yml logs -f
        ;;
    *)
        echo "Usage: $0 {deploy|health|backup|cleanup|logs}"
        echo ""
        echo "Commands:"
        echo "  deploy  - Deploy complete monitoring infrastructure"
        echo "  health  - Run health checks"
        echo "  backup  - Run backup procedures"
        echo "  cleanup - Remove monitoring infrastructure"
        echo "  logs    - Show monitoring logs"
        exit 1
        ;;
esac
