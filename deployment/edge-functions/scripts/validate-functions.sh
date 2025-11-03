#!/bin/bash

# Function Validation Script
# Validates all edge functions for syntax, structure, and best practices

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
VALIDATION_REPORT="validation-report-$(date +%Y%m%d-%H%M%S).txt"
FUNCTIONS_DIR="functions"

# Create reports directory
mkdir -p reports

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

# Initialize validation report
init_report() {
    echo "Edge Functions Validation Report" > "$VALIDATION_REPORT"
    echo "=================================" >> "$VALIDATION_REPORT"
    echo "Timestamp: $(date)" >> "$VALIDATION_REPORT"
    echo "Directory: $FUNCTIONS_DIR" >> "$VALIDATION_REPORT"
    echo "" >> "$VALIDATION_REPORT"
}

# Validate file structure
validate_structure() {
    local func_path="$1"
    local func_name=$(basename "$func_path")
    local issues=0
    
    log "Validating structure for $func_name..."
    
    # Check if index.ts exists
    if [ ! -f "$func_path/index.ts" ]; then
        error "Missing index.ts in $func_name"
        echo "- Missing index.ts file" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    return $issues
}

# Validate TypeScript syntax
validate_syntax() {
    local func_path="$1"
    local func_name=$(basename "$func_path")
    local index_file="$func_path/index.ts"
    local issues=0
    
    log "Validating syntax for $func_name..."
    
    # Check if file exists
    if [ ! -f "$index_file" ]; then
        return 1
    fi
    
    # Basic syntax checks using grep
    # Check for Deno.serve
    if ! grep -q "Deno.serve" "$index_file"; then
        error "$func_name: Missing Deno.serve call"
        echo "- Missing Deno.serve call" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for CORS headers
    if ! grep -q "Access-Control-Allow-Origin" "$index_file"; then
        warn "$func_name: Missing CORS headers"
        echo "- Missing CORS headers" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for error handling
    if ! grep -q "catch.*error" "$index_file"; then
        warn "$func_name: Missing error handling"
        echo "- Missing error handling" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for proper response structure
    if ! grep -q "new Response" "$index_file"; then
        error "$func_name: Missing Response constructor"
        echo "- Missing Response constructor" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    return $issues
}

# Validate CORS configuration
validate_cors() {
    local func_path="$1"
    local func_name=$(basename "$func_path")
    local index_file="$func_path/index.ts"
    local issues=0
    
    log "Validating CORS for $func_name..."
    
    if [ ! -f "$index_file" ]; then
        return 1
    fi
    
    # Check for required CORS headers
    local required_headers=(
        "Access-Control-Allow-Origin"
        "Access-Control-Allow-Methods"
        "Access-Control-Allow-Headers"
    )
    
    for header in "${required_headers[@]}"; do
        if ! grep -q "$header" "$index_file"; then
            warn "$func_name: Missing CORS header: $header"
            echo "- Missing CORS header: $header" >> "$VALIDATION_REPORT"
            issues=$((issues + 1))
        fi
    done
    
    return $issues
}

# Validate error handling
validate_error_handling() {
    local func_path="$1"
    local func_name=$(basename "$func_path")
    local index_file="$func_path/index.ts"
    local issues=0
    
    log "Validating error handling for $func_name..."
    
    if [ ! -f "$index_file" ]; then
        return 1
    fi
    
    # Check for try-catch block
    if ! grep -q "try.*{" "$index_file" || ! grep -q "catch" "$index_file"; then
        error "$func_name: Missing try-catch block"
        echo "- Missing try-catch block" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for proper error response structure
    if ! grep -q "error.*code.*message" "$index_file"; then
        warn "$func_name: Error response should include code and message"
        echo "- Error response should include code and message" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for console.error
    if ! grep -q "console.error" "$index_file"; then
        warn "$func_name: Missing console.error for error logging"
        echo "- Missing console.error for error logging" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    return $issues
}

