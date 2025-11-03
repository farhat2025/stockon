#!/bin/bash

# Frontend Deployment Script for Multiple Cloud Providers
# Supports AWS S3, GCP Cloud Storage, Azure Blob Storage, and Vercel

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$SCRIPT_DIR")")"
ENVIRONMENT=${1:-production}
PROVIDER=${2:-vercel}

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🚀 Deploying frontend to ${PROVIDER} (${ENVIRONMENT})${NC}"

print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Validate inputs
if [[ ! "$ENVIRONMENT" =~ ^(staging|production)$ ]]; then
    print_error "Invalid environment: $ENVIRONMENT (must be 'staging' or 'production')"
    exit 1
fi

if [[ ! "$PROVIDER" =~ ^(vercel|aws|gcp|azure|netlify)$ ]]; then
    print_error "Invalid provider: $PROVIDER (supported: vercel, aws, gcp, azure, netlify)"
    exit 1
fi

# Change to project root
cd "$PROJECT_ROOT"

# Check if build exists
if [ ! -d "dist" ]; then
    print_error "Build directory not found. Run 'npm run build' first."
    exit 1
fi

# Function to deploy to Vercel
deploy_vercel() {
    print_status "Deploying to Vercel..."
    
    # Check if vercel CLI is installed
    if ! command -v vercel >/dev/null 2>&1; then
        print_warning "Vercel CLI not found. Installing..."
        npm install -g vercel
    fi
    
    # Deploy
    if [ "$ENVIRONMENT" = "production" ]; then
        vercel --prod --yes
    else
        vercel --token "$VERCEL_TOKEN"
    fi
    
    print_status "Deployed to Vercel successfully!"
}

