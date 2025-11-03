#!/bin/bash

# Performance Benchmarking Tool for Edge Functions
# Benchmarks all edge functions with load testing and performance analysis

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
BASE_URL="${BASE_URL:-http://localhost:54321/functions/v1}"
CONCURRENT_USERS="${CONCURRENT_USERS:-10}"
REQUESTS_PER_USER="${REQUESTS_PER_USER:-10}"
TEST_DURATION="${TEST_DURATION:-60}"
WARMUP_REQUESTS=5
RESULTS_DIR="benchmarks"
LOG_FILE="$RESULTS_DIR/benchmark-$(date +%Y%m%d-%H%M%S).log"

# Create results directory
mkdir -p "$RESULTS_DIR"

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}" | tee -a "$LOG_FILE"
}

warn() {
    echo -e "${YELLOW}[WARN] $1${NC}" | tee -a "$LOG_FILE"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}" | tee -a "$LOG_FILE"
}

benchmark_header() {
    local func_name="$1"
    echo -e "\n${CYAN}========================================${NC}" | tee -a "$LOG_FILE"
    echo -e "${CYAN}Benchmarking: $func_name${NC}" | tee -a "$LOG_FILE"
    echo -e "${CYAN}========================================${NC}" | tee -a "$LOG_FILE"
}

benchmark_footer() {
    local func_name="$1"
    local result_file="$2"
    echo -e "${CYAN}Benchmark completed for: $func_name${NC}" | tee -a "$LOG_FILE"
    echo -e "${CYAN}Results saved to: $result_file${NC}" | tee -a "$LOG_FILE"
    echo -e "${CYAN}========================================${NC}\n" | tee -a "$LOG_FILE"
}

