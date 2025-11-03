# Infrastructure Configuration

This directory contains all infrastructure-related configurations for the StockOn platform.

## Directory Structure

### Docker (`/docker/`)
Docker-related configurations:
- `docker-compose.yml` - Main Docker Compose configuration
- `production/` - Production-specific Docker configurations
- `dockerfiles/` - Custom Dockerfiles for services
- `services/` - Service-specific Docker configurations
- `compose-files/` - Additional compose file templates

### Kubernetes (`/kubernetes/`)
Kubernetes deployment manifests organized by resource type:
- `configmaps/` - Kubernetes ConfigMaps
- `deployments/` - Deployment configurations
- `ingress/` - Ingress controller configurations
- `monitoring/` - Kubernetes-specific monitoring configurations
- `namespaces/` - Namespace definitions
- `secrets/` - Secret configurations
- `services/` - Service definitions
- `volumes/` - Persistent volume and volume claim configurations

### Terraform (`/terraform/`)
Infrastructure as Code (IaC) configurations:
- `environments/` - Environment-specific configurations (dev, staging, prod)
- `modules/` - Reusable Terraform modules
- `resources/` - Infrastructure resource definitions
- `providers/` - Provider configurations
- `variables/` - Variable definitions
- `outputs/` - Output configurations

### Monitoring (`/monitoring/`)
Monitoring and observability configurations:
- `grafana/` - Grafana dashboard configurations
- `prometheus/` - Prometheus configuration and rules
- `logging/` - Centralized logging configurations
- `alerting/` - Alert rule definitions

### Security (`/security-compliance/`, `/security-audit/`)
Security and compliance related files:
- `security-compliance/` - Compliance configurations and policies
- `security-audit/` - Security audit configurations and tools

### Load Balancing (`/load-balancing/`)
Load balancer configurations:
- `nginx/` - Nginx configurations
- `haproxy/` - HAProxy configurations
- `traefik/` - Traefik configurations
- `cloudflare/` - Cloudflare-specific configurations

### Deployment Scripts (`/deployment-scripts/`)
Cloud-specific deployment scripts:
- `aws/` - Amazon Web Services deployment scripts
- `azure/` - Microsoft Azure deployment scripts
- `gcp/` - Google Cloud Platform deployment scripts
- `ci-cd/` - CI/CD pipeline configurations
- `on-premise/` - On-premises deployment scripts

## Usage

Each subdirectory contains README files with specific usage instructions for that component.
