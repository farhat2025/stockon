#!/bin/bash

# Function Rollback Script
# Rolls back edge functions to previous versions across platforms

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
AZURE_FUNCTION_APP="${AZURE_FUNCTION_APP:-}"

# Rollback log file
ROLLBACK_LOG="rollback-$(date +%Y%m%d-%H%M%S).log"

# Create logs directory
mkdir -p logs

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}" | tee -a "$ROLLBACK_LOG"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}" | tee -a "$ROLLBACK_LOG"
}

warn() {
    echo -e "${YELLOW}[WARN] $1${NC}" | tee -a "$ROLLBACK_LOG"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}" | tee -a "$ROLLBACK_LOG"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites for rollback..."
    
    # List available versions for AWS Lambda
    list_aws_versions() {
        if ! command -v aws &> /dev/null; then
            warn "AWS CLI not installed"
            return 1
        fi
        
        if ! aws sts get-caller-identity &> /dev/null; then
            warn "AWS CLI not configured"
            return 1
        fi
        
        local function_name="$1"
        log "Available versions for $function_name:"
        
        aws lambda list-versions-by-function \
            --function-name "$function_name" \
            --region "$AWS_REGION" \
            --query 'Versions[].{Version:Version,Description:Description,Created:LastModified}' \
            --output table 2>/dev/null || echo "Unable to list versions"
    }
    
    # List available versions for GCP Cloud Functions
    list_gcp_versions() {
        if ! command -v gcloud &> /dev/null; then
            warn "gcloud CLI not installed"
            return 1
        fi
        
        if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &>/dev/null; then
            warn "gcloud not configured"
            return 1
        fi
        
        local function_name="$1"
        log "Available versions for $function_name:"
        
        # GCP doesn't have multiple versions like Lambda, but we can check revisions
        gcloud functions versions list \
            --function="$function_name" \
            --project="$GCP_PROJECT_ID" \
            --format="table(name,created,status)" 2>/dev/null || echo "Unable to list versions"
    }
    
    # List available versions for Azure Functions
    list_azure_versions() {
        if ! command -v az &> /dev/null; then
            warn "Azure CLI not installed"
            return 1
        fi
        
        if ! az account show &> /dev/null; then
            warn "Azure CLI not configured"
            return 1
        fi
        
        local function_name="$1"
        log "Available versions for $function_name:"
        
        # Azure Functions uses deployment slots, not version numbers
        az functionapp deployment list \
            --name "$AZURE_FUNCTION_APP" \
            --resource-group "$AZURE_RESOURCE_GROUP" \
            --query '[].{ID:id,Time:start_time,Status:status,Message:message}' \
            --output table 2>/dev/null || echo "Unable to list deployments"
    }
}

# Rollback AWS Lambda function
rollback_aws_function() {
    local function_name="$1"
    local version="$2"
    
    log "Rolling back AWS Lambda function: $function_name to version: $version"
    
    if [ -z "$version" ]; then
        error "Version is required for AWS Lambda rollback"
        return 1
    fi
    
    # Get current function configuration
    local current_config=$(aws lambda get-function --function-name "$function_name" --region "$AWS_REGION" 2>/dev/null)
    
    if [ $? -ne 0 ]; then
        error "Function $function_name not found"
        return 1
    fi
    
    # Update function to previous version
    aws lambda update-function-code \
        --function-name "$function_name" \
        --version-id "$version" \
        --region "$AWS_REGION" 2>&1 | tee -a "$ROLLBACK_LOG"
    
    if [ $? -eq 0 ]; then
        log "Successfully rolled back $function_name to version $version"
        return 0
    else
        error "Failed to rollback $function_name"
        return 1
    fi
}

# Rollback GCP Cloud Function
rollback_gcp_function() {
    local function_name="$1"
    local revision="$2"
    
    log "Rolling back GCP Cloud Function: $function_name to revision: $revision"
    
    if [ -z "$revision" ]; then
        error "Revision is required for GCP rollback"
        return 1
    fi
    
    # Update function to previous revision
    gcloud functions deploy "$function_name" \
        --project="$GCP_PROJECT_ID" \
        --revision="$revision" \
        --quiet 2>&1 | tee -a "$ROLLBACK_LOG"
    
    if [ $? -eq 0 ]; then
        log "Successfully rolled back $function_name to revision $revision"
        return 0
    else
        error "Failed to rollback $function_name"
        return 1
    fi
}