# Benchmark a single function
benchmark_function() {
    local func_name="$1"
    local test_data="$2"
    local result_file="$RESULTS_DIR/${func_name}-benchmark.json"
    
    benchmark_header "$func_name"
    
    info "Starting benchmark with $CONCURRENT_USERS concurrent users, $REQUESTS_PER_USER requests each"
    
    # Create temporary file for raw results
    local temp_results=$(mktemp)
    local total_requests=$((CONCURRENT_USERS * REQUESTS_PER_USER))
    local successful_requests=0
    local failed_requests=0
    local total_time=0
    local min_time=999999
    local max_time=0
    local response_times=()
    
    # Warmup phase
    info "Warmup phase ($WARMUP_REQUESTS requests)..."
    for i in $(seq 1 $WARMUP_REQUESTS); do
        local start_time=$(date +%s.%N)
        local response=$(curl -s -w "\n%{http_code}" -X POST \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
            -d "$test_data" \
            --max-time 30 \
            "${BASE_URL}/${func_name}" 2>/dev/null || echo "000")
        local end_time=$(date +%s.%N)
        local response_time=$(echo "$end_time - $start_time" | bc -l 2>/dev/null || echo "0")
        echo "$response_time" >> "$temp_results"
    done
    
    # Load testing
    info "Load testing phase ($total_requests requests)..."
    local pids=()
    
    for user in $(seq 1 $CONCURRENT_USERS); do
        (
            local user_results=$(mktemp)
            for request in $(seq 1 $REQUESTS_PER_USER); do
                local start_time=$(date +%s.%N)
                local status_code=$(curl -s -w "\n%{http_code}" -X POST \
                    -H "Content-Type: application/json" \
                    -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
                    -d "$test_data" \
                    --max-time 30 \
                    "${BASE_URL}/${func_name}" 2>/dev/null || echo "000")
                local end_time=$(date +%s.%N)
                local response_time=$(echo "$end_time - $start_time" | bc -l 2>/dev/null || echo "0")
                local status=$(echo "$status_code" | tail -n1)
                
                if [[ "$status" =~ ^[2-3][0-9][0-9]$ ]]; then
                    echo "$response_time" >> "$user_results"
                else
                    echo "FAILED:$status_code" >> "$user_results"
                fi
                
                # Rate limiting - small delay between requests
                sleep 0.1
            done
            cat "$user_results" >> "$temp_results"
            rm "$user_results"
        ) &
        pids+=($!)
    done
    
    # Wait for all background processes
    for pid in "${pids[@]}"; do
        wait "$pid"
    done
    
    # Analyze results
    info "Analyzing results..."
    while IFS= read -r line; do
        if [[ "$line" == FAILED:* ]]; then
            failed_requests=$((failed_requests + 1))
        else
            successful_requests=$((successful_requests + 1))
            total_time=$(echo "$total_time + $line" | bc -l 2>/dev/null || echo "$total_time")
            
            # Track min/max
            if (( $(echo "$line < $min_time" | bc -l 2>/dev/null || echo "0") )); then
                min_time=$line
            fi
            if (( $(echo "$line > $max_time" | bc -l 2>/dev/null || echo "0") )); then
                max_time=$line
            fi
            
            response_times+=("$line")
        fi
    done < "$temp_results"
    
    # Calculate statistics
    local avg_time=0
    local p95_time=0
    local p99_time=0
    local rps=0
    
    if [ $successful_requests -gt 0 ]; then
        avg_time=$(echo "scale=3; $total_time / $successful_requests" | bc -l 2>/dev/null || echo "0")
        
        # Calculate percentiles (simplified approach)
        local sorted_times=($(printf '%s\n' "${response_times[@]}" | sort -n))
        local count=${#sorted_times[@]}
        local p95_index=$(echo "$count * 0.95" | bc -l | awk '{print int($1)}')
        local p99_index=$(echo "$count * 0.99" | bc -l | awk '{print int($1)}')
        
        p95_time=${sorted_times[$p95_index]:-0}
        p99_time=${sorted_times[$p99_index]:-0}
        
        # Requests per second
        rps=$(echo "scale=2; $successful_requests / $TEST_DURATION" | bc -l 2>/dev/null || echo "0")
    fi
    
    # Generate JSON report
    cat > "$result_file" << EOF
{
  "function_name": "$func_name",
  "test_config": {
    "concurrent_users": $CONCURRENT_USERS,
    "requests_per_user": $REQUESTS_PER_USER,
    "total_planned_requests": $total_requests,
    "test_duration_seconds": $TEST_DURATION
  },
  "results": {
    "total_requests": $total_requests,
    "successful_requests": $successful_requests,
    "failed_requests": $failed_requests,
    "success_rate": $(echo "scale=4; $successful_requests / $total_requests" | bc -l 2>/dev/null || echo "0"),
    "response_time_ms": {
      "min": $(echo "scale=3; $min_time * 1000" | bc -l 2>/dev/null || echo "0"),
      "max": $(echo "scale=3; $max_time * 1000" | bc -l 2>/dev/null || echo "0"),
      "avg": $(echo "scale=3; $avg_time * 1000" | bc -l 2>/dev/null || echo "0"),
      "p95": $(echo "scale=3; $p95_time * 1000" | bc -l 2>/dev/null || echo "0"),
      "p99": $(echo "scale=3; $p99_time * 1000" | bc -l 2>/dev/null || echo "0")
    },
    "throughput": {
      "requests_per_second": $rps
    }
  },
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF
    
    # Display summary
    echo -e "${GREEN}Benchmark Results:${NC}" | tee -a "$LOG_FILE"
    echo -e "  Total Requests: $total_requests" | tee -a "$LOG_FILE"
    echo -e "  Successful: $successful_requests" | tee -a "$LOG_FILE"
    echo -e "  Failed: $failed_requests" | tee -a "$LOG_FILE"
    echo -e "  Success Rate: $(echo "scale=2; $successful_requests * 100 / $total_requests" | bc -l 2>/dev/null || echo "0")%" | tee -a "$LOG_FILE"
    echo -e "  Avg Response Time: $(echo "scale=3; $avg_time * 1000" | bc -l 2>/dev/null || echo "0")ms" | tee -a "$LOG_FILE"
    echo -e "  P95 Response Time: $(echo "scale=3; $p95_time * 1000" | bc -l 2>/dev/null || echo "0")ms" | tee -a "$LOG_FILE"
    echo -e "  P99 Response Time: $(echo "scale=3; $p99_time * 1000" | bc -l 2>/dev/null || echo "0")ms" | tee -a "$LOG_FILE"
    echo -e "  Throughput: $rps RPS" | tee -a "$LOG_FILE"
    
    # Performance grade
    local grade="F"
    if (( $(echo "$rps > 50" | bc -l 2>/dev/null || echo "0") )) && (( $(echo "$avg_time < 0.5" | bc -l 2>/dev/null || echo "0") )); then
        grade="A"
    elif (( $(echo "$rps > 30" | bc -l 2>/dev/null || echo "0") )) && (( $(echo "$avg_time < 1.0" | bc -l 2>/dev/null || echo "0") )); then
        grade="B"
    elif (( $(echo "$rps > 20" | bc -l 2>/dev/null || echo "0") )) && (( $(echo "$avg_time < 2.0" | bc -l 2>/dev/null || echo "0") )); then
        grade="C"
    elif (( $(echo "$rps > 10" | bc -l 2>/dev/null || echo "0") )) && (( $(echo "$avg_time < 3.0" | bc -l 2>/dev/null || echo "0") )); then
        grade="D"
    fi
    
    echo -e "  Performance Grade: ${CYAN}$grade${NC}" | tee -a "$LOG_FILE"
    
    # Cleanup
    rm -f "$temp_results"
    
    benchmark_footer "$func_name" "$result_file"
}

# Benchmark all functions
benchmark_all_functions() {
    log "Starting performance benchmarks for all edge functions..."
    log "Base URL: $BASE_URL"
    log "Concurrent Users: $CONCURRENT_USERS"
    log "Requests per User: $REQUESTS_PER_USER"
    log "Test Duration: ${TEST_DURATION}s"
    
    # Test data for each function
    local test_data_map='{
        "agent-1-project-validator": "{\"project_name\": \"Test AI Project\", \"problem_statement\": \"Companies struggle with AI implementation and lack expert guidance\", \"target_industry\": \"Technology\", \"solution_description\": \"An AI consulting platform\"}",
        "agent-2-smart-contract": "{\"contract_type\": \"ERC20\", \"name\": \"Test Token\", \"symbol\": \"TEST\", \"total_supply\": \"1000000\"}",
        "agent-5-notification-system": "{\"user_id\": \"test-user\", \"type\": \"email\", \"recipient\": \"test@example.com\", \"subject\": \"Test\", \"message\": \"Test\"}",
        "agent-6-kyc-aml": "{\"user_id\": \"test-user\", \"document_type\": \"passport\", \"document_number\": \"123456789\", \"full_name\": \"Test User\"}",
        "agent-7-analytics": "{\"event_type\": \"user_action\", \"user_id\": \"test-user\", \"properties\": {\"action\": \"button_click\", \"page\": \"dashboard\"}}",
        "agent-8-legal-compliance": "{\"document_type\": \"terms_of_service\", \"content\": \"Test terms of service content\", \"jurisdiction\": \"US\"}",
        "agent-9-token-economics": "{\"token_symbol\": \"BTC\", \"analysis_type\": \"price_prediction\", \"timeframe\": \"24h\"}",
        "agent-10-project-onboarding": "{\"project_id\": \"test-project\", \"user_id\": \"test-user\", \"onboarding_step\": \"profile_completion\"}",
        "agent-11-community-manager": "{\"community_id\": \"test-community\", \"action\": \"create_post\", \"content\": \"Test post\"}",
        "agent-12-smart-contract-deployer": "{\"contract_code\": \"contract code\", \"network\": \"polygon\", \"deployment_type\": \"ERC20\"}",
        "agent-13-risk-score": "{\"idea_text\": \"Test investment idea\", \"target_industry\": \"Cryptocurrency\", \"project_name\": \"Test Project\"}",
        "agent-14-marketplace": "{\"action\": \"list_product\", \"product_data\": {\"name\": \"Test Product\", \"price\": \"100.00\", \"category\": \"digital\"}}",
        "agent-15-marketing-growth": "{\"campaign_type\": \"social_media\", \"target_audience\": \"tech professionals\", \"budget\": \"1000\"}",
        "agent-16-investment-advisor": "{\"user_risk_profile\": \"moderate\", \"investment_amount\": \"10000\", \"time_horizon\": \"5 years\"}",
        "agent-17-oracle": "{\"data_request\": \"BTC_price\", \"source\": \"binance\", \"confidence_threshold\": 0.8}",
        "agent-18-security-monitoring": "{\"alert_type\": \"suspicious_activity\", \"user_id\": \"test-user\", \"severity\": \"medium\"}",
        "agent-19-education": "{\"topic\": \"blockchain basics\", \"difficulty_level\": \"beginner\", \"learning_style\": \"visual\"}",
        "agent-20-ai-assistant": "{\"query\": \"What is blockchain?\", \"context\": \"educational\", \"user_id\": \"test-user\"}",
        "agent-72-financial-analyzer": "{\"analysis_type\": \"portfolio_performance\", \"user_id\": \"test-user\", \"time_period\": \"30d\"}",
        "create-admin-user": "{\"email\": \"admin@test.com\", \"password\": \"securepassword123\", \"role\": \"admin\"}",
        "notification-system": "{\"user_id\": \"test-user\", \"notification_type\": \"in_app\", \"title\": \"Test\", \"message\": \"Test message\"}"
    }'
    
    # Function names to test (you can customize this list)
    local function_names=(
        "agent-1-project-validator"
        "agent-2-smart-contract"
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
    
    # Check dependencies
    if ! command -v curl &> /dev/null; then
        error "curl is required but not installed."
        exit 1
    fi
    
    if ! command -v bc &> /dev/null; then
        warn "bc is not installed. Calculations may be less accurate."
    fi
    
    # Run benchmarks
    for func_name in "${function_names[@]}"; do
        # Extract test data for this function
        local test_data=$(echo "$test_data_map" | jq -r ".\"$func_name\"" 2>/dev/null || echo "{}")
        
        if [ "$test_data" != "null" ] && [ "$test_data" != "{}" ]; then
            benchmark_function "$func_name" "$test_data"
        else
            warn "No test data defined for $func_name"
        fi
    done
    
    # Generate summary report
    log "Generating summary report..."
    local summary_file="$RESULTS_DIR/summary-report.json"
    local total_functions=${#function_names[@]}
    local passed_functions=0
    
    for func in "${function_names[@]}"; do
        if [ -f "$RESULTS_DIR/${func}-benchmark.json" ]; then
            passed_functions=$((passed_functions + 1))
        fi
    done
    
    cat > "$summary_file" << EOF
{
  "benchmark_summary": {
    "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
    "base_url": "$BASE_URL",
    "test_config": {
      "concurrent_users": $CONCURRENT_USERS,
      "requests_per_user": $REQUESTS_PER_USER,
      "test_duration_seconds": $TEST_DURATION
    },
    "results": {
      "total_functions": $total_functions,
      "tested_functions": $passed_functions,
      "success_rate": $(echo "scale=4; $passed_functions / $total_functions" | bc -l 2>/dev/null || echo "0")
    }
  },
  "function_details": [
$(for func in "${function_names[@]}"; do
    if [ -f "$RESULTS_DIR/${func}-benchmark.json" ]; then
        echo "    $(jq -c . "$RESULTS_DIR/${func}-benchmark.json" 2>/dev/null || echo "{}"),"
    fi
done | sed '$ s/,$//')]
  ]
}
EOF
    
    log "Benchmark completed!"
    log "Summary report: $summary_file"
    log "Detailed results: $RESULTS_DIR/"
    log "Log file: $LOG_FILE"
}

# Show usage
show_usage() {
    echo "Edge Functions Performance Benchmarking Tool"
    echo ""
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "OPTIONS:"
    echo "  --users N         Number of concurrent users (default: 10)"
    echo "  --requests N      Requests per user (default: 10)"
    echo "  --duration N      Test duration in seconds (default: 60)"
    echo "  --url URL         Base URL for functions"
    echo "  --help            Show this help message"
    echo ""
    echo "ENVIRONMENT VARIABLES:"
    echo "  BASE_URL                    Base URL for functions"
    echo "  CONCURRENT_USERS            Number of concurrent users"
    echo "  REQUESTS_PER_USER           Requests per user"
    echo "  TEST_DURATION               Test duration in seconds"
    echo "  SUPABASE_SERVICE_ROLE_KEY   Supabase service role key"
    echo ""
    echo "EXAMPLES:"
    echo "  $0                                    # Default benchmark"
    echo "  CONCURRENT_USERS=20 $0 --duration 120 # Custom parameters"
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --users)
            CONCURRENT_USERS="$2"
            shift 2
            ;;
        --requests)
            REQUESTS_PER_USER="$2"
            shift 2
            ;;
        --duration)
            TEST_DURATION="$2"
            shift 2
            ;;
        --url)
            BASE_URL="$2"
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

main() {
    log "Edge Functions Performance Benchmarking Suite"
    log "=============================================="
    
    # Validate parameters
    if [ "$CONCURRENT_USERS" -lt 1 ]; then
        error "Concurrent users must be at least 1"
        exit 1
    fi
    
    if [ "$REQUESTS_PER_USER" -lt 1 ]; then
        error "Requests per user must be at least 1"
        exit 1
    fi
    
    if [ "$TEST_DURATION" -lt 10 ]; then
        warn "Test duration is less than 10 seconds. Results may not be reliable."
    fi
    
    benchmark_all_functions
}

main "$@"
