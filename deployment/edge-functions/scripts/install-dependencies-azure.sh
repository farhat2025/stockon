#!/bin/bash

# Dependency Installation Script for Azure Functions
# Installs all required dependencies for Azure Functions deployment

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
SHARED_DIR="azure-shared"
log "Creating shared dependencies directory: $SHARED_DIR"
mkdir -p "$SHARED_DIR"

# Create shared package.json
cat > "$SHARED_DIR/package.json" << 'EOF'
{
    "name": "edge-functions-shared-azure",
    "version": "1.0.0",
    "description": "Shared dependencies for Azure Functions",
    "dependencies": {
        "@supabase/supabase-js": "^2.38.0",
        "@azure/identity": "^4.0.0",
        "@azure/storage-blob": "^12.17.0",
        "@azure/keyvault-secrets": "^4.8.0",
        "axios": "^1.6.0",
        "node-fetch": "^2.7.0",
        "jsonwebtoken": "^9.0.2",
        "bcryptjs": "^2.4.3",
        "uuid": "^9.0.1",
        "lodash": "^4.17.21",
        "moment": "^2.29.4",
        "cors": "^2.8.5",
        "helmet": "^7.1.0"
    },
    "devDependencies": {
        "azure-functions-core-tools": "^4.0.5396"
    }
}
EOF

log "Installing shared dependencies..."
cd "$SHARED_DIR"
npm install
cd ..

log "Shared dependencies installed successfully"

# Install dependencies for each function
for func_dir in functions/azure-functions/*/; do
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
            npm install
        fi
        
        log "Dependencies installed for $func_name"
        cd - > /dev/null
    fi
done

# Create host.json for Azure Functions
cat > "host.json" << 'EOF'
{
  "version": "2.0",
  "logging": {
    "applicationInsights": {
      "samplingSettings": {
        "isEnabled": true,
        "maxTelemetryItemsPerSecond": 20,
        "maxTimeSecondsBetweenBatches": 5
      }
    }
  },
  "extensionBundle": {
    "id": "Microsoft.Azure.Functions.ExtensionBundle",
    "version": "[3.*, 4.0.0)"
  },
  "functionTimeout": "00:05:00",
  "extensions": {
    "http": {
      "routePrefix": "api",
      "maxOutstandingRequests": 200,
      "maxConcurrentRequests": 100,
      "dynamicThrottlesEnabled": true,
      "hsts": {
        "isEnabled": true,
        "maxAge": "31536000",
        "includeSubDomains": true,
        "preload": true
      },
      "customHeaders": {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "X-XSS-Protection": "1; mode=block"
      }
    }
  }
}
EOF

# Create local.settings.json template
cat > "local.settings.json.template" << 'EOF'
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "UseDevelopmentStorage=true",
    "FUNCTIONS_WORKER_RUNTIME": "node",
    "AzureWebJobsDashboard": "UseDevelopmentStorage=true",
    "SUPABASE_URL": "https://your-project.supabase.co",
    "SUPABASE_SERVICE_ROLE_KEY": "your-service-role-key",
    "OPENAI_API_KEY": "your-openai-api-key",
    "ANTHROPIC_API_KEY": "your-anthropic-api-key"
  }
}
EOF

# Install Azure Functions Core Tools (if not already installed)
if ! command -v func &> /dev/null; then
    warn "Azure Functions Core Tools not found."
    log "Installing Azure Functions Core Tools..."
    
    # Install based on OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        if command -v brew &> /dev/null; then
            brew tap azure/functions
            brew install azure-functions-core-tools@4
        else
            warn "Homebrew not found. Please install Azure Functions Core Tools manually."
            log "Download from: https://github.com/Azure/azure-functions-core-tools/releases"
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        wget https://packages.microsoft.com/config/ubuntu/$(lsb_release -rs)/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
        sudo dpkg -i packages-microsoft-prod.deb
        sudo apt-get update
        sudo apt-get install azure-functions-core-tools-4
        rm packages-microsoft-prod.deb
    else
        warn "Unknown OS. Please install Azure Functions Core Tools manually."
        log "Download from: https://github.com/Azure/azure-functions-core-tools/releases"
    fi
else
    log "Azure Functions Core Tools is installed: $(func --version)"
fi

# Check Azure CLI
if command -v az &> /dev/null; then
    log "Azure CLI is installed: $(az --version | head -n1)"
else
    warn "Azure CLI not found. Please install it from: https://docs.microsoft.com/en-us/cli/azure/install-azure-cli"
fi

log "Azure Functions dependency installation completed!"
log "Shared directory: $SHARED_DIR"
log "Individual function directories: functions/azure-functions/*/"
log "Configuration files created: host.json, local.settings.json.template"
