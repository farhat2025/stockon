# STOCKON Platform - Comprehensive Deployment Guide

## Table of Contents
1. [Prerequisites and System Requirements](#prerequisites-and-system-requirements)
2. [Step-by-step Deployment Instructions](#step-by-step-deployment-instructions)
3. [Database Setup and Migration Procedures](#database-setup-and-migration-procedures)
4. [Environment Variable Configuration](#environment-variable-configuration)
5. [Frontend Build and Deployment Process](#frontend-build-and-deployment-process)
6. [SSL/TLS Certificate Setup](#ssltls-certificate-setup)
7. [Domain Configuration](#domain-configuration)
8. [Load Balancer and Scaling Setup](#load-balancer-and-scaling-setup)
9. [Monitoring and Logging Configuration](#monitoring-and-logging-configuration)
10. [Troubleshooting Common Issues](#troubleshooting-common-issues)
11. [Security Best Practices](#security-best-practices)
12. [Performance Optimization Guidelines](#performance-optimization-guidelines)

---

## Prerequisites and System Requirements

### Hardware Requirements

#### Minimum Requirements
- **CPU**: 4 cores (x86_64 or ARM64)
- **RAM**: 8GB
- **Storage**: 100GB SSD
- **Network**: 1Gbps bandwidth

#### Recommended for Production
- **CPU**: 8 cores or more
- **RAM**: 16GB or more
- **Storage**: 250GB NVMe SSD
- **Network**: 10Gbps bandwidth

### Software Requirements

#### Development Environment
```bash
# Core tools
Node.js >= 18.0.0
npm >= 9.0.0 or pnpm >= 8.0.0
Python >= 3.11.0
Git >= 2.30.0

# Container runtime
Docker >= 24.0.0
Docker Compose >= 2.20.0

# Cloud CLI tools (as needed)
AWS CLI v2
Google Cloud SDK
Azure CLI
```

#### System Dependencies
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y curl wget git build-essential libssl-dev pkg-config

# macOS
brew install node python3 git

# Additional for development
npm install -g pnpm typescript eslint prettier
```

### Cloud Provider Prerequisites

#### AWS Account Setup
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure credentials
aws configure
```

#### Google Cloud Setup
```bash
# Install Google Cloud SDK
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init
gcloud auth login
```

#### Azure Setup
```bash
# Install Azure CLI
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
az login
```

---

## Step-by-step Deployment Instructions

### AWS Deployment

#### 1. Infrastructure Setup

```bash
# Create VPC
aws ec2 create-vpc --cidr-block 10.0.0.0/16 --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=stockon-vpc}]'

# Create subnets
VPC_ID=$(aws ec2 describe-vpcs --filters "Name=tag:Name,Values=stockon-vpc" --query 'Vpcs[0].VpcId' --output text)

# Create public subnet
aws ec2 create-subnet --vpc-id $VPC_ID --cidr-block 10.0.1.0/24 --availability-zone us-east-1a

# Create private subnet  
aws ec2 create-subnet --vpc-id $VPC_ID --cidr-block 10.0.2.0/24 --availability-zone us-east-1b

# Create RDS subnet group
aws rds create-db-subnet-group \
    --db-subnet-group-name stockon-db-subnet-group \
    --db-subnet-group-description "Subnet group for STOCKON database" \
    --subnet-ids subnet-xxxxxxx subnet-yyyyyyy
```

#### 2. Database Setup (AWS RDS)

```bash
# Create RDS PostgreSQL instance
aws rds create-db-instance \
    --db-name stockon \
    --db-instance-identifier stockon-postgres \
    --db-instance-class db.t3.micro \
    --engine postgres \
    --engine-version 15.3 \
    --master-username stockon_admin \
    --master-user-password 'YourSecurePassword123!' \
    --allocated-storage 20 \
    --storage-type gp2 \
    --vpc-security-group-ids sg-xxxxxxxx \
    --db-subnet-group-name stockon-db-subnet-group \
    --backup-retention-period 7 \
    --multi-az \
    --storage-encrypted
```

#### 3. Application Deployment (ECS)

```bash
# Create ECR repository
aws ecr create-repository --repository-name stockon-backend
aws ecr create-repository --repository-name stockon-frontend

# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com

# Build and push images
docker build -f deploy/docker/Dockerfile.backend -t stockon-backend .
docker build -f deploy/docker/Dockerfile.frontend -t stockon-frontend .
docker tag stockon-backend:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/stockon-backend:latest
docker tag stockon-frontend:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/stockon-frontend:latest
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/stockon-backend:latest
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/stockon-frontend:latest
```

#### 4. ECS Cluster Setup

```json
{
  "clusterName": "stockon-cluster",
  "services": [
    {
      "serviceName": "stockon-backend",
      "taskDefinition": "stockon-backend-task",
      "desiredCount": 2,
      "loadBalancers": [
        {
          "targetGroupArn": "arn:aws:elasticloadbalancing:us-east-1:123456789012:targetgroup/stockon-backend-tg/xxxxxxxxx",
          "containerName": "stockon-backend",
          "containerPort": 8000
        }
      ]
    }
  ]
}
```

### Google Cloud Platform Deployment

#### 1. Project Setup

```bash
# Create project
gcloud projects create stockon-platform --name="STOCKON Platform"

# Set project
gcloud config set project stockon-platform

# Enable required APIs
gcloud services enable compute.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable iam.googleapis.com
```

#### 2. Database Setup (Cloud SQL)

```bash
# Create Cloud SQL instance
gcloud sql instances create stockon-postgres \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=us-central1

# Create database
gcloud sql databases create stockon --instance=stockon-postgres

# Create user
gcloud sql users create stockon_admin \
    --instance=stockon-postgres \
    --password=YourSecurePassword123!
```

#### 3. Cloud Run Deployment

```bash
# Build and deploy backend
gcloud run deploy stockon-backend \
    --source . \
    --region=us-central1 \
    --platform=managed \
    --allow-unauthenticated \
    --port=8000 \
    --memory=1Gi \
    --cpu=2 \
    --set-env-vars="DATABASE_URL=postgresql://stockon_admin:YourSecurePassword123!@/stockon?host=/cloudsql/stockon-platform:us-central1:stockon-postgres"

# Build and deploy frontend
gcloud run deploy stockon-frontend \
    --source ./stockon-platform \
    --region=us-central1 \
    --platform=managed \
    --allow-unauthenticated \
    --port=3000 \
    --memory=512Mi \
    --cpu=1
```

### Azure Deployment

#### 1. Resource Group Setup

```bash
# Create resource group
az group create --name stockon-rg --location eastus

# Create virtual network
az network vnet create \
    --resource-group stockon-rg \
    --name stockon-vnet \
    --address-prefix 10.0.0.0/16
```

#### 2. Database Setup (Azure Database)

```bash
# Create PostgreSQL server
az postgres server create \
    --resource-group stockon-rg \
    --name stockon-postgres-server \
    --location eastus \
    --admin-user stockon_admin \
    --admin-password 'YourSecurePassword123!' \
    --sku-name GP_Gen5_2 \
    --version 15

# Create database
az postgres db create \
    --resource-group stockon-rg \
    --server-name stockon-postgres-server \
    --name stockon
```

#### 3. Container Instances Deployment

```bash
# Deploy backend
az container create \
    --resource-group stockon-rg \
    --name stockon-backend \
    --image your-registry.azurecr.io/stockon-backend:latest \
    --cpu 2 \
    --memory 4 \
    --ports 8000 \
    --environment-variables \
        DATABASE_URL="postgresql://stockon_admin:YourSecurePassword123!@stockon-postgres-server.postgres.database.azure.com:5432/stockon"

# Deploy frontend
az container create \
    --resource-group stockon-rg \
    --name stockon-frontend \
    --image your-registry.azurecr.io/stockon-frontend:latest \
    --cpu 1 \
    --memory 2 \
    --ports 3000
```

### DigitalOcean Deployment

#### 1. Droplet Setup

```bash
# Create droplets
doctl compute droplet create stockon-backend \
    --size s-2vcpu-4gb \
    --image ubuntu-22-04-x64 \
    --region nyc3 \
    --ssh-keys YOUR_SSH_KEY_ID

doctl compute droplet create stockon-frontend \
    --size s-1vcpu-2gb \
    --image ubuntu-22-04-x64 \
    --region nyc3 \
    --ssh-keys YOUR_SSH_KEY_ID
```

#### 2. Managed Database

```bash
# Create managed database cluster
doctl databases create stockon-db \
    --engine pg \
    --version 15 \
    --size db-s-dev-database \
    --region nyc3 \
    --num-nodes 1
```

#### 3. App Platform Deployment

```yaml
# .do/app.yaml
name: stockon-platform
services:
- name: backend
  source_dir: /
  github:
    repo: your-username/stockon-platform
    branch: main
  run_command: uvicorn main:app --host 0.0.0.0 --port 8000
  http_port: 8000
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: DATABASE_URL
    value: ${db.DATABASE_URL}
- name: frontend
  source_dir: /stockon-platform
  build_command: npm run build
  run_command: npm start
  http_port: 3000
  instance_count: 1
  instance_size_slug: basic-xxs
databases:
- name: db
  engine: PG
  num_nodes: 1
  size: db-s-dev-database
```

---

## Database Setup and Migration Procedures

### 1. Database Initialization

```bash
# Create database schema
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -f supabase/tables/create_tables.sql

# Apply migrations
for migration in $(ls supabase/migrations/*.sql | sort); do
    echo "Applying migration: $(basename $migration)"
    psql -h $DB_HOST -U $DB_USER -d $DB_NAME -f $migration
done
```

### 2. Migration Script

```bash
#!/bin/bash
# scripts/migrate.sh

set -e

DATABASE_URL=${DATABASE_URL:-"postgresql://stockon:stockon_dev@localhost:5432/stockon"}

echo "Starting database migration..."

# Create migrations table if it doesn't exist
psql "$DATABASE_URL" -c "
CREATE TABLE IF NOT EXISTS migrations (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL UNIQUE,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);"

# Get list of migration files
migrations=$(find supabase/migrations -name "*.sql" | sort)

for migration in $migrations; do
    filename=$(basename "$migration")
    
    # Check if migration already applied
    exists=$(psql "$DATABASE_URL" -t -c "SELECT COUNT(*) FROM migrations WHERE filename = '$filename';" | xargs)
    
    if [ "$exists" = "0" ]; then
        echo "Applying migration: $filename"
        psql "$DATABASE_URL" -f "$migration"
        psql "$DATABASE_URL" -c "INSERT INTO migrations (filename) VALUES ('$filename');"
    else
        echo "Skipping migration (already applied): $filename"
    fi
done

echo "Migration completed successfully!"
```

### 3. Production Database Setup

```bash
# Production migration with backup
backup_database() {
    local backup_file="backups/stockon_backup_$(date +%Y%m%d_%H%M%S).sql"
    pg_dump "$DATABASE_URL" > "$backup_file"
    gzip "$backup_file"
    echo "Backup created: ${backup_file}.gz"
}

# Apply migrations with transaction
apply_migration() {
    local migration_file="$1"
    psql "$DATABASE_URL" << EOF
BEGIN;
$(cat "$migration_file")
INSERT INTO migrations (filename) VALUES ('$(basename "$migration_file")');
COMMIT;
EOF
}
```

### 4. Supabase Edge Functions Deployment

```bash
# Deploy all edge functions
supabase functions deploy --no-verify-jwt

# Deploy specific functions
supabase functions deploy risk-assessment
supabase functions deploy portfolio-analysis
supabase functions deploy market-intelligence

# Set function environment variables
supabase secrets set OPENAI_API_KEY=your_openai_key
supabase secrets set ANTHROPIC_API_KEY=your_anthropic_key
supabase secrets set STRIPE_SECRET_KEY=your_stripe_secret
```

---

## Environment Variable Configuration

### 1. Development Environment

```bash
# .env.development
ENVIRONMENT=development
DEBUG=true

# Database
DATABASE_URL=postgresql://stockon:stockon_dev@localhost:5432/stockon
DB_HOST=localhost
DB_PORT=5432
DB_USER=stockon
DB_PASSWORD=stockon_dev
DB_NAME=stockon

# Redis
REDIS_URL=redis://localhost:6379/0
REDIS_PASSWORD=

# Supabase
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# API Keys
OPENAI_API_KEY=sk-your_openai_key
ANTHROPIC_API_KEY=sk-ant-your_anthropic_key
STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
ETHEREUM_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/your_key
POLYGON_RPC_URL=https://polygon-mumbai.g.alchemy.com/v2/your_key

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_ALGORITHM=HS256
JWT_EXPIRATION=86400

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
FROM_EMAIL=noreply@stockon.com

# File Storage
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=jpg,jpeg,png,pdf,doc,docx

# External APIs
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
FINNHUB_API_KEY=your_finnhub_key
COINGECKO_API_KEY=your_coingecko_key

# Monitoring
SENTRY_DSN=your_sentry_dsn
LOG_LEVEL=DEBUG
```

### 2. Production Environment

```bash
# .env.production
ENVIRONMENT=production
DEBUG=false

# Database (Production)
DATABASE_URL=postgresql://stockon_admin:${DB_PASSWORD}@${DB_HOST}:5432/stockon
DB_HOST=your-production-db-host
DB_PORT=5432
DB_USER=stockon_admin
DB_PASSWORD=your_secure_production_password
DB_NAME=stockon

# Redis (Production)
REDIS_URL=redis://:${REDIS_PASSWORD}@your-redis-host:6379/0
REDIS_PASSWORD=your_redis_password

# Supabase (Production)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_production_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_production_service_role_key

# API Keys (Production)
OPENAI_API_KEY=sk-your_production_openai_key
ANTHROPIC_API_KEY=sk-ant-your_production_anthropic_key
STRIPE_PUBLIC_KEY=pk_live_your_stripe_public_key
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key

# JWT (Production)
JWT_SECRET=${JWT_SECRET}  # Use strong secret from secure vault
JWT_ALGORITHM=HS256
JWT_EXPIRATION=3600  # 1 hour for production

# Security
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=3600

# SSL/TLS
SSL_CERT_PATH=/etc/ssl/certs/stockon.crt
SSL_KEY_PATH=/etc/ssl/private/stockon.key

# Monitoring
SENTRY_DSN=https://your_sentry_dsn
LOG_LEVEL=INFO
ENABLE_METRICS=true
METRICS_PORT=9090

# Backup
BACKUP_RETENTION_DAYS=30
BACKUP_S3_BUCKET=your-backup-bucket
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
```

### 3. Environment Variable Validation

```bash
#!/bin/bash
# scripts/validate-env.sh

validate_env() {
    local env_file="$1"
    local required_vars=(
        "DATABASE_URL"
        "JWT_SECRET"
        "OPENAI_API_KEY"
        "SUPABASE_URL"
        "SUPABASE_ANON_KEY"
    )
    
    echo "Validating environment file: $env_file"
    
    for var in "${required_vars[@]}"; do
        if ! grep -q "^$var=" "$env_file"; then
            echo "ERROR: Required variable $var not found in $env_file"
            return 1
        fi
        
        # Check for placeholder values
        value=$(grep "^$var=" "$env_file" | cut -d= -f2)
        if [[ "$value" == *"your_"* ]] || [[ "$value" == *"change_me"* ]]; then
            echo "ERROR: Variable $var contains placeholder value in $env_file"
            return 1
        fi
    done
    
    echo "Environment validation passed for $env_file"
    return 0
}

# Usage
validate_env ".env.production"
```

---

## Frontend Build and Deployment Process

### 1. Build Configuration

```json
// package.json scripts
{
  "scripts": {
    "build": "pnpm build",
    "build:analyze": "ANALYZE=true pnpm build",
    "dev": "vite",
    "preview": "vite preview",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "lint": "eslint src --ext .ts,.tsx",
    "format": "prettier --write src"
  }
}
```

### 2. Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@components': resolve(__dirname, './src/components'),
      '@utils': resolve(__dirname, './src/utils'),
      '@hooks': resolve(__dirname, './src/hooks'),
      '@types': resolve(__dirname, './src/types')
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          supabase: ['@supabase/supabase-js'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu']
        }
      }
    },
    chunkSizeWarningLimit: 1000
  },
  server: {
    port: 3000,
    host: true
  }
})
```

### 3. Docker Frontend Build

```dockerfile
# deploy/docker/Dockerfile.frontend
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build application
RUN pnpm build

# Production stage
FROM nginx:alpine

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY deploy/configs/nginx.conf /etc/nginx/nginx.conf

# Expose port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 4. Multi-stage Build Script

```bash
#!/bin/bash
# scripts/build-frontend.sh

set -e

ENVIRONMENT=${1:-production}
BUILD_DIR="dist"
APP_NAME="stockon-frontend"

echo "Building frontend for environment: $ENVIRONMENT"

# Clean previous build
rm -rf $BUILD_DIR

# Install dependencies
pnpm install --frozen-lockfile

# Run tests
pnpm test --run

# Build for specific environment
if [ "$ENVIRONMENT" = "production" ]; then
    NODE_ENV=production pnpm build
else
    pnpm build
fi

# Build Docker image
docker build -f deploy/docker/Dockerfile.frontend -t $APP_NAME:$ENVIRONMENT .

# Tag for registry
if [ "$ENVIRONMENT" = "production" ]; then
    docker tag $APP_NAME:$ENVIRONMENT your-registry.azurecr.io/$APP_NAME:latest
    docker tag $APP_NAME:$ENVIRONMENT your-registry.azurecr.io/$APP_NAME:$(git rev-parse --short HEAD)
fi

echo "Frontend build completed successfully!"
```

### 5. Static Asset Optimization

```bash
# Optimize images
npx @squoosh/cli --webp '{"quality":80}' public/images/

# Compress CSS/JS
npx terser dist/assets/*.js -o dist/assets/*.js -c -m
npx postcss dist/assets/*.css -o dist/assets/*.css

# Generate service worker
npx workbox generateSW workbox-config.js
```

---

## SSL/TLS Certificate Setup

### 1. Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal setup
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet

# Test renewal
sudo certbot renew --dry-run
```

### 2. Nginx SSL Configuration

```nginx
# deploy/configs/nginx.conf
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # SSL Security
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # HSTS
    add_header Strict-Transport-Security "max-age=63072000" always;
    
    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";
    
    # Root directory
    root /usr/share/nginx/html;
    index index.html;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Frontend routing
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API proxy
    location /api/ {
        proxy_pass http://backend:8000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # Supabase proxy
    location /supabase/ {
        proxy_pass https://your-project.supabase.co/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Static files caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 3. AWS Certificate Manager

```bash
# Request SSL certificate
aws acm request-certificate \
    --domain-name yourdomain.com \
    --subject-alternative-names www.yourdomain.com \
    --validation-method DNS \
    --region us-east-1

# Get certificate ARN
CERT_ARN=$(aws acm list-certificates --query 'CertificateSummaryList[0].CertificateArn' --output text)

# Add CNAME record for domain validation
# (Configure in your DNS provider based on validation DNS record provided by ACM)
```

### 4. CloudFlare SSL

```bash
# CloudFlare API setup
curl -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/ssl/certificate_packs" \
     -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
     -H "Content-Type: application/json" \
     --data '{"type":"advanced","hosts":["yourdomain.com","www.yourdomain.com"],"settings":{"min_tls_version":"1.2"}}'
```

---

## Domain Configuration

### 1. DNS Configuration

#### A Record Setup
```bash
# Main domain
yourdomain.com.        A     203.0.113.1
www.yourdomain.com.    A     203.0.113.1
api.yourdomain.com.    A     203.0.113.1
```

#### CNAME Setup
```bash
# Subdomain aliases
app.yourdomain.com.    CNAME your-app.herokuapp.com.
cdn.yourdomain.com.    CNAME your-cdn.cloudfront.net.
```

#### CloudFlare Configuration
```bash
# Configure CloudFlare DNS via API
curl -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/dns_records" \
     -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
     -H "Content-Type: application/json" \
     --data '{"type":"A","name":"yourdomain.com","content":"203.0.113.1","ttl":1}'
```

### 2. Domain Validation Script

```bash
#!/bin/bash
# scripts/validate-domain.sh

DOMAIN="$1"

if [ -z "$DOMAIN" ]; then
    echo "Usage: $0 <domain>"
    exit 1
fi

echo "Validating domain: $DOMAIN"

# Check DNS resolution
if ! dig +short "$DOMAIN" > /dev/null; then
    echo "ERROR: DNS resolution failed for $DOMAIN"
    exit 1
fi

# Check SSL certificate
if ! openssl s_client -connect "$DOMAIN:443" -servername "$DOMAIN" < /dev/null 2>/dev/null | openssl x509 -noout -dates > /dev/null; then
    echo "ERROR: SSL certificate check failed for $DOMAIN"
    exit 1
fi

# Check HTTP response
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://$DOMAIN")
if [ "$HTTP_CODE" -eq 200 ] || [ "$HTTP_CODE" -eq 301 ] || [ "$HTTP_CODE" -eq 302 ]; then
    echo "Domain validation passed for $DOMAIN"
else
    echo "WARNING: HTTP response code $HTTP_CODE for $DOMAIN"
fi
```

---

## Load Balancer and Scaling Setup

### 1. AWS Application Load Balancer

```bash
# Create Application Load Balancer
aws elbv2 create-load-balancer \
    --name stockon-alb \
    --subnets subnet-xxxxxxxx subnet-yyyyyyyy \
    --security-groups sg-xxxxxxxx \
    --scheme internet-facing \
    --type application \
    --ip-address-type ipv4

# Create target group
aws elbv2 create-target-group \
    --name stockon-backend-tg \
    --protocol HTTP \
    --port 8000 \
    --vpc-id vpc-xxxxxxxx \
    --target-type instance \
    --health-check-path /health \
    --health-check-interval-seconds 30 \
    --health-check-timeout-seconds 5 \
    --healthy-threshold-count 2 \
    --unhealthy-threshold-count 3

# Create listener
aws elbv2 create-listener \
    --load-balancer-arn $ALB_ARN \
    --protocol HTTPS \
    --port 443 \
    --certificates CertificateArn=$CERT_ARN \
    --default-actions Type=forward,TargetGroupArn=$TG_ARN

# Register targets
aws elbv2 register-targets \
    --target-group-arn $TG_ARN \
    --targets Id=i-xxxxxxxx,Port=8000 Id=i-yyyyyyyy,Port=8000
```

### 2. Nginx Load Balancer Configuration

```nginx
# /etc/nginx/sites-available/stockon-load-balancer
upstream backend_servers {
    least_conn;
    server backend1:8000 weight=1 max_fails=3 fail_timeout=30s;
    server backend2:8000 weight=1 max_fails=3 fail_timeout=30s;
    server backend3:8000 weight=1 max_fails=3 fail_timeout=30s;
    
    # Health check
    keepalive 32;
}

server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    # SSL configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # Load balancing
    location /api/ {
        proxy_pass http://backend_servers/;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Load balancing directives
        proxy_next_upstream error timeout invalid_header http_500 http_502 http_503;
        proxy_next_upstream_tries 3;
        proxy_next_upstream_timeout 10s;
    }
    
    # Static files
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 3. Horizontal Pod Autoscaler (Kubernetes)

```yaml
# k8s/hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: stockon-backend-hpa
  namespace: stockon
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: stockon-backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 50
        periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
      - type: Percent
        value: 100
        periodSeconds: 15
```

### 4. Auto Scaling Script

```bash
#!/bin/bash
# scripts/auto-scale.sh

MONITORING_ENDPOINT="http://localhost:8000/metrics"
MIN_INSTANCES=2
MAX_INSTANCES=10
TARGET_CPU=70

check_cpu_usage() {
    # Get CPU usage from monitoring endpoint
    CPU_USAGE=$(curl -s "$MONITORING_ENDPOINT" | grep "process_cpu_percent" | awk '{print $2}')
    echo "$CPU_USAGE"
}

scale_up() {
    echo "Scaling up instances..."
    CURRENT_INSTANCES=$(docker-compose -f deploy/docker/docker-compose.yml ps -q | wc -l)
    if [ "$CURRENT_INSTANCES" -lt "$MAX_INSTANCES" ]; then
        docker-compose -f deploy/docker/docker-compose.yml up -d --scale backend=3
    fi
}

scale_down() {
    echo "Scaling down instances..."
    CURRENT_INSTANCES=$(docker-compose -f deploy/docker/docker-compose.yml ps -q | wc -l)
    if [ "$CURRENT_INSTANCES" -gt "$MIN_INSTANCES" ]; then
        docker-compose -f deploy/docker/docker-compose.yml up -d --scale backend=2
    fi
}

# Main loop
while true; do
    CPU_USAGE=$(check_cpu_usage)
    
    if (( $(echo "$CPU_USAGE > $TARGET_CPU" | bc -l) )); then
        scale_up
    elif (( $(echo "$CPU_USAGE < 30" | bc -l) )); then
        scale_down
    fi
    
    sleep 60
done
```

---

## Monitoring and Logging Configuration

### 1. Prometheus Configuration

```yaml
# infrastructure/monitoring/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093

scrape_configs:
  - job_name: 'stockon-backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: '/metrics'
    scrape_interval: 5s

  - job_name: 'stockon-frontend'
    static_configs:
      - targets: ['frontend:3000']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'postgres'
    static_configs:
      - targets: ['postgres-exporter:9187']

  - job_name: 'redis'
    static_configs:
      - targets: ['redis-exporter:9121']

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']
```

### 2. Alert Rules

```yaml
# infrastructure/monitoring/alert_rules.yml
groups:
- name: stockon.rules
  rules:
  - alert: HighCPUUsage
    expr: cpu_usage_percent > 80
    for: 2m
    labels:
      severity: warning
    annotations:
      summary: "High CPU usage detected"
      description: "CPU usage is above 80% for more than 2 minutes"

  - alert: HighMemoryUsage
    expr: memory_usage_percent > 85
    for: 2m
    labels:
      severity: warning
    annotations:
      summary: "High memory usage detected"
      description: "Memory usage is above 85% for more than 2 minutes"

  - alert: DatabaseDown
    expr: pg_up == 0
    for: 1m
    labels:
      severity: critical
    annotations:
      summary: "Database is down"
      description: "PostgreSQL database is not responding"

  - alert: HighErrorRate
    expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "High error rate detected"
      description: "Error rate is above 10% for the last 5 minutes"
```

### 3. Grafana Dashboard Configuration

```json
{
  "dashboard": {
    "title": "STOCKON Platform Overview",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{method}} {{status}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Active Users",
        "type": "stat",
        "targets": [
          {
            "expr": "active_users_total",
            "legendFormat": "Active Users"
          }
        ]
      }
    ]
  }
}
```

### 4. ELK Stack Setup

```yaml
# docker-compose.monitoring.yml
version: '3.8'

services:
  elasticsearch:
    image: elasticsearch:8.8.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - ES_JAVA_OPTS=-Xms1g -Xmx1g
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  logstash:
    image: logstash:8.8.0
    volumes:
      - ./infrastructure/logstash/pipeline:/usr/share/logstash/pipeline
      - ./infrastructure/logstash/config:/usr/share/logstash/config
    ports:
      - "5044:5044"
    depends_on:
      - elasticsearch

  kibana:
    image: kibana:8.8.0
    ports:
      - "5601:5601"
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    depends_on:
      - elasticsearch

  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./infrastructure/monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana:latest
    volumes:
      - grafana_data:/var/lib/grafana
      - ./infrastructure/monitoring/grafana/dashboards:/etc/grafana/provisioning/dashboards
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin

volumes:
  elasticsearch_data:
  prometheus_data:
  grafana_data:
```

### 5. Application Metrics

```python
# monitoring/metrics.py
from prometheus_client import Counter, Histogram, Gauge, generate_latest
import time
import psutil
from functools import wraps

# Metrics
REQUEST_COUNT = Counter('http_requests_total', 'Total HTTP requests', ['method', 'endpoint', 'status'])
REQUEST_DURATION = Histogram('http_request_duration_seconds', 'HTTP request duration')
ACTIVE_USERS = Gauge('active_users_total', 'Number of active users')
CPU_USAGE = Gauge('cpu_usage_percent', 'CPU usage percentage')
MEMORY_USAGE = Gauge('memory_usage_percent', 'Memory usage percentage')

def monitor_performance(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start_time = time.time()
        
        try:
            result = func(*args, **kwargs)
            REQUEST_COUNT.labels(method='GET', endpoint=func.__name__, status='200').inc()
            return result
        except Exception as e:
            REQUEST_COUNT.labels(method='GET', endpoint=func.__name__, status='500').inc()
            raise
        finally:
            duration = time.time() - start_time
            REQUEST_DURATION.observe(duration)
    
    return wrapper

def update_system_metrics():
    """Update system resource metrics"""
    CPU_USAGE.set(psutil.cpu_percent())
    MEMORY_USAGE.set(psutil.virtual_memory().percent)

# FastAPI endpoint for metrics
from fastapi import FastAPI

app = FastAPI()

@app.get("/metrics")
async def metrics():
    update_system_metrics()
    return generate_latest()
```

---

## Troubleshooting Common Issues

### 1. Database Connection Issues

#### Problem: "Connection refused" to PostgreSQL

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check connection
psql -h localhost -U stockon -d stockon -c "SELECT version();"

# Check logs
sudo tail -f /var/log/postgresql/postgresql-*.log

# Common fixes
sudo systemctl restart postgresql
sudo -u postgres psql -c "ALTER USER stockon WITH PASSWORD 'new_password';"
```

#### Problem: "database does not exist"

```bash
# Create database
createdb -h localhost -U stockon stockon

# Or via psql
sudo -u postgres psql -c "CREATE DATABASE stockon OWNER stockon;"
```

### 2. Docker Issues

#### Problem: Container won't start

```bash
# Check logs
docker-compose logs -f [service_name]

# Check container status
docker ps -a

# Restart specific service
docker-compose restart [service_name]

# Rebuild and start
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

#### Problem: Port already in use

```bash
# Find process using port
sudo netstat -tlnp | grep :8000
sudo lsof -i :8000

# Kill process
sudo kill -9 [PID]

# Or change port in docker-compose.yml
```

### 3. Backend API Issues

#### Problem: API returns 500 error

```bash
# Check API logs
curl http://localhost:8000/health
curl http://localhost:8000/docs

# Check application logs
docker-compose logs backend-api

# Common fixes
# 1. Check environment variables
docker-compose exec backend-api env | grep DATABASE_URL

# 2. Test database connection
docker-compose exec backend-api python -c "
import psycopg2
from os import environ
conn = psycopg2.connect(environ['DATABASE_URL'])
print('Database connection successful')
"

# 3. Check Python dependencies
docker-compose exec backend-api pip list
```

### 4. Frontend Build Issues

#### Problem: Build fails with TypeScript errors

```bash
# Check TypeScript configuration
npx tsc --noEmit

# Fix common issues
# 1. Update dependencies
pnpm update

# 2. Clear cache
rm -rf node_modules dist .vite
pnpm install

# 3. Check import paths
find src -name "*.ts" -exec grep -l "from '" {} \; | head -10
```

### 5. SSL/TLS Issues

#### Problem: SSL certificate not working

```bash
# Check certificate status
sudo certbot certificates

# Renew certificate
sudo certbot renew

# Test configuration
sudo nginx -t
sudo systemctl reload nginx

# Check certificate chain
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com
```

### 6. Performance Issues

#### Problem: High CPU/Memory usage

```bash
# Check system resources
htop
free -h
df -h

# Check Docker stats
docker stats

# Monitor specific container
docker stats [container_name]

# Check for memory leaks
docker exec [container_name] ps aux
```

#### Problem: Slow database queries

```sql
-- Enable query logging
ALTER SYSTEM SET log_statement = 'all';
ALTER SYSTEM SET log_min_duration_statement = 1000; -- Log queries > 1s
SELECT pg_reload_conf();

-- Check slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Check database size
SELECT pg_size_pretty(pg_database_size('stockon'));
```

---

## Security Best Practices

### 1. Container Security

```dockerfile
# Use specific version tags
FROM node:18.16.0-alpine AS builder

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Use non-root user
USER nextjs

# Security scanning
RUN npm audit --audit-level high
RUN npm ci --only=production && npm cache clean --force
```

### 2. Network Security

```bash
# Firewall configuration (ufw)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Fail2ban configuration
sudo apt install fail2ban
sudo systemctl enable fail2ban
```

### 3. Database Security

```sql
-- Create dedicated database user
CREATE USER stockon_app WITH PASSWORD 'secure_password_here';
GRANT CONNECT ON DATABASE stockon TO stockon_app;
GRANT USAGE ON SCHEMA public TO stockon_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO stockon_app;

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create security policies
CREATE POLICY "Users can only access own data" ON users
    FOR ALL USING (auth.uid() = id);
```

### 4. API Security

```python
# security.py
from fastapi import HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from datetime import datetime, timedelta

security = HTTPBearer()

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials"
            )
        return user_id
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )

# Rate limiting
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)

app = FastAPI()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.post("/api/data")
@limiter.limit("10/minute")
async def create_data(request: Request, data: DataModel, user=Depends(verify_token)):
    return {"message": "Data created successfully"}
```

### 5. Environment Security

```bash
# Secure environment file
chmod 600 .env.production
chown app:app .env.production

# Use secrets management
# AWS Secrets Manager
aws secretsmanager create-secret \
    --name "stockon/database-password" \
    --secret-string '{"password":"your_password"}'

# Kubernetes secrets
kubectl create secret generic stockon-secrets \
    --from-literal=database-password=your_password \
    --from-literal=jwt-secret=your_jwt_secret

# Vault integration
vault kv put secret/stockon \
    database_password="your_password" \
    jwt_secret="your_jwt_secret"
```

---

## Performance Optimization Guidelines

### 1. Database Optimization

```sql
-- Index optimization
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_transactions_user_date ON transactions(user_id, created_at);

-- Query optimization
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'user@example.com';

-- Connection pooling
-- Add to postgresql.conf
max_connections = 200
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
```

### 2. Redis Caching

```python
# redis_config.py
import redis
from redis.connection import ConnectionPool

# Connection pool
redis_pool = ConnectionPool(
    host='localhost',
    port=6379,
    db=0,
    password=None,
    max_connections=20,
    decode_responses=True
)

r = redis.Redis(connection_pool=redis_pool)

# Caching strategies
def cache_user_profile(user_id: str):
    # Try to get from cache
    cached = r.get(f"user:{user_id}")
    if cached:
        return json.loads(cached)
    
    # If not in cache, get from database
    user = get_user_from_db(user_id)
    
    # Store in cache for 1 hour
    r.setex(f"user:{user_id}", 3600, json.dumps(user))
    return user

# Invalidate cache on updates
def update_user_profile(user_id: str, data: dict):
    # Update database
    updated_user = update_user_in_db(user_id, data)
    
    # Invalidate cache
    r.delete(f"user:{user_id}")
    
    return updated_user
```

### 3. CDN Configuration

```bash
# CloudFlare caching rules
curl -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/pagerules" \
     -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
     -H "Content-Type: application/json" \
     --data '{
       "targets": [{"target":"url","constraint":{"operator":"matches","value":"*.js"}}],
       "actions": [{"id":"cache_level","value":"cache_everything"}],
       "status":"active",
       "priority":1
     }'
```

### 4. Application Performance

```typescript
// performance.ts
import { lazy, Suspense } from 'react'

// Code splitting
const Dashboard = lazy(() => import('./components/Dashboard'))
const Analytics = lazy(() => import('./components/Analytics'))

// Memoization
import { memo } from 'react'

interface Props {
  data: any[]
}

const OptimizedComponent = memo<Props>(({ data }) => {
  return <div>{data.map(item => <Item key={item.id} {...item} />)}</div>
})

// Virtual scrolling for large lists
import { FixedSizeList as List } from 'react-window'

const VirtualizedList = ({ items }) => (
  <List
    height={600}
    itemCount={items.length}
    itemSize={35}
    itemData={items}
  >
    {({ index, style, data }) => (
      <div style={style}>
        {data[index].name}
      </div>
    )}
  </List>
)
```

### 5. Monitoring and Alerting

```python
# performance_monitor.py
import time
import psutil
from prometheus_client import Gauge, Counter

# Performance metrics
RESPONSE_TIME = Gauge('api_response_time_seconds', 'API response time', ['endpoint'])
CPU_USAGE = Gauge('system_cpu_usage_percent', 'System CPU usage')
MEMORY_USAGE = Gauge('system_memory_usage_percent', 'System memory usage')
ERROR_COUNT = Counter('api_errors_total', 'API errors', ['endpoint', 'status_code'])

def monitor_performance(func):
    def wrapper(*args, **kwargs):
        start_time = time.time()
        endpoint = func.__name__
        
        try:
            result = func(*args, **kwargs)
            ERROR_COUNT.labels(endpoint=endpoint, status_code='200').inc()
            return result
        except Exception as e:
            ERROR_COUNT.labels(endpoint=endpoint, status_code='500').inc()
            raise
        finally:
            duration = time.time() - start_time
            RESPONSE_TIME.labels(endpoint=endpoint).set(duration)
    
    return wrapper

def update_system_metrics():
    CPU_USAGE.set(psutil.cpu_percent())
    MEMORY_USAGE.set(psutil.virtual_memory().percent)
```

---

## Deployment Checklist

### Pre-deployment
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrations tested
- [ ] SSL certificates obtained
- [ ] Domain DNS configured
- [ ] Backup strategy in place
- [ ] Monitoring and alerting configured
- [ ] Security scan completed
- [ ] Performance testing completed

### During deployment
- [ ] Database backup created
- [ ] Services stopped gracefully
- [ ] Code deployed
- [ ] Database migrations applied
- [ ] Services restarted
- [ ] Health checks passing
- [ ] SSL configuration validated
- [ ] Performance baseline verified

### Post-deployment
- [ ] Application accessible
- [ ] All features working
- [ ] Database connections stable
- [ ] Monitoring dashboards updated
- [ ] Error rates normal
- [ ] Response times within SLA
- [ ] Documentation updated
- [ ] Team notified
- [ ] Rollback plan ready

---

## Emergency Procedures

### 1. Rollback Procedure

```bash
#!/bin/bash
# scripts/emergency-rollback.sh

BACKUP_VERSION="$1"
if [ -z "$BACKUP_VERSION" ]; then
    echo "Usage: $0 <backup_version>"
    echo "Available backups:"
    ls -la backups/
    exit 1
fi

echo "Starting emergency rollback to version: $BACKUP_VERSION"

# Stop services
docker-compose -f deploy/docker/docker-compose.yml down

# Restore database
psql "$DATABASE_URL" < "backups/stockon_backup_${BACKUP_VERSION}.sql"

# Restore application code
git checkout "$BACKUP_VERSION"

# Restart services
docker-compose -f deploy/docker/docker-compose.yml up -d

# Verify deployment
sleep 30
curl -f http://localhost:8000/health || echo "Health check failed"

echo "Rollback completed to version: $BACKUP_VERSION"
```

### 2. Disaster Recovery

```bash
# Full system recovery script
#!/bin/bash
# scripts/disaster-recovery.sh

BACKUP_DATE="$1"
DB_BACKUP="backups/stockon_backup_${BACKUP_DATE}.sql"

if [ ! -f "$DB_BACKUP" ]; then
    echo "Database backup not found: $DB_BACKUP"
    exit 1
fi

# Recreate infrastructure
terraform destroy -auto-approve
terraform apply -auto-approve

# Restore services
docker-compose up -d

# Restore database
docker exec -i postgres_container psql -U stockon -d stockon < "$DB_BACKUP"

# Verify recovery
./scripts/health-check.sh

echo "Disaster recovery completed"
```

---

## Support and Maintenance

### Regular Maintenance Tasks

```bash
# Weekly maintenance script
#!/bin/bash
# scripts/weekly-maintenance.sh

echo "Starting weekly maintenance..."

# Update system packages
sudo apt update && sudo apt upgrade -y

# Clean Docker system
docker system prune -f
docker volume prune -f

# Database maintenance
psql "$DATABASE_URL" -c "VACUUM ANALYZE;"
psql "$DATABASE_URL" -c "REINDEX DATABASE stockon;"

# Update SSL certificates
sudo certbot renew --quiet

# Rotate logs
sudo logrotate -f /etc/logrotate.conf

# Backup verification
./scripts/verify-backups.sh

echo "Weekly maintenance completed"
```

### Health Check Script

```bash
#!/bin/bash
# scripts/health-check.sh

set -e

echo "Running comprehensive health checks..."

# Database connectivity
psql "$DATABASE_URL" -c "SELECT 1;" > /dev/null
echo "✅ Database: OK"

# Redis connectivity
redis-cli ping > /dev/null
echo "✅ Redis: OK"

# Backend API health
curl -f http://localhost:8000/health > /dev/null
echo "✅ Backend API: OK"

# Frontend availability
curl -f http://localhost:3000 > /dev/null
echo "✅ Frontend: OK"

# SSL certificate validity
SSL_EXPIRY=$(echo | openssl s_client -servername localhost -connect localhost:443 2>/dev/null | openssl x509 -noout -dates | grep notAfter | cut -d= -f2)
SSL_EXPIRY_EPOCH=$(date -d "$SSL_EXPIRY" +%s)
CURRENT_EPOCH=$(date +%s)
DAYS_TO_EXPIRY=$(( (SSL_EXPIRY_EPOCH - CURRENT_EPOCH) / 86400 ))

if [ "$DAYS_TO_EXPIRY" -lt 30 ]; then
    echo "⚠️  SSL certificate expires in $DAYS_TO_EXPIRY days"
else
    echo "✅ SSL Certificate: OK ($DAYS_TO_EXPIRY days remaining)"
fi

# Disk space
DISK_USAGE=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ "$DISK_USAGE" -gt 80 ]; then
    echo "⚠️  Disk usage: ${DISK_USAGE}%"
else
    echo "✅ Disk Space: OK (${DISK_USAGE}% used)"
fi

# Memory usage
MEMORY_USAGE=$(free | grep Mem | awk '{printf "%.1f", $3/$2 * 100.0}')
if (( $(echo "$MEMORY_USAGE > 85" | bc -l) )); then
    echo "⚠️  Memory usage: ${MEMORY_USAGE}%"
else
    echo "✅ Memory: OK (${MEMORY_USAGE}% used)"
fi

echo "Health check completed successfully!"
```

---

## Conclusion

This comprehensive deployment guide provides DevOps engineers with detailed instructions for deploying the STOCKON platform across multiple cloud providers. The guide covers:

- **Prerequisites**: Complete system requirements and dependencies
- **Multi-cloud Deployment**: AWS, GCP, Azure, and DigitalOcean procedures
- **Database Management**: Setup, migrations, and optimization
- **Environment Configuration**: Secure environment variable management
- **Frontend Deployment**: Build process and optimization
- **Security**: SSL/TLS, authentication, and best practices
- **Monitoring**: Comprehensive observability setup
- **Troubleshooting**: Common issues and solutions
- **Performance**: Optimization guidelines and caching strategies

The STOCKON platform is now ready for production deployment with proper security, monitoring, and maintenance procedures in place.

For additional support or questions, refer to the technical documentation or contact the development team.

---

**Document Version**: 1.0.0  
**Last Updated**: November 3, 2025  
**Platform Version**: STOCKON Unified 1.0.0  
**Status**: Production Ready ✅
