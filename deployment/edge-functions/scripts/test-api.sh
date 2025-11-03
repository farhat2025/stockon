#!/bin/bash

# API Testing Script for Edge Functions
# Tests all edge functions with sample data

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BASE_URL="${BASE_URL:-http://localhost:54321/functions/v1}"
TIMEOUT=30
MAX_RETRIES=3
TEST_RESULTS_FILE="tests/test-results-$(date +%Y%m%d-%H%M%S).json"

# Create tests directory if not exists
mkdir -p tests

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

# Initialize test results
init_test_results() {
    cat > "$TEST_RESULTS_FILE" << 'EOF'
{
  "test_run": {
    "timestamp": "",
    "base_url": "",
    "total_functions": 0,
    "total_tests": 0,
    "passed": 0,
    "failed": 0,
    "errors": []
  },
  "function_results": {}
}
EOF
}

# Test function
test_function() {
    local func_name="$1"
    local test_data="$2"
    local expected_status="${3:-200}"
    
    log "Testing function: $func_name"
    
    local result
    local status_code
    local response_time
    local start_time=$(date +%s.%N)
    
    # Make the request
    result=$(curl -s -w "\n%{http_code}" \
        -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
        -d "$test_data" \
        --max-time "$TIMEOUT" \
        "${BASE_URL}/${func_name}" 2>/dev/null || echo "")
    
    local end_time=$(date +%s.%N)
    response_time=$(echo "$end_time - $start_time" | bc)
    
    # Extract status code and response body
    status_code=$(echo "$result" | tail -n1)
    response_body=$(echo "$result" | sed '$d')
    
    # Check if function exists
    if echo "$response_body" | grep -q "Function not found" 2>/dev/null; then
        warn "Function $func_name not found"
        return 1
    fi
    
    # Test the response
    local test_passed=false
    local error_msg=""
    
    if [[ "$status_code" == "$expected_status" ]]; then
        # Check if response is valid JSON
        if echo "$response_body" | jq . >/dev/null 2>&1; then
            test_passed=true
        else
            error_msg="Response is not valid JSON"
        fi
    else
        error_msg="Expected status $expected_status, got $status_code"
    fi
    
    # Log results
    if [ "$test_passed" = true ]; then
        log "✓ $func_name PASSED (${response_time}s, status: $status_code)"
        echo "$response_body" | jq . > "tests/${func_name}-response.json" 2>/dev/null || true
        return 0
    else
        error "✗ $func_name FAILED: $error_msg"
        echo "Response: $response_body" > "tests/${func_name}-error.json"
        return 1
    fi
}

# Test specific functions with their sample data
test_agent_1_validator() {
    local test_data='{
        "project_name": "Test AI Project",
        "problem_statement": "Companies struggle with AI implementation and lack expert guidance",
        "target_industry": "Technology",
        "solution_description": "An AI consulting platform that provides expert guidance and implementation support"
    }'
    test_function "agent-1-project-validator" "$test_data"
}

test_agent_2_smart_contract() {
    local test_data='{
        "contract_type": "ERC20",
        "name": "Test Token",
        "symbol": "TEST",
        "total_supply": "1000000"
    }'
    test_function "agent-2-smart-contract" "$test_data"
}

test_agent_5_notification_system() {
    local test_data='{
        "user_id": "test-user-123",
        "type": "email",
        "recipient": "test@example.com",
        "subject": "Test Notification",
        "message": "This is a test notification"
    }'
    test_function "agent-5-notification-system" "$test_data"
}

test_agent_6_kyc() {
    local test_data='{
        "user_id": "test-user-123",
        "document_type": "passport",
        "document_number": "123456789",
        "full_name": "Test User"
    }'
    test_function "agent-6-kyc-aml" "$test_data"
}

test_agent_7_analytics() {
    local test_data='{
        "event_type": "user_action",
        "user_id": "test-user-123",
        "properties": {
            "action": "button_click",
            "page": "dashboard"
        }
    }'
    test_function "agent-7-analytics" "$test_data"
}

test_agent_8_legal() {
    local test_data='{
        "document_type": "terms_of_service",
        "content": "Test terms of service content",
        "jurisdiction": "US"
    }'
    test_function "agent-8-legal-compliance" "$test_data"
}

test_agent_9_token_economics() {
    local test_data='{
        "token_symbol": "BTC",
        "analysis_type": "price_prediction",
        "timeframe": "24h"
    }'
    test_function "agent-9-token-economics" "$test_data"
}

test_agent_10_onboarding() {
    local test_data='{
        "project_id": "test-project-123",
        "user_id": "test-user-123",
        "onboarding_step": "profile_completion"
    }'
    test_function "agent-10-project-onboarding" "$test_data"
}

test_agent_11_community() {
    local test_data='{
        "community_id": "test-community-123",
        "action": "create_post",
        "content": "Test community post content"
    }'
    test_function "agent-11-community-manager" "$test_data"
}

test_agent_12_deployer() {
    local test_data='{
        "contract_code": "contract code here",
        "network": "polygon",
        "deployment_type": "ERC20"
    }'
    test_function "agent-12-smart-contract-deployer" "$test_data"
}

test_agent_13_risk() {
    local test_data='{
        "idea_text": "Test investment idea in crypto space",
        "target_industry": "Cryptocurrency",
        "project_name": "Test Project"
    }'
    test_function "agent-13-risk-score" "$test_data"
}

