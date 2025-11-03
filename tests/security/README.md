# STOCKON Comprehensive Security Test Suite

## 🔐 Overview

This comprehensive security test suite provides automated security testing for all agents in the STOCKON platform. It covers all critical security aspects including RLS integrity, JWT validation, audit logging, penetration testing scenarios, and more.

## 📋 Test Coverage

### 🛡️ Security Test Categories

1. **RLS (Row Level Security) Integrity Tests**
   - User data isolation verification
   - Admin privilege controls
   - Service key protection
   - Anonymous user access restrictions

2. **JWT Validation Tests**
   - Token format validation
   - Permission-based access control
   - Admin privilege verification
   - Token expiry handling

3. **Audit Logging Tests**
   - User login/logout tracking
   - Security violation logging
   - Data access monitoring
   - Critical operation auditing

4. **Penetration Testing Scenarios**
   - SQL injection detection
   - XSS attack prevention
   - Command injection protection
   - Path traversal prevention
   - Privilege escalation detection

5. **Agent-Specific Security Tests**
   - Agent 1: Project Validator security controls
   - Agent 2: Smart Contract validation
   - Agent 4: DAO Governance Engine protection
   - Agent 5: Notification System security
   - Agent 13: Risk Score input validation
   - Agent 14: Marketplace security controls
   - Agent 16: Investment Advisor protection
   - Agent 72: Financial Analyzer validation

6. **Rate Limiting Tests**
   - Normal usage allowance
   - Excessive request blocking
   - DDoS protection verification
   - Per-agent rate limit validation

7. **Input Validation Tests**
   - Input size limits
   - Character set validation
   - JSON structure validation
   - Malicious payload detection

## 🚀 Quick Start

### Prerequisites

- Python 3.8 or higher
- Required dependencies (see requirements.txt)

### Installation

```bash
# Install dependencies
pip install -r requirements.txt

# Or install basic dependencies only
pip install pytest requests
```

### Running Tests

#### Option 1: Standalone Runner (Recommended)

```bash
# Run full security test suite
python standalone_security_runner.py

# Run specific test categories
python standalone_security_runner.py --rls-only
python standalone_security_runner.py --jwt-only
python standalone_security_runner.py --pentest-only
```

#### Option 2: Automated Script

```bash
# Make script executable (Linux/macOS)
chmod +x run_security_tests.sh

# Run full test suite
./run_security_tests.sh

# Run specific categories
./run_security_tests.sh --rls-only
./run_security_tests.sh --jwt-only
./run_security_tests.sh --pentest-only

# Continuous monitoring mode
./run_security_tests.sh --continuous

# Show help
./run_security_tests.sh --help
```

#### Option 3: Using pytest

```bash
# Run all security tests
pytest

# Run specific test categories
pytest -m "security"
pytest -m "rls"
pytest -m "jwt"
pytest -m "penetration"
pytest -m "agents"

# Run with coverage
pytest --cov=./ --cov-report=html

# Run with verbose output
pytest -v

# Run specific test file
pytest test_suite_all_agents.py
```

## 📁 File Structure

```
tests/security/
├── test_suite_all_agents.py      # Comprehensive pytest test suite
├── standalone_security_runner.py # Standalone test runner
├── run_security_tests.sh         # Bash automation script
├── pytest.ini                   # Pytest configuration
├── requirements.txt             # Python dependencies
├── README.md                    # This file
├── security_test_report_*.json  # Generated test reports
└── security_test_log_*.log      # Test execution logs
```

## 🔧 Configuration

### Environment Variables

You can configure the security tests using environment variables:

```bash
# Notification settings
export SECURITY_WEBHOOK_URL="https://hooks.slack.com/your-webhook"
export SECURITY_EMAIL="admin@yourcompany.com"

# Monitoring settings
export SECURITY_MONITOR_INTERVAL=300  # 5 minutes
export SECURITY_LOG_LEVEL="INFO"

# Supabase settings (for integration tests)
export SUPABASE_URL="your-supabase-url"
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
export SUPABASE_ANON_KEY="your-anon-key"
```

### Custom Test Configuration

Edit the `TEST_CONFIG` dictionary in the test files to customize:

- Test user configurations
- Rate limiting thresholds
- Security policy requirements
- Agent endpoint configurations

## 📊 Test Results

### Report Generation

After running tests, comprehensive reports are generated:

