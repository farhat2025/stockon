#!/bin/bash

# Health Check Script for Edge Functions
# Monitors the health and status of all edge functions

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BASE_URL="${BASE_URL:-http://localhost:54321/functions/v1}"
TIMEOUT=10
CHECK_INTERVAL=30
REPORT_FILE="health-check-report-$(date +%Y%m%d-%H%M%S).txt"

# Create logs directory
mkdir -p logs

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

# Health check for a single function
check_function_health() {
    local func_name="$1"
    local status="UNKNOWN"
    local response_time=0
    local status_code=0
    local error_message=""
    
    # Test with a simple request
    local start_time=$(date +%s.%N)
    local response=$(curl -s -w "\n%{http_code}" \
        -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
        -d '{"test": true}' \
        --max-time "$TIMEOUT" \
        "${BASE_URL}/${func_name}" 2>/dev/null || echo "000")
    local end_time=$(date +%s.%N)
    
    response_time=$(echo "$end_time - $start_time" | bc 2>/dev/null || echo "0")
    status_code=$(echo "$response" | tail -n1)
    response_body=$(echo "$response" | sed '$d')
    
    # Determine status
    if [[ "$status_code" =~ ^[2-3][0-9][0-9]$ ]]; then
        status="HEALTHY"
    elif [[ "$status_code" == "000" ]]; then
        status="UNREACHABLE"
        error_message="Connection failed"
    elif [[ "$status_code" =~ ^[4-5][0-9][0-9]$ ]]; then
        status="ERROR"
        error_message="HTTP $status_code"
    else
        status="UNKNOWN"
        error_message="Unexpected response"
    fi
    
    # Format response time
    local response_time_ms=$(echo "$response_time * 1000" | bc 2>/dev/null | cut -d'.' -f1 || echo "0")
    
    echo "$func_name|$status|$response_time_ms|$status_code|$error_message"
}

# Check all functions
check_all_functions() {
    log "Checking health of all edge functions..."
    log "Base URL: $BASE_URL"
    
    # Function list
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
    local healthy_functions=0
    local error_functions=0
    local unreachable_functions=0
    
    echo "" | tee -a "$REPORT_FILE"
    echo "Edge Functions Health Check Report" | tee -a "$REPORT_FILE"
    echo "====================================" | tee -a "$REPORT_FILE"
    echo "Timestamp: $(date)" | tee -a "$REPORT_FILE"
    echo "Base URL: $BASE_URL" | tee -a "$REPORT_FILE"
    echo "" | tee -a "$REPORT_FILE"
    
    for func in "${functions[@]}"; do
        info "Checking $func..."
        local result=$(check_function_health "$func")
        local func_name=$(echo "$result" | cut -d'|' -f1)
        local status=$(echo "$result" | cut -d'|' -f2)
        local response_time=$(echo "$result" | cut -d'|' -f3)
        local status_code=$(echo "$result" | cut -d'|' -f4)
        local error_msg=$(echo "$result" | cut -d'|' -f5)
        
        # Display status with color
        local status_color=""
        case "$status" in
            "HEALTHY") status_color="$GREEN" ;;
            "ERROR") status_color="$RED" ;;
            "UNREACHABLE") status_color="$YELLOW" ;;
            *) status_color="$NC" ;;
        esac
        
        printf "  %-30s %-12s %6sms [HTTP %s]%s\n" \
            "$func_name" "${status_color}${status}${NC}" \
            "$response_time" "$status_code" | tee -a "$REPORT_FILE"
        
        if [ "$error_msg" != "" ]; then
            echo "    Error: $error_msg" | tee -a "$REPORT_FILE"
        fi
        
        # Count statuses
        case "$status" in
            "HEALTHY") healthy_functions=$((healthy_functions + 1)) ;;
            "ERROR") error_functions=$((error_functions + 1)) ;;
            "UNREACHABLE") unreachable_functions=$((unreachable_functions + 1)) ;;
        esac
    done
    
    # Summary
    echo "" | tee -a "$REPORT_FILE"
    echo "Summary:" | tee -a "$REPORT_FILE"
    echo "--------" | tee -a "$REPORT_FILE"
    echo "Total Functions: $total_functions" | tee -a "$REPORT_FILE"
    echo -e "Healthy: ${GREEN}${healthy_functions}${NC}" | tee -a "$REPORT_FILE"
    echo -e "Errors: ${RED}${error_functions}${NC}" | tee -a "$REPORT_FILE"
    echo -e "Unreachable: ${YELLOW}${unreachable_functions}${NC}" | tee -a "$REPORT_FILE"
    
    local health_percentage=$(echo "scale=2; $healthy_functions * 100 / $total_functions" | bc 2>/dev/null || echo "0")
    echo "Health Percentage: ${health_percentage}%" | tee -a "$REPORT_FILE"
    
    # Exit code based on results
    if [ $healthy_functions -eq $total_functions ]; then
        log "All functions are healthy!"
        return 0
    elif [ $healthy_functions -gt 0 ]; then
        warn "Some functions have issues. Check the report for details."
        return 1
    else
        error "All functions are unhealthy!"
        return 2
    fi
}

