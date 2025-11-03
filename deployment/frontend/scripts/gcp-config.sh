#!/bin/bash

# GCP Cloud Storage Deployment Configuration
# Source this file to load GCP configuration

# GCP Configuration
GCP_PROJECT=${GCP_PROJECT:-"your-gcp-project"}
GCS_BUCKET_REGION=${GCS_BUCKET_REGION:-"us-central1"}

# Cloud Storage Bucket Configuration
case $ENVIRONMENT in
    staging)
        GCS_BUCKET=${GCS_BUCKET:-"your-app-staging-frontend"}
        CLOUDFRONT_DISTRIBUTION_ID=${CLOUDFRONT_DISTRIBUTION_ID:-"1234567890"}
        ;;
    production)
        GCS_BUCKET=${GCS_BUCKET:-"your-app-production-frontend"}
        CLOUDFRONT_DISTRIBUTION_ID=${CLOUDFRONT_DISTRIBUTION_ID:-"1234567890"}
        ;;
esac

# Cloud CDN Configuration
if [ -n "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
    CLOUDFRONT_DOMAIN="cdn.googleapis.com/$CLOUDFRONT_DISTRIBUTION_ID"
fi

# Set GCP project
gcloud config set project "$GCP_PROJECT"

# Check if gcloud is authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q "."; then
    echo "❌ gcloud not authenticated. Please run 'gcloud auth login' first."
    exit 1
fi

# Validate configuration
if [ -z "$GCS_BUCKET" ]; then
    echo "❌ GCS_BUCKET not set"
    exit 1
fi

# Check if Cloud Storage bucket exists
if ! gsutil ls -b "gs://$GCS_BUCKET" >/dev/null 2>&1; then
    echo "❌ Cloud Storage bucket 'gs://$GCS_BUCKET' does not exist or you don't have access"
    exit 1
fi

echo "✅ GCP configuration validated"
echo "Project: $GCP_PROJECT"
echo "GCS Bucket: gs://$GCS_BUCKET"
echo "Bucket Region: $GCS_BUCKET_REGION"
if [ -n "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
    echo "Cloud CDN Distribution: $CLOUDFRONT_DISTRIBUTION_ID"
    echo "CDN URL: https://$CLOUDFRONT_DOMAIN"
fi