# Function to deploy to AWS S3
deploy_aws() {
    print_status "Deploying to AWS S3..."
    
    # Check if AWS CLI is installed
    if ! command -v aws >/dev/null 2>&1; then
        print_error "AWS CLI not found. Please install it first."
        exit 1
    fi
    
    # Load configuration
    source "$SCRIPT_DIR/aws-config.sh"
    
    # Sync files to S3
    aws s3 sync dist/ "s3://$S3_BUCKET" \
        --delete \
        --cache-control "public, max-age=31536000" \
        --exclude "*.html" \
        --include "*.html" \
        --cache-control "public, max-age=0, must-revalidate"
    
    # Create CloudFront invalidation if configured
    if [ -n "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
        print_status "Creating CloudFront invalidation..."
        aws cloudfront create-invalidation \
            --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
            --paths "/*"
    fi
    
    print_status "Deployed to AWS S3 successfully!"
}

# Function to deploy to GCP Cloud Storage
deploy_gcp() {
    print_status "Deploying to GCP Cloud Storage..."
    
    # Check if gcloud CLI is installed
    if ! command -v gsutil >/dev/null 2>&1; then
        print_error "gsutil not found. Please install Google Cloud SDK first."
        exit 1
    fi
    
    # Load configuration
    source "$SCRIPT_DIR/gcp-config.sh"
    
    # Upload files to GCS
    gsutil -m rsync -r -d -c "public, max-age=31536000" dist/ "gs://$GCS_BUCKET/"
    
    # Set HTML files to no-cache
    gsutil -m setmeta -h "Cache-Control:public, max-age=0, must-revalidate" \
        "gs://$GCS_BUCKET/**/*.html"
    
    # Invalidate Cloud CDN cache if configured
    if [ -n "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
        print_status "Creating Cloud CDN cache invalidation..."
        gcloud compute url-maps invalidate-cdn-cache "$CLOUDFRONT_DISTRIBUTION_ID" --path="/*"
    fi
    
    print_status "Deployed to GCP Cloud Storage successfully!"
}

# Function to deploy to Azure Blob Storage
deploy_azure() {
    print_status "Deploying to Azure Blob Storage..."
    
    # Check if Azure CLI is installed
    if ! command -v az >/dev/null 2>&1; then
        print_error "Azure CLI not found. Please install it first."
        exit 1
    fi
    
    # Load configuration
    source "$SCRIPT_DIR/azure-config.sh"
    
    # Upload files to Blob Storage
    az storage blob upload-batch \
        --destination "$AZURE_CONTAINER" \
        --source dist/ \
        --account-name "$AZURE_ACCOUNT_NAME" \
        --account-key "$AZURE_ACCOUNT_KEY" \
        --overwrite
    
    # Set cache headers for static assets
    for file in dist/assets/*; do
        if [ -f "$file" ]; then
            filename=$(basename "$file")
            az storage blob set-meta \
                --account-name "$AZURE_ACCOUNT_NAME" \
                --account-key "$AZURE_ACCOUNT_KEY" \
                --container-name "$AZURE_CONTAINER" \
                --name "assets/$filename" \
                --metadata CacheControl="public,max-age=31536000"
        fi
    done
    
    # Set no-cache for HTML files
    for file in dist/*.html; do
        if [ -f "$file" ]; then
            filename=$(basename "$file")
            az storage blob set-meta \
                --account-name "$AZURE_ACCOUNT_NAME" \
                --account-key "$AZURE_ACCOUNT_KEY" \
                --container-name "$AZURE_CONTAINER" \
                --name "$filename" \
                --metadata CacheControl="public,max-age=0,must-revalidate"
        fi
    done
    
    print_status "Deployed to Azure Blob Storage successfully!"
}

# Function to deploy to Netlify
deploy_netlify() {
    print_status "Deploying to Netlify..."
    
    # Check if netlify CLI is installed
    if ! command -v netlify >/dev/null 2>&1; then
        print_warning "Netlify CLI not found. Installing..."
        npm install -g netlify-cli
    fi
    
    # Deploy
    netlify deploy --prod --dir=dist
    
    print_status "Deployed to Netlify successfully!"
}

# Main deployment logic
case $PROVIDER in
    vercel)
        deploy_vercel
        ;;
    aws)
        deploy_aws
        ;;
    gcp)
        deploy_gcp
        ;;
    azure)
        deploy_azure
        ;;
    netlify)
        deploy_netlify
        ;;
    *)
        print_error "Unsupported provider: $PROVIDER"
        exit 1
        ;;
esac

# Post-deployment tasks
print_status "Running post-deployment tasks..."

# Generate deployment report
cat > "deployment-report.json" << EOF
{
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "environment": "$ENVIRONMENT",
  "provider": "$PROVIDER",
  "commit": "$(git rev-parse HEAD 2>/dev/null || echo 'unknown')",
  "branch": "$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'unknown')",
  "build_size": "$(du -sh dist/ | cut -f1)"
}
EOF

print_status "Deployment report saved to deployment-report.json"

# Run smoke tests if configured
if [ "$RUN_SMOKE_TESTS" = "true" ]; then
    print_status "Running smoke tests..."
    ./scripts/smoke-test.sh "$PROVIDER" "$ENVIRONMENT"
fi

# Notify Slack if configured
if [ -n "$SLACK_WEBHOOK_URL" ]; then
    print_status "Sending Slack notification..."
    curl -X POST -H 'Content-type: application/json' \
        --data "{\"text\":\"Frontend deployed to $PROVIDER ($ENVIRONMENT)\"}" \
        "$SLACK_WEBHOOK_URL"
fi

print_status "✅ Deployment completed successfully!"
echo ""
echo -e "${BLUE}📋 Deployment Summary:${NC}"
echo "Environment: $ENVIRONMENT"
echo "Provider: $PROVIDER"
echo "Build size: $(du -sh dist/ | cut -f1)"
echo "Timestamp: $(date)"

# Show URLs based on provider
case $PROVIDER in
    vercel)
        if [ -n "$VERCEL_URL" ]; then
            echo "URL: https://$VERCEL_URL"
        fi
        ;;
    netlify)
        echo "Check Netlify dashboard for URL"
        ;;
    aws)
        if [ -n "$S3_BUCKET" ]; then
            echo "S3 Bucket: $S3_BUCKET"
            echo "CloudFront URL: https://$CLOUDFRONT_DOMAIN"
        fi
        ;;
    gcp)
        if [ -n "$GCS_BUCKET" ]; then
            echo "GCS Bucket: $GCS_BUCKET"
        fi
        ;;
    azure)
        if [ -n "$AZURE_CONTAINER" ]; then
            echo "Blob Container: $AZURE_CONTAINER"
            echo "CDN URL: https://$AZURE_CDN_ENDPOINT"
        fi
        ;;
esac