# Validate request handling
validate_request_handling() {
    local func_path="$1"
    local func_name=$(basename "$func_path")
    local index_file="$func_path/index.ts"
    local issues=0
    
    log "Validating request handling for $func_name..."
    
    if [ ! -f "$index_file" ]; then
        return 1
    fi
    
    # Check for OPTIONS method handling
    if ! grep -q "req.method.*OPTIONS" "$index_file" && ! grep -q "OPTIONS.*req.method" "$index_file"; then
        warn "$func_name: Missing OPTIONS method handling for CORS preflight"
        echo "- Missing OPTIONS method handling" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for request body parsing
    if ! grep -q "await req.json" "$index_file" && ! grep -q "req.body" "$index_file"; then
        warn "$func_name: No request body parsing detected"
        echo "- No request body parsing detected" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for proper response headers
    if ! grep -q "Content-Type.*application/json" "$index_file"; then
        warn "$func_name: Missing Content-Type header in response"
        echo "- Missing Content-Type header" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    return $issues
}

# Validate security practices
validate_security() {
    local func_path="$1"
    local func_name=$(basename "$func_path")
    local index_file="$func_path/index.ts"
    local issues=0
    
    log "Validating security for $func_name..."
    
    if [ ! -f "$index_file" ]; then
        return 1
    fi
    
    # Check for authentication/authorization
    if ! grep -q "authorization\|Authorization" "$index_file"; then
        warn "$func_name: No authorization checks detected"
        echo "- No authorization checks detected" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for input validation
    if ! grep -q "if.*!.*\w.*throw\|if.*!\w.*throw" "$index_file"; then
        warn "$func_name: No input validation detected"
        echo "- No input validation detected" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for environment variable usage
    if ! grep -q "Deno.env.get" "$index_file"; then
        warn "$func_name: No environment variable access detected"
        echo "- No environment variable access detected" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    return $issues
}

# Validate code quality
validate_code_quality() {
    local func_path="$1"
    local func_name=$(basename "$func_path")
    local index_file="$func_path/index.ts"
    local issues=0
    
    log "Validating code quality for $func_name..."
    
    if [ ! -f "$index_file" ]; then
        return 1
    fi
    
    # Check file size (warn if very large)
    local line_count=$(wc -l < "$index_file")
    if [ $line_count -gt 500 ]; then
        warn "$func_name: Large file ($line_count lines). Consider breaking into smaller functions."
        echo "- Large file ($line_count lines)" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for TODO comments
    local todo_count=$(grep -c "TODO\|FIXME\|XXX" "$index_file" || echo "0")
    if [ $todo_count -gt 0 ]; then
        warn "$func_name: Found $todo_count TODO/FIXME comments"
        echo "- Found $todo_count TODO/FIXME comments" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    # Check for console.log (should be console.error for errors)
    local console_log_count=$(grep -c "console.log" "$index_file" || echo "0")
    if [ $console_log_count -gt 0 ]; then
        warn "$func_name: Found console.log statements (should use console.error for errors)"
        echo "- Found $console_log_count console.log statements" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    return $issues
}

# Validate function naming and structure
validate_naming() {
    local func_path="$1"
    local func_name=$(basename "$func_path")
    local issues=0
    
    log "Validating naming for $func_name..."
    
    # Check if name follows convention
    if [[ ! "$func_name" =~ ^(agent-|create-|notification-).* ]]; then
        warn "$func_name: Function name doesn't follow naming convention (agent-*, create-*, notification-*)"
        echo "- Function name doesn't follow naming convention" >> "$VALIDATION_REPORT"
        issues=$((issues + 1))
    fi
    
    return $issues
}

