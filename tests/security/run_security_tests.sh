#!/bin/bash

# STOCKON Security Test Automation Script
# =======================================
# 
# This script automates the execution of comprehensive security tests
# for all agents in the STOCKON platform.
#
# Usage: ./run_security_tests.sh [options]
# Options:
#   --full        Run full test suite (default)
#   --rls-only    Run only RLS integrity tests
#   --jwt-only    Run only JWT validation tests  
#   --pentest-only Run only penetration tests
#   --agents-only Run only agent-specific tests
#   --report      Generate only security report
#   --help        Show this help message

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SECURITY_DIR="$SCRIPT_DIR"
WORKSPACE_DIR="$(dirname "$SCRIPT_DIR")"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
LOG_FILE="$SECURITY_DIR/security_test_log_$TIMESTAMP.log"
REPORT_FILE="$SECURITY_DIR/security_test_report_$TIMESTAMP.json"

# Print colored output
print_color() {
    local color=$1
    shift
    echo -e "${color}$@${NC}"
}

# Print header
print_header() {
    echo
    print_color $BLUE "════════════════════════════════════════════════════════════════════════════════"
    print_color $BLUE "🔐 STOCKON SECURITY TEST SUITE"
    print_color $BLUE "════════════════════════════════════════════════════════════════════════════════"
    echo
}

# Print test category header
print_category() {
    local category=$1
    echo
    print_color $PURPLE "🧪 $category"
    print_color $PURPLE "────────────────────────────────────────────────────────────────────────────────"
}

# Check prerequisites
check_prerequisites() {
    print_color $YELLOW "Checking prerequisites..."
    
    # Check if Python is available
    if ! command -v python3 &> /dev/null; then
        print_color $RED "❌ Python 3 is required but not installed"
        exit 1
    fi
    
    # Check if security test files exist
    if [[ ! -f "$SECURITY_DIR/standalone_security_runner.py" ]]; then
        print_color $RED "❌ Security test runner not found"
        exit 1
    fi
    
    print_color $GREEN "✅ Prerequisites check passed"
}

# Run specific test category
run_test_category() {
    local category=$1
    local description=$2
    
    print_category "$description"
    
    # Add timestamp to log
    echo "$(date): Starting $description" >> "$LOG_FILE"
    
    # Run the specific tests based on category
    case $category in
        "rls")
            python3 "$SECURITY_DIR/standalone_security_runner.py" --rls-only
            ;;
        "jwt")
            python3 "$SECURITY_DIR/standalone_security_runner.py" --jwt-only
            ;;
        "pentest")
            python3 "$SECURITY_DIR/standalone_security_runner.py" --pentest-only
            ;;
        "agents")
            python3 "$SECURITY_DIR/standalone_security_runner.py" --agents-only
            ;;
        "full")
            python3 "$SECURITY_DIR/standalone_security_runner.py"
            ;;
        *)
            print_color $RED "❌ Unknown test category: $category"
            exit 1
            ;;
    esac
    
    echo "$(date): Completed $description" >> "$LOG_FILE"
}

# Generate security report
generate_report() {
    print_category "Security Report Generation"
    
    if [[ -f "$REPORT_FILE" ]]; then
        print_color $GREEN "📋 Security report generated: $REPORT_FILE"
        
        # Display summary
        echo
        print_color $YELLOW "📊 Report Summary:"
        if command -v jq &> /dev/null; then
            python3 -c "
import json
with open('$REPORT_FILE', 'r') as f:
    report = json.load(f)

summary = report['summary']
print(f'  Total Tests: {summary[\"total_tests\"]}')
print(f'  Passed: {summary[\"passed\"]}')
print(f'  Failed: {summary[\"failed\"]}')
print(f'  Success Rate: {summary[\"success_rate\"]}')
print(f'  Security Violations: {summary[\"security_violations\"]}')
print()
print('Top Recommendations:')
for i, rec in enumerate(report['recommendations'][:5], 1):
    print(f'  {i}. {rec}')
"
        else
            print_color $YELLOW "Install 'jq' for detailed report analysis"
        fi
    else
        print_color $RED "❌ Security report not found"
    fi
}