test_agent_14_marketplace() {
    local test_data='{
        "action": "list_product",
        "product_data": {
            "name": "Test Product",
            "price": "100.00",
            "category": "digital"
        }
    }'
    test_function "agent-14-marketplace" "$test_data"
}

test_agent_15_marketing() {
    local test_data='{
        "campaign_type": "social_media",
        "target_audience": "tech professionals",
        "budget": "1000"
    }'
    test_function "agent-15-marketing-growth" "$test_data"
}

test_agent_16_investment() {
    local test_data='{
        "user_risk_profile": "moderate",
        "investment_amount": "10000",
        "time_horizon": "5 years"
    }'
    test_function "agent-16-investment-advisor" "$test_data"
}

test_agent_17_oracle() {
    local test_data='{
        "data_request": "BTC_price",
        "source": "binance",
        "confidence_threshold": 0.8
    }'
    test_function "agent-17-oracle" "$test_data"
}

test_agent_18_security() {
    local test_data='{
        "alert_type": "suspicious_activity",
        "user_id": "test-user-123",
        "severity": "medium"
    }'
    test_function "agent-18-security-monitoring" "$test_data"
}

test_agent_19_education() {
    local test_data='{
        "topic": "blockchain basics",
        "difficulty_level": "beginner",
        "learning_style": "visual"
    }'
    test_function "agent-19-education" "$test_data"
}

test_agent_20_ai() {
    local test_data='{
        "query": "What is blockchain?",
        "context": "educational",
        "user_id": "test-user-123"
    }'
    test_function "agent-20-ai-assistant" "$test_data"
}

test_agent_72_financial() {
    local test_data='{
        "analysis_type": "portfolio_performance",
        "user_id": "test-user-123",
        "time_period": "30d"
    }'
    test_function "agent-72-financial-analyzer" "$test_data"
}

test_create_admin_user() {
    local test_data='{
        "email": "admin@test.com",
        "password": "securepassword123",
        "role": "admin"
    }'
    test_function "create-admin-user" "$test_data"
}

test_notification_system() {
    local test_data='{
        "user_id": "test-user-123",
        "notification_type": "in_app",
        "title": "Test Notification",
        "message": "This is a test notification message"
    }'
    test_function "notification-system" "$test_data"
}

# Test all functions
test_all_functions() {
    log "Starting API tests for all edge functions..."
    log "Base URL: $BASE_URL"
    
    # Check if base URL is reachable
    if ! curl -s --max-time 10 "$BASE_URL/health" >/dev/null 2>&1; then
        warn "Could not reach $BASE_URL. Make sure Supabase is running or update BASE_URL."
    fi
    
    local total_tests=0
    local passed_tests=0
    local failed_tests=0
    
    # Test each function
    local test_functions=(
        "test_agent_1_validator"
        "test_agent_2_smart_contract"
        "test_agent_5_notification_system"
        "test_agent_6_kyc"
        "test_agent_7_analytics"
        "test_agent_8_legal"
        "test_agent_9_token_economics"
        "test_agent_10_onboarding"
        "test_agent_11_community"
        "test_agent_12_deployer"
        "test_agent_13_risk"
        "test_agent_14_marketplace"
        "test_agent_15_marketing"
        "test_agent_16_investment"
        "test_agent_17_oracle"
        "test_agent_18_security"
        "test_agent_19_education"
        "test_agent_20_ai"
        "test_agent_72_financial"
        "test_create_admin_user"
        "test_notification_system"
    )
    
    for test_func in "${test_functions[@]}"; do
        total_tests=$((total_tests + 1))
        if $test_func; then
            passed_tests=$((passed_tests + 1))
        else
            failed_tests=$((failed_tests + 1))
        fi
        echo ""
    done
    
    # Print summary
    log "Test Summary:"
    log "Total Tests: $total_tests"
    log "Passed: $passed_tests"
    log "Failed: $failed_tests"
    
    if [ $failed_tests -eq 0 ]; then
        log "All tests passed! ✓"
        return 0
    else
        error "Some tests failed. Check tests/ directory for details."
        return 1
    fi
}

# Main function
main() {
    log "Edge Functions API Testing Suite"
    log "================================"
    
    init_test_results
    
    # Check dependencies
    if ! command -v curl &> /dev/null; then
        error "curl is required but not installed."
        exit 1
    fi
    
    if ! command -v jq &> /dev/null; then
        warn "jq is not installed. JSON responses won't be prettified."
    fi
    
    # Run tests
    test_all_functions
    
    log "Test results saved to: $TEST_RESULTS_FILE"
    log "Individual test responses saved to: tests/"
}

# Show usage
show_usage() {
    echo "Edge Functions API Testing Script"
    echo ""
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "OPTIONS:"
    echo "  --url URL       Base URL for functions (default: http://localhost:54321/functions/v1)"
    echo "  --help          Show this help message"
    echo ""
    echo "ENVIRONMENT VARIABLES:"
    echo "  BASE_URL                    Base URL for functions"
    echo "  SUPABASE_SERVICE_ROLE_KEY   Supabase service role key for authorization"
    echo ""
    echo "EXAMPLES:"
    echo "  $0                                    # Test with default local URL"
    echo "  BASE_URL=https://api.example.com $0  # Test with custom URL"
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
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

main
