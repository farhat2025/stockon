#!/bin/bash

# Deployment Status Check Script
# Checks the deployment status of edge functions across platforms

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
AWS_REGION="${AWS_REGION:-us-east-1}"
GCP_PROJECT_ID="${GCP_PROJECT_ID:-}"
AZURE_RESOURCE_GROUP="${AZURE_RESOURCE_GROUP:-}"
FUNCTION_APP_NAME="${FUNCTION_APP_NAME:-}"

# Status report file
STATUS_REPORT="deployment-status-$(date +%Y%m%d-%H%M%S).txt"

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARN] $1${NC}"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

# Initialize status report
init_report() {
    echo "Edge Functions Deployment Status Report" > "$STATUS_REPORT"
    echo "========================================" >> "$STATUS_REPORT"
    echo "Timestamp: $(date)" >> "$STATUS_REPORT"
    echo "" >> "$STATUS_REPORT"
}

# Check AWS Lambda deployment status
check_aws_status() {
    log "Checking AWS Lambda deployment status..."
    
    if ! command -v aws &> /dev/null; then
        warn "AWS CLI not installed"
        echo "AWS Lambda Status: CLI not installed" >> "$STATUS_REPORT"
        return 1
    fi
    
    if ! aws sts get-caller-identity &> /dev/null; then
        warn "AWS CLI not configured"
        echo "AWS Lambda Status: CLI not configured" >> "$STATUS_REPORT"
        return 1
    fi
    
    local function_names=(
        "agent-1-project-validator"
        "agent-2-smart-contract"
        "agent-4-dao-governance-engine"
        "agent-5-market-maker"
        "agent-5-notification-system"
        "agent-6-kyc-aml"
        "agent-7-analytics"
        "agent-8-legal-compliance"
        "agent-9-token-economics"
        "agent-10-project-onboarding"
        "agent-11-community-manager"
        "agent-12-smart-contract-deployer"
        "agent-13-risk-score"
        "agent-14-marketplace"
        "agent-15-marketing-growth"
        "agent-16-investment-advisor"
        "agent-17-oracle"
        "agent-18-security-monitoring"
        "agent-19-education"
        "agent-20-ai-assistant"
        "agent-72-financial-analyzer"
        "create-admin-user"
        "notification-system"
    )
    
    local aws_functions=0
    local aws_deployed=0
    local aws_errors=0
    
    echo "" >> "$STATUS_REPORT"
    echo "AWS Lambda Status:" >> "$STATUS_REPORT"
    echo "==================" >> "$STATUS_REPORT"
    echo "" >> "$STATUS_REPORT"
    
    for func_name in "${function_names[@]}"; do
        aws_functions=$((aws_functions + 1))
        
        # Check if function exists
        if aws lambda get-function --function-name "$func_name" --region "$AWS_REGION" &>/dev/null; then
            # Get function configuration
            local config=$(aws lambda get-function --function-name "$func_name" --region "$AWS_REGION" 2>/dev/null)
            
            if [ $? -eq 0 ]; then
                local runtime=$(echo "$config" | jq -r '.Configuration.Runtime // "unknown"')
                local last_modified=$(echo "$config" | jq -r '.Configuration.LastModified // "unknown"')
                local memory=$(echo "$config" | jq -r '.Configuration.MemorySize // "unknown"')
                local timeout=$(echo "$config" | jq -r '.Configuration.Timeout // "unknown"')
                
                echo "✓ $func_name" >> "$STATUS_REPORT"
                echo "  Runtime: $runtime" >> "$STATUS_REPORT"
                echo "  Memory: ${memory}MB" >> "$STATUS_REPORT"
                echo "  Timeout: ${timeout}s" >> "$STATUS_REPORT"
                echo "  Last Modified: $last_modified" >> "$STATUS_REPORT"
                echo "" >> "$STATUS_REPORT"
                
                aws_deployed=$((aws_deployed + 1))
            else
                echo "✗ $func_name - Configuration error" >> "$STATUS_REPORT"
                aws_errors=$((aws_errors + 1))
            fi
        else
            echo "✗ $func_name - Not deployed" >> "$STATUS_REPORT"
            aws_errors=$((aws_errors + 1))
        fi
    done
    
    echo "" >> "$STATUS_REPORT"
    echo "AWS Lambda Summary:" >> "$STATUS_REPORT"
    echo "  Total Functions: $aws_functions" >> "$STATUS_REPORT"
    echo "  Deployed: $aws_deployed" >> "$STATUS_REPORT"
    echo "  Errors: $aws_errors" >> "$STATUS_REPORT"
    echo "  Success Rate: $(echo "scale=2; $aws_deployed * 100 / $aws_functions" | bc 2>/dev/null || echo "0")%" >> "$STATUS_REPORT"
    
    log "AWS Lambda: $aws_deployed/$aws_functions functions deployed"
    
    return 0
}