# Send notifications (if configured)
send_notifications() {
    local status=$1
    local summary=$2
    
    # Check if webhook URL is configured
    if [[ -n "$SECURITY_WEBHOOK_URL" ]]; then
        print_color $YELLOW "📡 Sending notification to configured webhook..."
        
        # Send notification (example for Slack/Teams webhook)
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"🔐 STOCKON Security Test $status\",\"attachments\":[{\"color\":\"$status\",\"text\":\"$summary\"}]}" \
            "$SECURITY_WEBHOOK_URL" || print_color $YELLOW "Notification failed (non-critical)"
    fi
    
    # Email notification (if configured)
    if [[ -n "$SECURITY_EMAIL" ]] && command -v mail &> /dev/null; then
        print_color $YELLOW "📧 Sending email notification..."
        echo "$summary" | mail -s "STOCKON Security Test $status" "$SECURITY_EMAIL" || \
            print_color $YELLOW "Email notification failed (non-critical)"
    fi
}

# Cleanup function
cleanup() {
    print_color $YELLOW "🧹 Cleaning up temporary files..."
    
    # Remove old log files (keep last 5)
    find "$SECURITY_DIR" -name "security_test_log_*.log" -type f | \
        sort -r | tail -n +6 | xargs rm -f 2>/dev/null || true
    
    # Remove old reports (keep last 10)
    find "$SECURITY_DIR" -name "security_test_report_*.json" -type f | \
        sort -r | tail -n +11 | xargs rm -f 2>/dev/null || true
    
    print_color $GREEN "✅ Cleanup completed"
}

# Show usage
show_usage() {
    cat << EOF
STOCKON Security Test Automation Script

Usage: $0 [options]

Options:
  --full         Run full test suite (default)
  --rls-only     Run only RLS integrity tests
  --jwt-only     Run only JWT validation tests
  --pentest-only Run only penetration tests
  --rate-limit   Run only rate limiting tests
  --agents-only  Run only agent-specific tests
  --input-only   Run only input validation tests
  --report       Generate only security report
  --continuous   Run in continuous monitoring mode (Ctrl+C to stop)
  --help         Show this help message

Environment Variables:
  SECURITY_WEBHOOK_URL  Webhook URL for notifications
  SECURITY_EMAIL        Email address for notifications
  SECURITY_LOG_LEVEL    Log level (DEBUG, INFO, WARN, ERROR)

Examples:
  $0                    # Run full security test suite
  $0 --rls-only         # Test only RLS policies
  $0 --pentest-only     # Test only penetration scenarios
  $0 --continuous       # Run in monitoring mode

EOF
}

