#!/bin/bash

# Frontend Build Optimization Script
# This script optimizes the build process for different environments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-development}
BUILD_DIR=${2:-dist}
CLEAN=${3:-true}

echo -e "${BLUE}🚀 Starting frontend build optimization for ${ENVIRONMENT}${NC}"

# Function to print status
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Validate environment
if [[ ! "$ENVIRONMENT" =~ ^(development|staging|production)$ ]]; then
    print_error "Invalid environment: $ENVIRONMENT"
    echo "Usage: $0 [development|staging|production] [build_dir] [clean]"
    exit 1
fi

print_status "Environment: $ENVIRONMENT"
print_status "Build directory: $BUILD_DIR"
print_status "Clean build: $CLEAN"

# Pre-build checks
print_status "Running pre-build checks..."

# Check if package.json exists
if [ ! -f "package.json" ]; then
    print_error "package.json not found"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    print_warning "node_modules not found. Installing dependencies..."
    if command_exists pnpm; then
        pnpm install
    elif command_exists npm; then
        npm install
    else
        print_error "Neither pnpm nor npm found"
        exit 1
    fi
fi

# Clean build directory if requested
if [ "$CLEAN" = "true" ] && [ -d "$BUILD_DIR" ]; then
    print_status "Cleaning build directory..."
    rm -rf "$BUILD_DIR"
fi

# Environment-specific build optimizations
case $ENVIRONMENT in
    development)
        print_status "Applying development optimizations..."
        export NODE_ENV=development
        export VITE_APP_ENV=development
        export VITE_SOURCEMAP=true
        export VITE_DEBUG=true
        
        # Use dev config
        if [ -f "config/vite.config.dev.js" ]; then
            print_status "Using development Vite config"
            VITE_CONFIG="vite.config.dev.js"
        fi
        ;;
        
    staging)
        print_status "Applying staging optimizations..."
        export NODE_ENV=production
        export VITE_APP_ENV=staging
        export VITE_SOURCEMAP=true
        export VITE_DEBUG=false
        
        # Use staging config
        if [ -f "config/vite.config.staging.js" ]; then
            print_status "Using staging Vite config"
            VITE_CONFIG="vite.config.staging.js"
        fi
        
        # Enable bundle analyzer for staging
        if command_exists vite-bundle-analyzer && [ "$ENABLE_BUNDLE_ANALYZER" = "true" ]; then
            print_status "Running bundle analysis..."
            VITE_BUNDLE_ANALYZER=true vite-bundle-analyzer
        fi
        ;;
        
    production)
        print_status "Applying production optimizations..."
        export NODE_ENV=production
        export VITE_APP_ENV=production
        export VITE_SOURCEMAP=false
        export VITE_DEBUG=false
        export VITE_MINIFY=true
        
        # Use production config
        if [ -f "config/vite.config.prod.js" ]; then
            print_status "Using production Vite config"
            VITE_CONFIG="vite.config.prod.js"
        fi
        
        # Enable production optimizations
        export VITE_BUILD_ANALYZE=true
        export VITE_COMPRESSION=gzip
        
        # Precompress assets if requested
        if [ "$PRECOMPRESS" = "true" ]; then
            print_status "Pre-compressing assets..."
            # Install gzip/brotli compression tools if needed
            if ! command_exists gzip; then
                if command_exists apt-get; then
                    sudo apt-get update && sudo apt-get install -y gzip
                elif command_exists yum; then
                    sudo yum install -y gzip
                fi
            fi
        fi
        ;;
esac

# Copy environment file
ENV_FILE=".env.$ENVIRONMENT"
if [ -f "config/$ENV_FILE" ]; then
    print_status "Copying environment file: $ENV_FILE"
    cp "config/$ENV_FILE" .env.local
elif [ -f "$ENV_FILE" ]; then
    print_status "Copying environment file: $ENV_FILE"
    cp "$ENV_FILE" .env.local
else
    print_warning "Environment file not found: $ENV_FILE"
fi

# Install dependencies
print_status "Installing dependencies..."
if command_exists pnpm; then
    pnpm install --frozen-lockfile
elif command_exists npm; then
    npm ci
else
    print_error "Neither pnpm nor npm found"
    exit 1
fi

# Run linter
if [ "$RUN_LINTER" = "true" ]; then
    print_status "Running linter..."
    if command_exists pnpm; then
        pnpm run lint
    else
        npm run lint
    fi
fi

# Run type check
if [ "$RUN_TS_CHECK" = "true" ]; then
    print_status "Running TypeScript check..."
    if command_exists pnpm; then
        pnpm run type-check
    else
        npm run type-check
    fi
fi

# Run tests if requested
if [ "$RUN_TESTS" = "true" ]; then
    print_status "Running tests..."
    if command_exists pnpm; then
        pnpm run test
    else
        npm run test
    fi
fi

# Build the application
print_status "Building application..."
if command_exists pnpm; then
    pnpm run build --config "$VITE_CONFIG"
elif command_exists npm; then
    npm run build
else
    print_error "Neither pnpm nor npm found"
    exit 1
fi

# Post-build optimizations
print_status "Applying post-build optimizations..."

# Calculate bundle size
if [ -d "$BUILD_DIR/assets" ]; then
    print_status "Bundle size analysis:"
    find "$BUILD_DIR/assets" -type f -name "*.js" -exec ls -lh {} \; | awk '{print $5, $9}' | sort -hr
fi

# Generate build report
BUILD_REPORT="$BUILD_DIR/build-report.json"
cat > "$BUILD_REPORT" << EOF
{
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "environment": "$ENVIRONMENT",
  "node_version": "$(node --version)",
  "npm_version": "$(npm --version)",
  "build_dir": "$BUILD_DIR",
  "bundle_stats": {
    "js_files": $(find "$BUILD_DIR/assets" -type f -name "*.js" | wc -l),
    "css_files": $(find "$BUILD_DIR/assets" -type f -name "*.css" | wc -l),
    "total_size": "$(du -sh "$BUILD_DIR" | cut -f1)"
  }
}
EOF

print_status "Build report saved to: $BUILD_REPORT"

# Deploy to CDN if requested
if [ "$DEPLOY_TO_CDN" = "true" ]; then
    print_status "Deploying to CDN..."
    ./scripts/deploy-to-cdn.sh "$ENVIRONMENT"
fi

# Upload to S3 if requested
if [ "$DEPLOY_TO_S3" = "true" ]; then
    print_status "Uploading to S3..."
    ./scripts/deploy-to-s3.sh "$ENVIRONMENT"
fi

print_status "✅ Build completed successfully!"
print_status "Build directory: $BUILD_DIR"
print_status "Environment: $ENVIRONMENT"

# Show next steps
echo ""
echo -e "${BLUE}📋 Next steps:${NC}"
if [ "$ENVIRONMENT" = "production" ]; then
    echo "1. Test the build locally with: pnpm run preview"
    echo "2. Deploy to CDN: ./scripts/deploy-to-cdn.sh production"
    echo "3. Invalidate CDN cache: ./scripts/invalidate-cache.sh production"
    echo "4. Update DNS if needed"
else
    echo "1. Test the build locally with: pnpm run preview"
    echo "2. Deploy to staging: ./scripts/deploy.sh staging"
fi

echo "Build completed at $(date)"