#!/bin/bash

# Main monitoring deployment script for 17-agent ecosystem
# This script deploys the complete monitoring infrastructure

set -e

MONITORING_DIR="/workspace/deployment/monitoring"
LOG_FILE="$MONITORING_DIR/deployment.log"

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "Starting monitoring infrastructure deployment..."

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    log "ERROR: This script should not be run as root for security reasons"
    exit 1
fi

# Check required environment variables
check_env_vars() {
    log "Checking environment variables..."
    required_vars=(
        "MONITORING_NAMESPACE"
        "GRAFANA_ADMIN_PASSWORD"
        "ALERT_WEBHOOK_URL"
        "SMTP_SERVER"
        "SMTP_USERNAME"
        "SMTP_PASSWORD"
    )
    
    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            log "ERROR: Required environment variable $var is not set"
            exit 1
        fi
    done
}

# Install required dependencies
install_dependencies() {
    log "Installing required dependencies..."
    
    # Update package list
    apt-get update -qq
    
    # Install Docker and Docker Compose
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    usermod -aG docker $USER
    
    # Install Docker Compose
    curl -L "https://github.com/docker/compose/releases/download/v2.21.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    
    # Install kubectl
    curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
    chmod +x kubectl
    mv kubectl /usr/local/bin/
    
    # Install Helm
    curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
    
    log "Dependencies installed successfully"
}

# Deploy monitoring infrastructure
deploy_infrastructure() {
    log "Deploying monitoring infrastructure..."
    
    # Deploy Prometheus and Grafana
    cd "$MONITORING_DIR/infrastructure"
    docker-compose -f docker-compose.yml up -d
    
    # Deploy ELK stack
    cd "$MONITORING_DIR/log-aggregation"
    docker-compose -f docker-compose.yml up -d
    
    # Deploy AlertManager
    cd "$MONITORING_DIR/alerting"
    docker-compose -f docker-compose.yml up -d
    
    log "Infrastructure deployed successfully"
}

# Configure monitoring services
configure_services() {
    log "Configuring monitoring services..."
    
    # Set up Grafana dashboards
    cd "$MONITORING_DIR/dashboards"
    ./setup-dashboards.sh
    
    # Configure alert rules
    cd "$MONITORING_DIR/alerting"
    ./setup-alerts.sh
    
    # Set up health checks
    cd "$MONITORING_DIR/health-checks"
    ./setup-health-checks.sh
    
    log "Services configured successfully"
}

# Deploy monitoring agents to services
deploy_monitoring_agents() {
    log "Deploying monitoring agents..."
    
    # Deploy APM agents to all services
    for service_port in 8000 8001 8002 8003 8004 8005 8006 8007 8008 8009 8010 8011; do
        log "Deploying monitoring agent to service on port $service_port"
        docker run -d --name "monitoring-agent-$service_port" \
            --network host \
            -v /var/run/docker.sock:/var/run/docker.sock \
            -v /proc:/host/proc:ro \
            -v /sys:/host/sys:ro \
            prom/node-exporter:latest \
            --path.procfs=/host/proc \
            --path.rootfs=/rootfs \
            --path.sysfs=/host/sys \
            --collector.filesystem.mount-points-exclude=^/(sys|proc|dev|host|etc)($$|/) \
            --web.listen-address=":$((service_port + 1000))" || true
    done
    
    log "Monitoring agents deployed"
}

# Run initial health checks
run_initial_checks() {
    log "Running initial health checks..."
    
    cd "$MONITORING_DIR/health-checks"
    ./health-check.sh --verbose || true
    
    log "Initial health checks completed"
}

# Setup monitoring cron jobs
setup_cron_jobs() {
    log "Setting up monitoring cron jobs..."
    
    # Backup monitoring data
    (crontab -l 2>/dev/null; echo "0 1 * * * $MONITORING_DIR/scripts/backup-monitoring.sh") | crontab -
    
    # Generate SLA reports
    (crontab -l 2>/dev/null; echo "0 6 * * * $MONITORING_DIR/sla/generate-report.sh") | crontab -
    
    # Security scan
    (crontab -l 2>/dev/null; echo "0 3 * * * $MONITORING_DIR/security/scan.sh") | crontab -
    
    log "Cron jobs configured"
}

# Display deployment summary
display_summary() {
    log "Deployment completed successfully!"
    echo ""
    echo "=== Monitoring Infrastructure Deployed ==="
    echo "Prometheus: http://localhost:9090"
    echo "Grafana: http://localhost:3000 (admin/$GRAFANA_ADMIN_PASSWORD)"
    echo "Kibana: http://localhost:5601"
    echo "AlertManager: http://localhost:9093"
    echo ""
    echo "Next steps:"
    echo "1. Access Grafana and import dashboards"
    echo "2. Configure service endpoints in monitoring-config.yaml"
    echo "3. Set up custom alert rules for your services"
    echo "4. Test incident response procedures"
    echo ""
}

# Main execution
main() {
    check_env_vars
    install_dependencies
    deploy_infrastructure
    configure_services
    deploy_monitoring_agents
    run_initial_checks
    setup_cron_jobs
    display_summary
}

# Run main function
main "$@"