# Continuous monitoring mode
run_continuous_monitoring() {
    print_color $YELLOW "🔄 Starting continuous security monitoring mode..."
    print_color $YELLOW "Press Ctrl+C to stop monitoring"
    echo
    
    local interval=${SECURITY_MONITOR_INTERVAL:-300}  # Default 5 minutes
    local iteration=1
    
    while true; do
        print_color $BLUE "════════════════════════════════════════════════════════════════════════════════"
        print_color $BLUE "🔄 Security Monitor Iteration #$iteration ($(date))"
        print_color $BLUE "════════════════════════════════════════════════════════════════════════════════"
        
        # Run full test suite
        run_test_category "full" "Security Test Suite - Iteration #$iteration"
        
        # Generate report
        generate_report
        
        # Check for critical violations
        if [[ -f "$REPORT_FILE" ]] && command -v jq &> /dev/null; then
            violations=$(python3 -c "
import json
try:
    with open('$REPORT_FILE', 'r') as f:
        report = json.load(f)
    print(report['summary']['security_violations'])
except:
    print(0)
" 2>/dev/null || echo "0")
            
            if [[ "$violations" -gt 0 ]]; then
                print_color $RED "🚨 SECURITY VIOLATIONS DETECTED: $violations"
                send_notifications "WARNING" "Security test iteration #$iteration found $violations violations"
            fi
        fi
        
        iteration=$((iteration + 1))
        
        print_color $YELLOW "⏳ Waiting $interval seconds until next scan..."
        sleep "$interval"
    done
}

# Main execution
main() {
    local mode=${1:-"--full"}
    
    # Initialize log file
    echo "$(date): STOCKON Security Test Suite started" > "$LOG_FILE"
    
    print_header
    check_prerequisites
    
    case $mode in
        "--help"|"-h")
            show_usage
            exit 0
            ;;
        "--full")
            print_color $GREEN "🚀 Running full security test suite..."
            run_test_category "full" "Full Security Test Suite"
            ;;
        "--rls-only")
            print_color $GREEN "🔐 Running RLS integrity tests..."
            run_test_category "rls" "RLS (Row Level Security) Integrity Tests"
            ;;
        "--jwt-only")
            print_color $GREEN "🔑 Running JWT validation tests..."
            run_test_category "jwt" "JWT Validation Tests"
            ;;
        "--pentest-only")
            print_color $GREEN "🛡️ Running penetration tests..."
            run_test_category "pentest" "Penetration Testing Scenarios"
            ;;
        "--rate-limit")
            print_color $GREEN "⏱️ Running rate limiting tests..."
            run_test_category "rate-limit" "Rate Limiting Tests"
            ;;
        "--agents-only")
            print_color $GREEN "🤖 Running agent security tests..."
            run_test_category "agents" "Agent Security Tests"
            ;;
        "--input-only")
            print_color $GREEN "📝 Running input validation tests..."
            run_test_category "input" "Input Validation Tests"
            ;;
        "--report")
            print_color $GREEN "📋 Generating security report..."
            generate_report
            ;;
        "--continuous")
            run_continuous_monitoring
            ;;
        *)
            print_color $RED "❌ Unknown option: $mode"
            echo
            show_usage
            exit 1
            ;;
    esac
    
    # Generate final report
    generate_report
    
    # Cleanup old files
    cleanup
    
    # Summary
    print_header
    if [[ -f "$REPORT_FILE" ]] && command -v jq &> /dev/null; then
        summary=$(python3 -c "
import json
with open('$REPORT_FILE', 'r') as f:
    report = json.load(f)
summary = report['summary']
print(f'✅ Tests completed: {summary[\"total_tests\"]} total, {summary[\"passed\"]} passed, {summary[\"failed\"]} failed')
print(f'📊 Success rate: {summary[\"success_rate\"]}')
print(f'🚨 Security violations: {summary[\"security_violations\"]}')
")
        
        print_color $BLUE "$summary"
        
        # Send notifications if there were failures or violations
        failures=${summary##*failed, }
        failures=${failes%% *}
        violations=$(echo "$summary" | grep -o "[0-9]* security violations" | grep -o "[0-9]*")
        
        if [[ "$failures" -gt 0 ]] || [[ "$violations" -gt 0 ]]; then
            status="FAILED"
            message="Security test completed with $failures failures and $violations violations"
        else
            status="PASSED"
            message="All security tests passed successfully"
        fi
        
        send_notifications "$status" "$message"
    fi
    
    print_color $GREEN "📋 Full report saved to: $REPORT_FILE"
    print_color $GREEN "📋 Log file saved to: $LOG_FILE"
    echo
    
    # Exit with appropriate code
    if [[ -f "$REPORT_FILE" ]] && command -v jq &> /dev/null; then
        failures=$(python3 -c "
import json
try:
    with open('$REPORT_FILE', 'r') as f:
        report = json.load(f)
    print(report['summary']['failed'])
except:
    print(0)
" 2>/dev/null || echo "1")
        
        if [[ "$failures" -gt 0 ]]; then
            exit 1
        fi
    fi
    
    exit 0
}

# Trap cleanup on exit
trap cleanup EXIT

# Run main function
main "$@"