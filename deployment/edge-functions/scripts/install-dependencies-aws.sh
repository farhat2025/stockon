#!/bin/bash

# Dependency Installation Script for AWS Lambda
# Installs all required dependencies for AWS Lambda deployment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log() {
    echo -e "${GREEN}[INFO] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARN] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    error "Node.js version 18+ is required. Current version: $(node --version)"
    exit 1
fi

log "Node.js version: $(node --version)"
log "npm version: $(npm --version)"

# Create a shared dependencies directory
SHARED_DIR="aws-lambda-shared"
log "Creating shared dependencies directory: $SHARED_DIR"
mkdir -p "$SHARED_DIR"

# Create shared package.json
cat > "$SHARED_DIR/package.json" << 'EOF'
{
    "name": "edge-functions-shared",
    "version": "1.0.0",
    "description": "Shared dependencies for edge functions",
    "dependencies": {
        "@supabase/supabase-js": "^2.38.0",
        "axios": "^1.6.0",
        "node-fetch": "^2.7.0",
        "jsonwebtoken": "^9.0.2",
        "bcryptjs": "^2.4.3",
        "uuid": "^9.0.1",
        "lodash": "^4.17.21",
        "moment": "^2.29.4",
        "cors": "^2.8.5",
        "helmet": "^7.1.0",
        "express-rate-limit": "^7.1.5"
    }
}
EOF

log "Installing shared dependencies..."
cd "$SHARED_DIR"
npm install --production
cd ..

log "Shared dependencies installed successfully"

# Install dependencies for each function
for func_dir in functions/aws-lambda/*/; do
    if [ -d "$func_dir" ]; then
        func_name=$(basename "$func_dir")
        log "Installing dependencies for $func_name..."
        
        cd "$func_dir"
        
        # Copy shared node_modules if it exists
        if [ -d "../../../$SHARED_DIR/node_modules" ]; then
            cp -r "../../../$SHARED_DIR/node_modules" ./
        fi
        
        # Install function-specific dependencies
        if [ -f "package.json" ]; then
            npm install --production
        fi
        
        log "Dependencies installed for $func_name"
        cd - > /dev/null
    fi
done

log "All AWS Lambda dependencies installed successfully!"

# Create a requirements.txt for Lambda Layer (if needed)
cat > "$SHARED_DIR/requirements.txt" << 'EOF'
# Python dependencies for Lambda Layer (if using Python functions)
requests>=2.31.0
boto3>=1.34.0
psycopg2-binary>=2.9.9
redis>=5.0.0
python-dotenv>=1.0.0
EOF

log "AWS Lambda dependency installation completed!"
log "Shared directory: $SHARED_DIR"
log "Individual function directories: functions/aws-lambda/*/"