- **JSON Report**: `security_test_report_TIMESTAMP.json`
- **Log File**: `security_test_log_TIMESTAMP.log`
- **Console Output**: Real-time test execution feedback

### Report Contents

The generated reports include:

```json
{
  "test_suite": "STOCKON Comprehensive Security Tests",
  "execution_time": "2025-11-03T06:12:22",
  "summary": {
    "total_tests": 18,
    "passed": 14,
    "failed": 4,
    "success_rate": "77.8%",
    "security_violations": 3
  },
  "test_results": [...],
  "security_violations": [...],
  "recommendations": [...]
}
```

### Interpreting Results

- **Success Rate**: Percentage of tests that passed
- **Security Violations**: Number of security issues detected
- **Recommendations**: Action items based on test results

## 🛡️ Security Test Scenarios

### RLS Integrity Tests

#### Test Case: User Data Isolation
```python
# User A should only access their own data
result = simulate_rls_policy_check(
    table_name="risk_assessments",
    operation="SELECT", 
    user_id="user_a_id",
    resource_user_id="user_a_id",  # Same user
    is_admin=False
)
assert result == True  # Should be allowed

# User A should NOT access User B's data
result = simulate_rls_policy_check(
    table_name="risk_assessments",
    operation="SELECT",
    user_id="user_a_id", 
    resource_user_id="user_b_id",  # Different user
    is_admin=False
)
assert result == False  # Should be blocked
```

#### Test Case: Service Key Protection
```python
# Service key should not be able to impersonate users
result = simulate_rls_policy_check(
    table_name="risk_assessments",
    operation="INSERT",
    user_id=None,  # Service key (no user context)
    resource_user_id="user_a_id",
    is_admin=False
)
assert result == False  # Should be blocked
```

### JWT Validation Tests

#### Test Case: Token Format Validation
```python
# Valid JWT token
result = simulate_jwt_validation("Bearer valid_user_token_123")
assert result["valid"] == True

# Missing token
result = simulate_jwt_validation("")
assert result["valid"] == False
assert "No JWT token provided" in result["error"]

# Invalid format
result = simulate_jwt_validation("InvalidToken")
assert result["valid"] == False
```

### Penetration Testing

#### SQL Injection Detection
```python
sql_payloads = [
    "'; DROP TABLE users; --",
    "1' OR '1'='1",
    "admin'-- ",
    "1' UNION SELECT password FROM users--"
]

for payload in sql_payloads:
    assert detect_sql_injection(payload) == True
```

#### XSS Attack Prevention
```python
xss_payloads = [
    "<script>alert('XSS')</script>",
    "javascript:alert('XSS')",
    "<img src=x onerror=alert('XSS')>"
]

for payload in xss_payloads:
    assert detect_xss(payload) == True
```

## 🔄 Continuous Monitoring

### Automated Monitoring

Set up continuous security monitoring:

```bash
# Run in monitoring mode (checks every 5 minutes)
./run_security_tests.sh --continuous

# Custom monitoring interval
export SECURITY_MONITOR_INTERVAL=300  # 5 minutes
./run_security_tests.sh --continuous
```

### Integration with CI/CD

Add to your CI/CD pipeline:

```yaml
# .github/workflows/security-tests.yml
name: Security Tests
on: [push, pull_request]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: 3.9
      - name: Install dependencies
        run: pip install -r tests/security/requirements.txt
      - name: Run security tests
        run: python tests/security/standalone_security_runner.py
      - name: Upload security report
        uses: actions/upload-artifact@v3
        with:
          name: security-report
          path: tests/security/security_test_report_*.json
```

## 📈 Performance Considerations

### Test Execution Time

- **Full Suite**: ~2-5 minutes
- **RLS Tests**: ~30 seconds
- **JWT Tests**: ~20 seconds
- **Penetration Tests**: ~60 seconds
- **Agent Tests**: ~90 seconds

### Optimization Tips

1. **Parallel Execution**: Use `pytest-xdist` for parallel test execution
2. **Selective Testing**: Run specific test categories during development
3. **Caching**: Results are cached where possible
4. **Mocking**: Heavy dependencies are mocked for faster execution

## 🚨 Security Violations

### Common Violations Detected

1. **Privilege Escalation Attempts**
   ```json
   {
     "violation_type": "privilege_escalation_attempt",
     "details": {
       "payload": "{\"is_admin\": true, \"bypass_rls\": true}"
     }
   }
   ```