# Rollback Azure Function
rollback_azure_function() {
    local function_name="$1"
    local deployment_id="$2"
    
    log "Rolling back Azure Function: $function_name to deployment: $deployment_id"
    
    if [ -z "$deployment_id" ]; then
        error "Deployment ID is required for Azure rollback"
        return 1
    fi
    
    # Azure Functions rollback typically uses deployment slots
    # This is a simplified approach - you may need to adjust based on your setup
    
    # Get the previous deployment info
    local deployment_info=$(az functionapp deployment list \
        --name "$AZURE_FUNCTION_APP" \
        --resource-group "$AZURE_RESOURCE_GROUP" \
        --query "[?id=='$deployment_id']" \
        --output json 2>/dev/null)
    
    if [ -z "$deployment_info" ] || [ "$deployment_info" == "[]" ]; then
        error "Deployment $deployment_id not found"
        return 1
    fi
    
    # For Azure, we typically redeploy from the previous source
    # This might require you to have saved the previous deployment configuration
    
    log "Azure Functions rollback for $function_name requires manual intervention"
    log "Please redeploy from the previous deployment package"
    
    return 0
}

# Rollback specific function across all platforms
rollback_function_all_platforms() {
    local function_name="$1"
    local aws_version="$2"
    local gcp_revision="$3"
    local azure_deployment="$4"
    
    log "Starting rollback of $function_name across all platforms..."
    
    local rollback_success=true
    
    # Rollback to AWS Lambda
    if [ -n "$aws_version" ]; then
        if ! rollback_aws_function "$function_name" "$aws_version"; then
            rollback_success=false
        fi
    else
        warn "No AWS version specified, skipping AWS rollback"
    fi
    
    # Rollback to GCP Cloud Functions
    if [ -n "$gcp_revision" ]; then
        if ! rollback_gcp_function "$function_name" "$gcp_revision"; then
            rollback_success=false
        fi
    else
        warn "No GCP revision specified, skipping GCP rollback"
    fi
    
    # Rollback to Azure Functions
    if [ -n "$azure_deployment" ]; then
        if ! rollback_azure_function "$function_name" "$azure_deployment"; then
            rollback_success=false
        fi
    else
        warn "No Azure deployment specified, skipping Azure rollback"
    fi
    
    if [ "$rollback_success" = true ]; then
        log "Successfully rolled back $function_name across all platforms"
        return 0
    else
        error "Some rollbacks failed for $function_name"
        return 1
    fi
}

# Rollback all functions
rollback_all_functions() {
    local platform="${1:-all}"
    local version="$2"
    
    log "Starting rollback of all functions to $version on platform: $platform"
    
    # List of functions to rollback
    local functions=(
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
    
    local total_functions=${#functions[@]}
    local successful_rollbacks=0
    local failed_rollbacks=0
    
    for func_name in "${functions[@]}"; do
        log "Processing rollback for $func_name..."
        
        local rollback_success=false
        
        case "$platform" in
            "aws")
                if [ -n "$version" ]; then
                    if rollback_aws_function "$func_name" "$version"; then
                        rollback_success=true
                    fi
                else
                    error "Version required for AWS rollback"
                fi
                ;;
            "gcp")
                if [ -n "$version" ]; then
                    if rollback_gcp_function "$func_name" "$version"; then
                        rollback_success=true
                    fi
                else
                    error "Revision required for GCP rollback"
                fi
                ;;
            "azure")
                if [ -n "$version" ]; then
                    if rollback_azure_function "$func_name" "$version"; then
                        rollback_success=true
                    fi
                else
                    error "Deployment ID required for Azure rollback"
                fi
                ;;
            "all")
                # Rollback across all platforms (requires version for each)
                if [ -n "$version" ]; then
                    if rollback_function_all_platforms "$func_name" "$version" "$version" "$version"; then
                        rollback_success=true
                    fi
                else
                    error "Version required for rollback"
                fi
                ;;
            *)
                error "Unknown platform: $platform"
                return 1
                ;;
        esac
        
        if [ "$rollback_success" = true ]; then
            successful_rollbacks=$((successful_rollbacks + 1))
        else
            failed_rollbacks=$((failed_rollbacks + 1))
        fi
        
        echo ""
    done
    
    # Summary
    log "Rollback completed!"
    log "Total Functions: $total_functions"
    log "Successful: $successful_rollbacks"
    log "Failed: $failed_rollbacks"
    
    if [ $failed_rollbacks -eq 0 ]; then
        log "All rollbacks completed successfully!"
        return 0
    else
        error "Some rollbacks failed. Check the log for details."
        return 1
    fi
}