# Check GCP Cloud Functions deployment status
check_gcp_status() {
    log "Checking GCP Cloud Functions deployment status..."
    
    if ! command -v gcloud &> /dev/null; then
        warn "gcloud CLI not installed"
        echo "GCP Status: CLI not installed" >> "$STATUS_REPORT"
        return 1
    fi
    
    if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &>/dev/null; then
        warn "gcloud not configured"
        echo "GCP Status: CLI not configured" >> "$STATUS_REPORT"
        return 1
    fi
    
    if [ -z "$GCP_PROJECT_ID" ]; then
        warn "GCP_PROJECT_ID not set"
        echo "GCP Status: PROJECT_ID not set" >> "$STATUS_REPORT"
        return 1
    fi
    
    local function_names=(
        "agent-1-project-validator"
        "agent-2-smart-contract"
        "agent-4-dao-governance-engine"
        "agent-5-market-maker"
        "agent-5-notification-system"
        "agent-6-kyc-aml"
        "agent-7-analytics"
        "agent-8-legal-compliance"
        "agent-9-token-economics"
        "agent-10-project-onboarding"
        "agent-11-community-manager"
        "agent-12-smart-contract-deployer"
        "agent-13-risk-score"
        "agent-14-marketplace"
        "agent-15-marketing-growth"
        "agent-16-investment-advisor"
        "agent-17-oracle"
        "agent-18-security-monitoring"
        "agent-19-education"
        "agent-20-ai-assistant"
        "agent-72-financial-analyzer"
        "create-admin-user"
        "notification-system"
    )
    
    local gcp_functions=0
    local gcp_deployed=0
    local gcp_errors=0
    
    echo "" >> "$STATUS_REPORT"
    echo "GCP Cloud Functions Status:" >> "$STATUS_REPORT"
    echo "===========================" >> "$STATUS_REPORT"
    echo "" >> "$STATUS_REPORT"
    
    for func_name in "${function_names[@]}"; do
        gcp_functions=$((gcp_functions + 1))
        
        # Check if function exists
        if gcloud functions describe "$func_name" --project="$GCP_PROJECT_ID" &>/dev/null; then
            # Get function details
            local details=$(gcloud functions describe "$func_name" --project="$GCP_PROJECT_ID" 2>/dev/null)
            
            if [ $? -eq 0 ]; then
                local runtime=$(echo "$details" | grep -oP 'runtime:\s+\K.*' || echo "unknown")
                local memory=$(echo "$details" | grep -oP 'availableMemory:\s+\K.*' || echo "unknown")
                local timeout=$(echo "$details" | grep -oP 'timeout:\s+\K.*' || echo "unknown")
                local status=$(echo "$details" | grep -oP 'status:\s+\K.*' || echo "unknown")
                
                echo "✓ $func_name" >> "$STATUS_REPORT"
                echo "  Runtime: $runtime" >> "$STATUS_REPORT"
                echo "  Memory: $memory" >> "$STATUS_REPORT"
                echo "  Timeout: $timeout" >> "$STATUS_REPORT"
                echo "  Status: $status" >> "$STATUS_REPORT"
                echo "" >> "$STATUS_REPORT"
                
                gcp_deployed=$((gcp_deployed + 1))
            else
                echo "✗ $func_name - Details error" >> "$STATUS_REPORT"
                gcp_errors=$((gcp_errors + 1))
            fi
        else
            echo "✗ $func_name - Not deployed" >> "$STATUS_REPORT"
            gcp_errors=$((gcp_errors + 1))
        fi
    done
    
    echo "" >> "$STATUS_REPORT"
    echo "GCP Summary:" >> "$STATUS_REPORT"
    echo "  Total Functions: $gcp_functions" >> "$STATUS_REPORT"
    echo "  Deployed: $gcp_deployed" >> "$STATUS_REPORT"
    echo "  Errors: $gcp_errors" >> "$STATUS_REPORT"
    echo "  Success Rate: $(echo "scale=2; $gcp_deployed * 100 / $gcp_functions" | bc 2>/dev/null || echo "0")%" >> "$STATUS_REPORT"
    
    log "GCP Cloud Functions: $gcp_deployed/$gcp_functions functions deployed"
    
    return 0
}

