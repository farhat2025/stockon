#!/bin/bash

# AWS S3 Deployment Configuration
# Source this file to load AWS configuration

# AWS Configuration
AWS_REGION=${AWS_REGION:-us-east-1}

# S3 Bucket Configuration
case $ENVIRONMENT in
    staging)
        S3_BUCKET=${S3_BUCKET:-"your-app-staging-frontend"}
        CLOUDFRONT_DISTRIBUTION_ID=${CLOUDFRONT_DISTRIBUTION_ID:-"E1234567890ABC"}
        ;;
    production)
        S3_BUCKET=${S3_BUCKET:-"your-app-production-frontend"}
        CLOUDFRONT_DISTRIBUTION_ID=${CLOUDFRONT_DISTRIBUTION_ID:-"E1234567890ABC"}
        ;;
esac

# CloudFront Domain
CLOUDFRONT_DOMAIN="${CLOUDFRONT_DISTRIBUTION_ID}.cloudfront.net"

# Additional AWS Configuration
AWS_DEFAULT_REGION=$AWS_REGION
export AWS_DEFAULT_REGION

# Check if AWS credentials are configured
if ! aws sts get-caller-identity >/dev/null 2>&1; then
    echo "❌ AWS credentials not configured. Please run 'aws configure' first."
    echo "Or set the following environment variables:"
    echo "  AWS_ACCESS_KEY_ID"
    echo "  AWS_SECRET_ACCESS_KEY"
    echo "  AWS_SESSION_TOKEN (if using temporary credentials)"
    exit 1
fi

# Validate configuration
if [ -z "$S3_BUCKET" ]; then
    echo "❌ S3_BUCKET not set"
    exit 1
fi

# Check if S3 bucket exists
if ! aws s3api head-bucket --bucket "$S3_BUCKET" 2>/dev/null; then
    echo "❌ S3 bucket '$S3_BUCKET' does not exist or you don't have access"
    exit 1
fi

echo "✅ AWS configuration validated"
echo "Region: $AWS_REGION"
echo "S3 Bucket: $S3_BUCKET"
echo "CloudFront Distribution: $CLOUDFRONT_DISTRIBUTION_ID"
echo "CloudFront Domain: https://$CLOUDFRONT_DOMAIN"