# Continuous monitoring mode
continuous_monitoring() {
    log "Starting continuous monitoring mode (Ctrl+C to stop)..."
    log "Check interval: ${CHECK_INTERVAL}s"
    
    local check_count=0
    
    while true; do
        check_count=$((check_count + 1))
        echo "" | tee -a "$REPORT_FILE"
        echo "Health Check #$check_count - $(date)" | tee -a "$REPORT_FILE"
        echo "==========================================" | tee -a "$REPORT_FILE"
        
        check_all_functions
        local exit_code=$?
        
        if [ $exit_code -ne 0 ]; then
            error "Health check failed with exit code $exit_code"
            # You could add alerting here (email, webhook, etc.)
        fi
        
        info "Waiting ${CHECK_INTERVAL}s until next check..."
        sleep "$CHECK_INTERVAL"
    done
}

# Performance monitoring
performance_monitoring() {
    log "Starting performance monitoring..."
    
    local functions=(
        "agent-1-project-validator"
        "agent-5-notification-system"
        "agent-7-analytics"
        "agent-13-risk-score"
        "agent-20-ai-assistant"
    )
    
    echo "" | tee -a "$REPORT_FILE"
    echo "Performance Monitoring Report" | tee -a "$REPORT_FILE"
    echo "=============================" | tee -a "$REPORT_FILE"
    echo "Timestamp: $(date)" | tee -a "$REPORT_FILE"
    echo "" | tee -a "$REPORT_FILE"
    
    for func in "${functions[@]}"; do
        info "Performance testing $func..."
        
        local total_time=0
        local min_time=999999
        local max_time=0
        local success_count=0
        local test_iterations=10
        
        for i in $(seq 1 $test_iterations); do
            local result=$(check_function_health "$func")
            local response_time=$(echo "$result" | cut -d'|' -f3)
            local status=$(echo "$result" | cut -d'|' -f2)
            
            if [ "$status" == "HEALTHY" ]; then
                success_count=$((success_count + 1))
                total_time=$(echo "$total_time + $response_time" | bc 2>/dev/null || echo "$total_time")
                
                if (( $(echo "$response_time < $min_time" | bc 2>/dev/null || echo "0") )); then
                    min_time=$response_time
                fi
                if (( $(echo "$response_time > $max_time" | bc 2>/dev/null || echo "0") )); then
                    max_time=$response_time
                fi
            fi
        done
        
        local avg_time=0
        if [ $success_count -gt 0 ]; then
            avg_time=$(echo "scale=2; $total_time / $success_count" | bc 2>/dev/null || echo "0")
        fi
        
        printf "  %-30s %5sms avg [%sms-%sms] (%d/%d successful)\n" \
            "$func" "$avg_time" "$min_time" "$max_time" \
            "$success_count" "$test_iterations" | tee -a "$REPORT_FILE"
    done
}

# Main function
main() {
    local mode="${1:-check}"
    
    case "$mode" in
        "check")
            check_all_functions
            ;;
        "monitor")
            continuous_monitoring
            ;;
        "performance")
            performance_monitoring
            ;;
        *)
            echo "Edge Functions Health Check Tool"
            echo ""
            echo "Usage: $0 [MODE]"
            echo ""
            echo "MODES:"
            echo "  check        Run a single health check (default)"
            echo "  monitor      Continuous monitoring mode"
            echo "  performance  Performance monitoring"
            echo ""
            echo "OPTIONS:"
            echo "  --interval N  Check interval in seconds (default: 30)"
            echo "  --timeout N   Request timeout in seconds (default: 10)"
            echo "  --url URL     Base URL for functions"
            echo ""
            echo "EXAMPLES:"
            echo "  $0 check                          # Single check"
            echo "  $0 monitor --interval 60          # Monitor with 60s interval"
            echo "  BASE_URL=https://api.example.com $0 check  # Custom URL"
            ;;
    esac
    
    if [ "$mode" != "check" ] && [ "$mode" != "monitor" ] && [ "$mode" != "performance" ]; then
        exit 1
    fi
}

# Parse additional arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --interval)
            CHECK_INTERVAL="$2"
            shift 2
            ;;
        --timeout)
            TIMEOUT="$2"
            shift 2
            ;;
        --url)
            BASE_URL="$2"
            shift 2
            ;;
        check|monitor|performance)
            shift
            ;;
        --help|-h)
            main "help"
            exit 0
            ;;
        *)
            error "Unknown option: $1"
            main "help"
            exit 1
            ;;
    esac
done

main "$@"