# Check Azure Functions deployment status
check_azure_status() {
    log "Checking Azure Functions deployment status..."
    
    if ! command -v az &> /dev/null; then
        warn "Azure CLI not installed"
        echo "Azure Status: CLI not installed" >> "$STATUS_REPORT"
        return 1
    fi
    
    if ! az account show &>/dev/null; then
        warn "Azure CLI not configured"
        echo "Azure Status: CLI not configured" >> "$STATUS_REPORT"
        return 1
    fi
    
    if [ -z "$AZURE_RESOURCE_GROUP" ]; then
        warn "AZURE_RESOURCE_GROUP not set"
        echo "Azure Status: RESOURCE_GROUP not set" >> "$STATUS_REPORT"
        return 1
    fi
    
    if [ -z "$FUNCTION_APP_NAME" ]; then
        warn "FUNCTION_APP_NAME not set"
        echo "Azure Status: FUNCTION_APP_NAME not set" >> "$STATUS_REPORT"
        return 1
    fi
    
    local function_names=(
        "agent-1-project-validator"
        "agent-2-smart-contract"
        "agent-4-dao-governance-engine"
        "agent-5-market-maker"
        "agent-5-notification-system"
        "agent-6-kyc-aml"
        "agent-7-analytics"
        "agent-8-legal-compliance"
        "agent-9-token-economics"
        "agent-10-project-onboarding"
        "agent-11-community-manager"
        "agent-12-smart-contract-deployer"
        "agent-13-risk-score"
        "agent-14-marketplace"
        "agent-15-marketing-growth"
        "agent-16-investment-advisor"
        "agent-17-oracle"
        "agent-18-security-monitoring"
        "agent-19-education"
        "agent-20-ai-assistant"
        "agent-72-financial-analyzer"
        "create-admin-user"
        "notification-system"
    )
    
    local azure_functions=0
    local azure_deployed=0
    local azure_errors=0
    
    echo "" >> "$STATUS_REPORT"
    echo "Azure Functions Status:" >> "$STATUS_REPORT"
    echo "=======================" >> "$STATUS_REPORT"
    echo "" >> "$STATUS_REPORT"
    
    # Check if function app exists
    if ! az functionapp show --name "$FUNCTION_APP_NAME" --resource-group "$AZURE_RESOURCE_GROUP" &>/dev/null; then
        echo "Azure Function App not found: $FUNCTION_APP_NAME" >> "$STATUS_REPORT"
        return 1
    fi
    
    for func_name in "${function_names[@]}"; do
        azure_functions=$((azure_functions + 1))
        
        # Check if function exists in function app
        if az functionapp function show --name "$FUNCTION_APP_NAME" --resource-group "$AZURE_RESOURCE_GROUP" --function-name "$func_name" &>/dev/null; then
            echo "✓ $func_name" >> "$STATUS_REPORT"
            
            azure_deployed=$((azure_deployed + 1))
        else
            echo "✗ $func_name - Not deployed" >> "$STATUS_REPORT"
            azure_errors=$((azure_errors + 1))
        fi
    done
    
    echo "" >> "$STATUS_REPORT"
    echo "Azure Summary:" >> "$STATUS_REPORT"
    echo "  Total Functions: $azure_functions" >> "$STATUS_REPORT"
    echo "  Deployed: $azure_deployed" >> "$STATUS_REPORT"
    echo "  Errors: $azure_errors" >> "$STATUS_REPORT"
    echo "  Success Rate: $(echo "scale=2; $azure_deployed * 100 / $azure_functions" | bc 2>/dev/null || echo "0")%" >> "$STATUS_REPORT"
    
    log "Azure Functions: $azure_deployed/$azure_functions functions deployed"
    
    return 0
}