# Validate all functions
validate_all_functions() {
    log "Starting validation of all edge functions..."
    
    init_report
    
    if [ ! -d "$FUNCTIONS_DIR" ]; then
        error "Functions directory not found: $FUNCTIONS_DIR"
        exit 1
    fi
    
    # Get list of function directories
    local function_dirs=($(find "$FUNCTIONS_DIR" -maxdepth 1 -type d -name "agent-*" -o -name "create-*" -o -name "notification-*"))
    
    if [ ${#function_dirs[@]} -eq 0 ]; then
        error "No functions found in $FUNCTIONS_DIR"
        exit 1
    fi
    
    log "Found ${#function_dirs[@]} functions to validate"
    
    local total_issues=0
    local validated_functions=0
    
    echo "Function Validation Results:" >> "$VALIDATION_REPORT"
    echo "============================" >> "$VALIDATION_REPORT"
    echo "" >> "$VALIDATION_REPORT"
    
    for func_dir in "${function_dirs[@]}"; do
        local func_name=$(basename "$func_dir")
        echo "" >> "$VALIDATION_REPORT"
        echo "Function: $func_name" >> "$VALIDATION_REPORT"
        echo "-------------------------------" >> "$VALIDATION_REPORT"
        
        local function_issues=0
        
        # Run all validations
        validate_structure "$func_dir" || function_issues=$((function_issues + $?))
        validate_syntax "$func_dir" || function_issues=$((function_issues + $?))
        validate_cors "$func_dir" || function_issues=$((function_issues + $?))
        validate_error_handling "$func_dir" || function_issues=$((function_issues + $?))
        validate_request_handling "$func_dir" || function_issues=$((function_issues + $?))
        validate_security "$func_dir" || function_issues=$((function_issues + $?))
        validate_code_quality "$func_dir" || function_issues=$((function_issues + $?))
        validate_naming "$func_dir" || function_issues=$((function_issues + $?))
        
        if [ $function_issues -eq 0 ]; then
            echo "✓ No issues found" >> "$VALIDATION_REPORT"
        else
            echo "Total issues: $function_issues" >> "$VALIDATION_REPORT"
        fi
        
        echo "" >> "$VALIDATION_REPORT"
        
        total_issues=$((total_issues + function_issues))
        validated_functions=$((validated_functions + 1))
        
        info "$func_name validated - Issues: $function_issues"
    done
    
    # Summary
    echo "" >> "$VALIDATION_REPORT"
    echo "Validation Summary:" >> "$VALIDATION_REPORT"
    echo "===================" >> "$VALIDATION_REPORT"
    echo "Total Functions: $validated_functions" >> "$VALIDATION_REPORT"
    echo "Total Issues: $total_issues" >> "$VALIDATION_REPORT"
    echo "Average Issues per Function: $(echo "scale=2; $total_issues / $validated_functions" | bc 2>/dev/null || echo "0")" >> "$VALIDATION_REPORT"
    
    log ""
    log "Validation completed!"
    log "Total Functions: $validated_functions"
    log "Total Issues: $total_issues"
    log "Report saved to: $VALIDATION_REPORT"
    
    if [ $total_issues -eq 0 ]; then
        log "✓ All functions passed validation!"
        return 0
    else
        warn "Some functions have issues. Check $VALIDATION_REPORT for details."
        return 1
    fi
}

# Show usage
show_usage() {
    echo "Edge Functions Validation Script"
    echo ""
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "OPTIONS:"
    echo "  --functions-dir DIR  Functions directory (default: functions)"
    echo "  --help               Show this help message"
    echo ""
    echo "VALIDATION CHECKS:"
    echo "  - File structure (index.ts present)"
    echo "  - TypeScript syntax"
    echo "  - CORS configuration"
    echo "  - Error handling"
    echo "  - Request handling"
    echo "  - Security practices"
    echo "  - Code quality"
    echo "  - Naming conventions"
    echo ""
    echo "EXAMPLES:"
    echo "  $0                          # Validate functions directory"
    echo "  $0 --functions-dir custom/  # Validate custom directory"
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --functions-dir)
            FUNCTIONS_DIR="$2"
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
    log "Edge Functions Validation Suite"
    log "================================"
    
    # Check if required tools are available
    if ! command -v grep &> /dev/null; then
        error "grep is required but not installed."
        exit 1
    fi
    
    if ! command -v wc &> /dev/null; then
        error "wc is required but not installed."
        exit 1
    fi
    
    validate_all_functions
}

main "$@"