# List available versions
list_available_versions() {
    local platform="$1"
    local function_name="$2"
    
    log "Listing available versions for $function_name on $platform..."
    
    case "$platform" in
        "aws")
            list_aws_versions "$function_name"
            ;;
        "gcp")
            list_gcp_versions "$function_name"
            ;;
        "azure")
            list_azure_versions "$function_name"
            ;;
        *)
            error "Unknown platform: $platform"
            return 1
            ;;
    esac
}

# Show usage
show_usage() {
    echo "Function Rollback Script"
    echo ""
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "COMMANDS:"
    echo "  rollback <platform> <version>    Rollback all functions"
    echo "  list <platform> <function>       List available versions"
    echo "  versions <platform>              List versions for a function"
    echo ""
    echo "PLATFORMS:"
    echo "  aws       AWS Lambda"
    echo "  gcp       GCP Cloud Functions"
    echo "  azure     Azure Functions"
    echo "  all       All platforms"
    echo ""
    echo "OPTIONS:"
    echo "  --function NAME         Function name"
    echo "  --version VERSION       Version/Revision/Deployment ID"
    echo "  --help                  Show this help message"
    echo ""
    echo "EXAMPLES:"
    echo "  $0 rollback aws 1                    # Rollback all AWS functions to version 1"
    echo "  $0 list aws agent-1-project-validator # List AWS versions for specific function"
    echo "  $0 rollback gcp abc123               # Rollback GCP function to revision abc123"
    echo "  $0 rollback all previous             # Rollback all functions across all platforms"
    echo ""
    echo "ENVIRONMENT VARIABLES:"
    echo "  AWS_REGION               AWS region (default: us-east-1)"
    echo "  GCP_PROJECT_ID           GCP project ID"
    echo "  AZURE_RESOURCE_GROUP     Azure resource group"
    echo "  AZURE_FUNCTION_APP       Azure function app name"
}

# Main function
main() {
    local command="${1:-rollback}"
    
    case "$command" in
        "rollback")
            local platform="${2:-all}"
            local version="$3"
            
            if [ -z "$platform" ] || [ -z "$version" ]; then
                error "Platform and version are required"
                show_usage
                exit 1
            fi
            
            rollback_all_functions "$platform" "$version"
            ;;
        "list")
            local platform="$2"
            local function_name="$3"
            
            if [ -z "$platform" ] || [ -z "$function_name" ]; then
                error "Platform and function name are required"
                show_usage
                exit 1
            fi
            
            list_available_versions "$platform" "$function_name"
            ;;
        "versions")
            local platform="$2"
            local function_name="$3"
            
            if [ -z "$platform" ] || [ -z "$function_name" ]; then
                error "Platform and function name are required"
                show_usage
                exit 1
            fi
            
            list_available_versions "$platform" "$function_name"
            ;;
        "--help"|"-h")
            show_usage
            exit 0
            ;;
        *)
            error "Unknown command: $command"
            show_usage
            exit 1
            ;;
    esac
}

# Parse additional arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --function)
            FUNCTION_NAME="$2"
            shift 2
            ;;
        --version)
            VERSION="$2"
            shift 2
            ;;
        --help|-h)
            show_usage
            exit 0
            ;;
        rollback|list|versions)
            # Main commands, handled in main function
            break
            ;;
        *)
            # Skip remaining args as they're handled in main
            break
            ;;
    esac
done

main "$@"