# Check local deployment package status
check_local_status() {
    log "Checking local deployment package status..."
    
    local platforms=("aws-lambda" "gcp-cloud-functions" "azure-functions")
    local total_functions=0
    local local_packages=0
    
    echo "" >> "$STATUS_REPORT"
    echo "Local Deployment Package Status:" >> "$STATUS_REPORT"
    echo "================================" >> "$STATUS_REPORT"
    echo "" >> "$STATUS_REPORT"
    
    for platform in "${platforms[@]}"; do
        echo "$platform:" >> "$STATUS_REPORT"
        
        local platform_functions=0
        local platform_packages=0
        
        if [ -d "functions/$platform" ]; then
            for func_dir in "functions/$platform"/*/; do
                if [ -d "$func_dir" ]; then
                    platform_functions=$((platform_functions + 1))
                    
                    # Check if package is complete
                    if [ -f "$func_dir/index.js" ] && [ -f "$func_dir/package.json" ]; then
                        platform_packages=$((platform_packages + 1))
                        echo "  ✓ $(basename "$func_dir")" >> "$STATUS_REPORT"
                    else
                        echo "  ✗ $(basename "$func_dir") - Incomplete package" >> "$STATUS_REPORT"
                    fi
                fi
            done
            
            echo "  $platform_packages/$platform_functions packages ready" >> "$STATUS_REPORT"
            echo "" >> "$STATUS_REPORT"
            
            total_functions=$((total_functions + platform_functions))
            local_packages=$((local_packages + platform_packages))
        else
            echo "  Platform directory not found" >> "$STATUS_REPORT"
            echo "" >> "$STATUS_REPORT"
        fi
    done
    
    echo "Local Package Summary:" >> "$STATUS_REPORT"
    echo "  Total Packages: $total_functions" >> "$STATUS_REPORT"
    echo "  Ready Packages: $local_packages" >> "$STATUS_REPORT"
    echo "  Success Rate: $(echo "scale=2; $local_packages * 100 / $total_functions" | bc 2>/dev/null || echo "0")%" >> "$STATUS_REPORT"
    
    log "Local packages: $local_packages/$total_functions ready"
    
    return 0
}

# Generate overall summary
generate_summary() {
    echo "" >> "$STATUS_REPORT"
    echo "Overall Summary:" >> "$STATUS_REPORT"
    echo "================" >> "$STATUS_REPORT"
    echo "" >> "$STATUS_REPORT"
    echo "This report shows the deployment status of edge functions across:" >> "$STATUS_REPORT"
    echo "- AWS Lambda" >> "$STATUS_REPORT"
    echo "- GCP Cloud Functions" >> "$STATUS_REPORT"
    echo "- Azure Functions" >> "$STATUS_REPORT"
    echo "- Local deployment packages" >> "$STATUS_REPORT"
    echo "" >> "$STATUS_REPORT"
    echo "For more details, run:" >> "$STATUS_REPORT"
    echo "- ./scripts/test-api.sh     # Test API endpoints" >> "$STATUS_REPORT"
    echo "- ./scripts/health-check.sh # Check function health" >> "$STATUS_REPORT"
    echo "- ./scripts/benchmark.sh    # Performance benchmarking" >> "$STATUS_REPORT"
}

# Main function
main() {
    log "Edge Functions Deployment Status Check"
    log "======================================="
    
    init_report
    
    # Check each platform
    check_local_status
    check_aws_status
    check_gcp_status
    check_azure_status
    
    # Generate summary
    generate_summary
    
    log ""
    log "Deployment status check completed!"
    log "Report saved to: $STATUS_REPORT"
    
    # Display summary
    echo ""
    echo "Summary of deployment status:"
    cat "$STATUS_REPORT" | grep -A 10 "Overall Summary"
}

# Show usage
show_usage() {
    echo "Deployment Status Check Script"
    echo ""
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "OPTIONS:"
    echo "  --aws-region REGION      AWS region (default: us-east-1)"
    echo "  --gcp-project ID         GCP project ID"
    echo "  --azure-rg GROUP         Azure resource group"
    echo "  --azure-function APP     Azure function app name"
    echo "  --help                   Show this help message"
    echo ""
    echo "ENVIRONMENT VARIABLES:"
    echo "  AWS_REGION               AWS region"
    echo "  GCP_PROJECT_ID           GCP project ID"
    echo "  AZURE_RESOURCE_GROUP     Azure resource group"
    echo "  FUNCTION_APP_NAME        Azure function app name"
    echo ""
    echo "EXAMPLES:"
    echo "  $0                                       # Check all platforms"
    echo "  GCP_PROJECT_ID=my-project $0             # With GCP project"
    echo "  AWS_REGION=us-west-2 $0                  # Custom AWS region"
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --aws-region)
            AWS_REGION="$2"
            shift 2
            ;;
        --gcp-project)
            GCP_PROJECT_ID="$2"
            shift 2
            ;;
        --azure-rg)
            AZURE_RESOURCE_GROUP="$2"
            shift 2
            ;;
        --azure-function)
            FUNCTION_APP_NAME="$2"
            shift 2
            ;;
        --help|-h)
            show_usage
            exit 0
            ;;
        *)
            error "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

main "$@"