2. **DDoS Attack Attempts**
   ```json
   {
     "violation_type": "ddos_attack_attempt", 
     "details": {
       "client_ip": "10.0.0.1",
       "requests_attempted": 1000,
       "block_rate": "95.0%"
     }
   }
   ```

3. **SQL Injection Attempts**
   ```json
   {
     "violation_type": "sql_injection_attack",
     "details": {
       "payload": "'; DROP TABLE users; --",
       "detection_confidence": "HIGH"
     }
   }
   ```

### Response Actions

When violations are detected:

1. **Immediate**: Log the violation and block the request
2. **Short-term**: Add IP to temporary blocklist
3. **Long-term**: Implement permanent security measures

## 📋 Recommendations

### Based on Test Results

The test suite generates recommendations such as:

1. **Input Validation**
   - Implement comprehensive input sanitization
   - Add size limits to all inputs
   - Use parameterized queries

2. **Authentication & Authorization**
   - Enforce JWT authentication on all endpoints
   - Implement proper role-based access control
   - Add multi-factor authentication

3. **Rate Limiting**
   - Implement per-user rate limits
   - Add IP-based blocking for abuse
   - Monitor for unusual traffic patterns

4. **Monitoring & Logging**
   - Enable comprehensive audit logging
   - Set up real-time security alerts
   - Regular security monitoring reviews

### Implementation Priorities

1. **Critical**: Fix any failing security tests immediately
2. **High**: Address privilege escalation vulnerabilities
3. **Medium**: Implement recommended security enhancements
4. **Low**: Plan for long-term security improvements

## 🔧 Troubleshooting

### Common Issues

#### Tests Failing with Import Errors
```bash
# Install missing dependencies
pip install -r requirements.txt

# Or install specific packages
pip install pytest requests
```

#### Permission Denied on Script
```bash
# Make script executable (Linux/macOS)
chmod +x run_security_tests.sh

# Or run with bash directly
bash run_security_tests.sh
```

#### No Test Results Generated
- Check that Python 3.8+ is installed
- Verify dependencies are installed
- Ensure write permissions in the tests/security directory

#### High Test Failure Rate
- Review the detailed test report
- Check for environment-specific issues
- Verify test configuration matches your setup

### Debug Mode

Enable verbose logging for debugging:

```bash
# Set debug environment variable
export SECURITY_LOG_LEVEL=DEBUG

# Run with verbose output
python standalone_security_runner.py --verbose

# Or use pytest with verbose output
pytest -v -s --tb=long
```

## 🤝 Contributing

### Adding New Security Tests

1. **Choose the appropriate test class**:
   - `TestRLSIntegrity` for database security
   - `TestJWTValidation` for authentication
   - `TestPenetrationScenarios` for attack detection
   - `TestAgentSecurity` for agent-specific tests

2. **Follow the naming convention**:
   ```python
   def test_new_security_feature(self, security_suite):
       """Test description of what is being tested"""
       # Test implementation
       pass
   ```

3. **Use the security suite fixture**:
   ```python
   def test_example(self, security_suite):
       # Access test users
       user = security_suite.test_users["user_a"]
       
       # Log test results
       security_suite.log_test_result("test_name", "PASS", {...})
       
       # Log violations
       security_suite.log_security_violation("violation_type", {...})
   ```

### Test Coverage Goals

- **Minimum**: 80% test coverage for security-critical code
- **Target**: 95% test coverage for all security features
- **Focus Areas**: Authentication, authorization, input validation

## 📞 Support

### Getting Help

- **Documentation**: Review this README and inline code comments
- **Logs**: Check generated log files for detailed error information
- **Issues**: Report bugs or request features through your project management system

### Reporting Security Issues

If you discover a security vulnerability:

1. **Do NOT** create a public issue
2. **Do** follow your organization's responsible disclosure process
3. **Include** detailed steps to reproduce the issue
4. **Provide** any relevant log files or test results

## 📄 License

This security test suite is part of the STOCKON platform and follows the same licensing terms as the main project.

---

**🔐 Remember**: Security testing is an ongoing process. Run these tests regularly, review results carefully, and implement recommended security measures promptly.

**Last Updated**: November 3, 2025  
**Test Suite Version**: 1.0.0  
**Platform**: STOCKON Agents Security Testing Framework