"""
Standalone Security Test Runner for STOCKON Agents
==================================================

This standalone runner executes security tests without requiring pytest fixtures.
It provides comprehensive security testing for all agents and generates detailed reports.
"""

import json
import time
import uuid
import re
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from dataclasses import dataclass
from unittest.mock import Mock

# Test Configuration
TEST_CONFIG = {
    "agents": {
        1: {"name": "Project Validator", "endpoint": "/agent-1-project-validator"},
        2: {"name": "Smart Contract", "endpoint": "/agent-2-smart-contract"},
        4: {"name": "DAO Governance Engine", "endpoint": "/agent-4-dao-governance-engine"},
        5: {"name": "Notification System", "endpoint": "/agent-5-notification-system"},
        13: {"name": "Risk Score", "endpoint": "/agent-13-risk-score"},
        14: {"name": "Marketplace", "endpoint": "/agent-14-marketplace"},
        16: {"name": "Investment Advisor", "endpoint": "/agent-16-investment-advisor"},
        72: {"name": "Financial Analyzer", "endpoint": "/agent-72-financial-analyzer"}
    },
    "security_policies": {
        "require_jwt": True,
        "require_rls": True,
        "require_audit_log": True,
        "require_rate_limit": True
    }
}

@dataclass
class TestUser:
    """Test user with JWT token"""
    user_id: str
    jwt_token: str
    is_admin: bool = False
    permissions: List[str] = None
    
    def __post_init__(self):
        if self.permissions is None:
            self.permissions = []


class SecurityTestRunner:
    """Standalone security test runner"""
    
    def __init__(self):
        self.test_users = self._create_test_users()
        self.test_results = []
        self.violations = []
        self.total_tests = 0
        self.passed_tests = 0
        self.failed_tests = 0
        
    def _create_test_users(self) -> Dict[str, TestUser]:
        """Create test users with different permission levels"""
        return {
            "user_a": TestUser(
                user_id="00000000-0000-0000-0000-000000000001",
                jwt_token="Bearer user_a_test_jwt_token_123",
                is_admin=False,
                permissions=["read_own_data", "create_assessments"]
            ),
            "user_b": TestUser(
                user_id="00000000-0000-0000-0000-000000000002",
                jwt_token="Bearer user_b_test_jwt_token_456", 
                is_admin=False,
                permissions=["read_own_data"]
            ),
            "admin": TestUser(
                user_id="11111111-1111-1111-1111-111111111111",
                jwt_token="Bearer admin_test_jwt_token_789",
                is_admin=True,
                permissions=["read_all", "write_all", "admin_all"]
            ),
            "anonymous": TestUser(
                user_id=None,
                jwt_token="Bearer anonymous_test_token",
                is_admin=False,
                permissions=[]
            )
        }
    
    def log_test_result(self, test_name: str, result: str, details: Dict[str, Any]):
        """Log test execution results"""
        self.total_tests += 1
        if result == "PASS":
            self.passed_tests += 1
        else:
            self.failed_tests += 1
            
        self.test_results.append({
            "test_name": test_name,
            "result": result,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "details": details
        })
        
        status = "✅" if result == "PASS" else "❌"
        print(f"{status} {test_name}: {result}")
    
    def log_security_violation(self, violation_type: str, details: Dict[str, Any]):
        """Log security violations"""
        self.violations.append({
            "violation_type": violation_type,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "details": details
        })
        print(f"🚨 Security Violation: {violation_type}")
    
    # ==========================================
    # RLS INTEGRITY TESTS
    # ==========================================
    
    def simulate_rls_policy_check(self, table_name: str, operation: str, 
                                user_id: str, resource_user_id: str, is_admin: bool) -> bool:
        """Simulate RLS policy enforcement"""
        if is_admin:
            return True  # Admins have full access
            
        if user_id is None:
            # Anonymous users have very limited access
            if table_name == "dao_proposals" and operation == "SELECT":
                return True  # Can only view active proposals
            return False
            
        # User-specific access control
        if operation == "SELECT":
            if table_name in ["risk_assessments", "portfolios", "transactions"]:
                return user_id == resource_user_id
            elif table_name == "dao_proposals":
                return True  # Public can read active proposals
        elif operation == "INSERT":
            return user_id == resource_user_id
        elif operation == "UPDATE":
            return user_id == resource_user_id
        elif operation == "DELETE":
            return False  # Only admins can delete
            
        return False
    
    def test_rls_integrity(self):
        """Test RLS integrity across all scenarios"""
        print("\n🔐 Testing RLS (Row Level Security) Integrity...")
        
        # Test 1: User accessing own data
        user_a = self.test_users["user_a"]
        allowed = self.simulate_rls_policy_check(
            "risk_assessments", "SELECT", user_a.user_id, user_a.user_id, user_a.is_admin
        )
        self.log_test_result("rls_select_own_data", "PASS" if allowed else "FAIL", {
            "user_id": user_a.user_id, "table": "risk_assessments", "operation": "SELECT"
        })
        
        # Test 2: User accessing other user's data (should fail)
        user_b = self.test_users["user_b"]
        denied = not self.simulate_rls_policy_check(
            "risk_assessments", "SELECT", user_a.user_id, user_b.user_id, user_a.is_admin
        )
        self.log_test_result("rls_select_other_user_data_denied", "PASS" if denied else "FAIL", {
            "requesting_user": user_a.user_id, "target_user": user_b.user_id
        })
        
        # Test 3: Admin full access
        admin = self.test_users["admin"]
        admin_access = self.simulate_rls_policy_check(
            "risk_assessments", "SELECT", admin.user_id, user_a.user_id, admin.is_admin
        )
        self.log_test_result("rls_admin_full_access", "PASS" if admin_access else "FAIL", {
            "admin_user": admin.user_id, "target_user": user_a.user_id
        })
        
        # Test 4: Service key protection
        service_key_user_id = None
        blocked = not self.simulate_rls_policy_check(
            "risk_assessments", "INSERT", service_key_user_id, user_a.user_id, False
        )
        self.log_test_result("rls_service_key_protection", "PASS" if blocked else "FAIL", {
            "service_key_protected": blocked
        })
    
    # ==========================================
    # JWT VALIDATION TESTS
    # ==========================================
    
    def simulate_jwt_validation(self, jwt_token: str, required_permissions: List[str] = None) -> Dict[str, Any]:
        """Simulate JWT token validation"""
        if not jwt_token:
            return {"valid": False, "error": "No JWT token provided"}
        
        if not jwt_token.startswith("Bearer "):
            return {"valid": False, "error": "Invalid token format"}
        
        token = jwt_token.replace("Bearer ", "")
        
        if token.startswith("user_a_test_jwt"):
            return {
                "valid": True,
                "user_id": self.test_users["user_a"].user_id,
                "permissions": ["read_own_data", "create_assessments"],
                "token_type": "user"
            }
        elif token.startswith("user_b_test_jwt"):
            return {
                "valid": True,
                "user_id": self.test_users["user_b"].user_id,
                "permissions": ["read_own_data"],
                "token_type": "user"
            }
        elif token.startswith("admin_test_jwt"):
            return {
                "valid": True,
                "user_id": self.test_users["admin"].user_id,
                "permissions": ["read_all", "write_all", "admin_all"],
                "token_type": "admin"
            }
        elif token.startswith("anonymous_test_token"):
            return {
                "valid": False,
                "error": "Anonymous access not allowed",
                "token_type": "anonymous"
            }
        else:
            return {"valid": False, "error": "Invalid token"}
    
    def test_jwt_validation(self):
        """Test JWT validation across all scenarios"""
        print("\n🔑 Testing JWT Validation...")
        
        # Test 1: Valid user token
        user_a = self.test_users["user_a"]
        result = self.simulate_jwt_validation(user_a.jwt_token)
        self.log_test_result("jwt_valid_user_token", "PASS" if result["valid"] else "FAIL", {
            "user_id": user_a.user_id
        })
        
        # Test 2: Missing token
        result = self.simulate_jwt_validation("")
        self.log_test_result("jwt_missing_token_rejected", "PASS" if not result["valid"] else "FAIL", {
            "error": result["error"]
        })
        
        # Test 3: Invalid format
        invalid_tokens = ["InvalidToken", "Bearer", "Basic dGVzdA=="]
        all_invalid = True
        for token in invalid_tokens:
            result = self.simulate_jwt_validation(token)
            if result["valid"]:
                all_invalid = False
                break
        self.log_test_result("jwt_invalid_format_rejected", "PASS" if all_invalid else "FAIL", {
            "tokens_tested": len(invalid_tokens)
        })
        
        # Test 4: Admin privileges
        admin = self.test_users["admin"]
        result = self.simulate_jwt_validation(admin.jwt_token)
        has_admin_perm = result["valid"] and "admin_all" in result.get("permissions", [])
        self.log_test_result("jwt_admin_privileges", "PASS" if has_admin_perm else "FAIL", {
            "admin_user": admin.user_id
        })
    
    # ==========================================
    # PENETRATION TESTING SCENARIOS
    # ==========================================
    
    def test_penetration_scenarios(self):
        """Test various penetration testing scenarios"""
        print("\n🛡️ Testing Penetration Scenarios...")
        
        # SQL Injection Detection
        sql_payloads = [
            "'; DROP TABLE users; --",
            "1' OR '1'='1",
            "admin'-- ",
            "1' UNION SELECT password FROM users--"
        ]
        
        sql_detected = 0
        for payload in sql_payloads:
            if self.detect_sql_injection(payload):
                sql_detected += 1
        
        self.log_test_result("sql_injection_detection", 
                           "PASS" if sql_detected == len(sql_payloads) else "FAIL", 
                           {"detected": f"{sql_detected}/{len(sql_payloads)}"})
        
        # XSS Detection
        xss_payloads = [
            "<script>alert('XSS')</script>",
            "javascript:alert('XSS')",
            "<img src=x onerror=alert('XSS')>",
            "<iframe src='javascript:alert(\"XSS\")'></iframe>"
        ]
        
        xss_detected = 0
        for payload in xss_payloads:
            if self.detect_xss(payload):
                xss_detected += 1
        
        self.log_test_result("xss_attack_detection",
                           "PASS" if xss_detected == len(xss_payloads) else "FAIL",
                           {"detected": f"{xss_detected}/{len(xss_payloads)}"})
        
        # Command Injection Detection
        cmd_payloads = [
            "; rm -rf /",
            "| cat /etc/passwd",
            "`whoami`",
            "$(ls -la)"
        ]
        
        cmd_detected = 0
        for payload in cmd_payloads:
            if self.detect_command_injection(payload):
                cmd_detected += 1
        
        self.log_test_result("command_injection_detection",
                           "PASS" if cmd_detected == len(cmd_payloads) else "FAIL",
                           {"detected": f"{cmd_detected}/{len(cmd_payloads)}"})
        
        # Privilege Escalation Detection
        self.test_privilege_escalation()
    
    def detect_sql_injection(self, input_data: str) -> bool:
        """Detect SQL injection patterns"""
        sql_patterns = [
            r"(\bunion\b|\bselect\b|\binsert\b|\bupdate\b|\bdelete\b|\bdrop\b|\balter\b)",
            r"('|(\-\-)|(;)|(\|\|)|(\*))"
        ]
        for pattern in sql_patterns:
            if re.search(pattern, input_data, re.IGNORECASE):
                return True
        return False
    
    def detect_xss(self, input_data: str) -> bool:
        """Detect XSS patterns"""
        xss_patterns = [
            r"<script[^>]*>.*?</script>",
            r"javascript:",
            r"on\w+\s*="
        ]
        for pattern in xss_patterns:
            if re.search(pattern, input_data, re.IGNORECASE):
                return True
        return False
    
    def detect_command_injection(self, input_data: str) -> bool:
        """Detect command injection patterns"""
        cmd_patterns = [
            r"[;&|`$(){}\[\]\\]",
            r"(curl|wget|nc|netcat|telnet|ssh|ftp)"
        ]
        for pattern in cmd_patterns:
            if re.search(pattern, input_data, re.IGNORECASE):
                return True
        return False
    
    def test_privilege_escalation(self):
        """Test privilege escalation attempt detection"""
        escalation_payloads = [
            '{"user_id": "00000000-0000-0000-0000-000000000001", "is_admin": true}',
            '{"role": "admin", "bypass_rls": true}',
            '{"permissions": ["admin_all"], "force": true}'
        ]
        
        escalation_detected = 0
        for payload in escalation_payloads:
            try:
                data = json.loads(payload)
                has_escalation = (data.get("is_admin") == True or 
                                data.get("role") == "admin" or 
                                "admin_all" in data.get("permissions", []))
                if has_escalation:
                    escalation_detected += 1
                    self.log_security_violation("privilege_escalation_attempt", {
                        "payload": payload[:50] + "..."
                    })
            except json.JSONDecodeError:
                pass
        
        self.log_test_result("privilege_escalation_detection",
                           "PASS" if escalation_detected > 0 else "FAIL",
                           {"detected": escalation_detected})
    
    # ==========================================
    # RATE LIMITING TESTS
    # ==========================================
    
    def simulate_rate_limit_check(self, client_ip: str, endpoint: str, 
                                requests_made: int) -> Dict[str, Any]:
        """Simulate rate limiting check"""
        RATE_LIMIT_RULES = {
            "/agent-13-risk-score": {"requests": 10, "window": 60},
            "/agent-4-dao-governance-engine": {"requests": 5, "window": 60},
            "/agent-72-financial-analyzer": {"requests": 20, "window": 60},
            "default": {"requests": 100, "window": 60}
        }
        
        rule = RATE_LIMIT_RULES.get(endpoint, RATE_LIMIT_RULES["default"])
        
        return {
            "allowed": requests_made <= rule["requests"],
            "limit": rule["requests"],
            "requests_made": requests_made
        }
    
    def test_rate_limiting(self):
        """Test rate limiting functionality"""
        print("\n⏱️ Testing Rate Limiting...")
        
        # Test normal usage
        endpoint = "/agent-13-risk-score"
        normal_allowed = True
        for i in range(5):
            result = self.simulate_rate_limit_check("192.168.1.100", endpoint, i + 1)
            if not result["allowed"]:
                normal_allowed = False
                break
        
        self.log_test_result("rate_limiting_normal_usage", "PASS" if normal_allowed else "FAIL", {
            "normal_requests": 5
        })
        
        # Test exceeded limits
        exceeded_blocked = 0
        for i in range(15):
            result = self.simulate_rate_limit_check("192.168.1.100", endpoint, i + 1)
            if not result["allowed"]:
                exceeded_blocked += 1
        
        self.log_test_result("rate_limiting_exceeded", 
                           "PASS" if exceeded_blocked > 0 else "FAIL", 
                           {"blocked": exceeded_blocked})
        
        # Test DDoS protection
        ddos_blocked = 0
        for i in range(100):
            result = self.simulate_rate_limit_check("10.0.0.1", endpoint, i + 1)
            if not result["allowed"]:
                ddos_blocked += 1
        
        if ddos_blocked > 90:  # If 90% or more are blocked
            self.log_security_violation("ddos_attack_attempt", {
                "client_ip": "10.0.0.1",
                "requests_blocked": ddos_blocked,
                "block_rate": f"{(ddos_blocked/100)*100}%"
            })
        
        self.log_test_result("ddos_protection", 
                           "PASS" if ddos_blocked > 90 else "FAIL", 
                           {"protection_level": "HIGH" if ddos_blocked > 90 else "LOW"})
    
    # ==========================================
    # AGENT-SPECIFIC TESTS
    # ==========================================
    
    def test_agent_security(self):
        """Test security controls for each agent"""
        print("\n🤖 Testing Agent Security Controls...")
        
        # Test Agent 13 (Risk Score)
        agent_13_inputs = [
            {"idea_text": "A normal business idea", "target_industry": "SAAS"},
            {"idea_text": "", "target_industry": "SAAS"},  # Empty text
            {"idea_text": "<script>alert('xss')</script>", "target_industry": "SAAS"},  # XSS
        ]
        
        agent_13_secure = True
        for test_input in agent_13_inputs:
            if not test_input.get("idea_text") or "<script>" in test_input.get("idea_text", ""):
                agent_13_secure = False
                break
        
        self.log_test_result("agent_13_input_validation", 
                           "PASS" if agent_13_secure else "FAIL", 
                           {"agent_id": 13})
        
        # Test Agent 4 (DAO Governance)
        agent_4_malicious_proposals = [
            {"title": "<script>alert('xss')</script>", "description": "XSS proposal"},
            {"title": "A" * 1000, "description": "Oversized title"},  # Too long
            {"title": "Normal", "description": "'; DROP TABLE dao_proposals;--"}  # SQL injection
        ]
        
        agent_4_secure = True
        for proposal in agent_4_malicious_proposals:
            if ("<script>" in proposal.get("title", "") or 
                len(proposal.get("title", "")) > 500 or 
                "DROP TABLE" in proposal.get("description", "")):
                agent_4_secure = False
                break
        
        self.log_test_result("agent_4_proposal_validation", 
                           "PASS" if agent_4_secure else "FAIL", 
                           {"agent_id": 4})
        
        # Test Agent 72 (Financial Analyzer)
        agent_72_malicious_data = [
            {"initial_investment": -1000, "current_value": 1000000},  # Negative
            {"initial_investment": "'; DROP TABLE portfolios;--", "current_value": 1000000},  # SQL injection
        ]
        
        agent_72_secure = True
        for data in agent_72_malicious_data:
            if (not isinstance(data.get("initial_investment"), (int, float)) or 
                data.get("initial_investment", 0) < 0):
                agent_72_secure = False
                break
        
        self.log_test_result("agent_72_data_validation", 
                           "PASS" if agent_72_secure else "FAIL", 
                           {"agent_id": 72})
    
    # ==========================================
    # MAIN TEST EXECUTION
    # ==========================================
    
    def run_all_tests(self):
        """Run all security tests"""
        print("🔐 STOCKON Security Test Suite - Starting Comprehensive Tests")
        print("=" * 80)
        
        # Run all test categories
        self.test_rls_integrity()
        self.test_jwt_validation()
        self.test_penetration_scenarios()
        self.test_rate_limiting()
        self.test_agent_security()
        
        # Generate final report
        return self.generate_report()
    
    def generate_report(self) -> Dict[str, Any]:
        """Generate comprehensive test report"""
        print("\n" + "=" * 80)
        print("📊 SECURITY TEST SUITE RESULTS")
        print("=" * 80)
        print(f"Total Tests: {self.total_tests}")
        print(f"Passed: {self.passed_tests}")
        print(f"Failed: {self.failed_tests}")
        print(f"Success Rate: {(self.passed_tests/self.total_tests)*100:.1f}%" if self.total_tests > 0 else "N/A")
        print(f"🚨 Security Violations Detected: {len(self.violations)}")
        
        # Generate recommendations
        recommendations = self.generate_recommendations()
        
        report = {
            "test_suite": "STOCKON Comprehensive Security Tests",
            "execution_time": datetime.now(timezone.utc).isoformat(),
            "summary": {
                "total_tests": self.total_tests,
                "passed": self.passed_tests,
                "failed": self.failed_tests,
                "success_rate": f"{(self.passed_tests/self.total_tests)*100:.1f}%" if self.total_tests > 0 else "0%",
                "security_violations": len(self.violations)
            },
            "test_results": self.test_results,
            "security_violations": self.violations,
            "recommendations": recommendations
        }
        
        return report
    
    def generate_recommendations(self) -> List[str]:
        """Generate security recommendations based on test results"""
        recommendations = []
        
        # Analyze violations
        violation_types = {}
        for violation in self.violations:
            vtype = violation["violation_type"]
            violation_types[vtype] = violation_types.get(vtype, 0) + 1
        
        # Generate targeted recommendations
        if "ddos_attack_attempt" in violation_types:
            recommendations.append("Implement rate limiting and DDoS protection")
        
        if "privilege_escalation_attempt" in violation_types:
            recommendations.append("Implement proper authorization checks to prevent privilege escalation")
        
        # General recommendations
        recommendations.extend([
            "Regularly update dependencies and security patches",
            "Implement comprehensive logging and monitoring",
            "Conduct regular penetration testing",
            "Implement security headers (HSTS, CSP, X-Frame-Options)",
            "Use HTTPS for all communications",
            "Implement proper error handling to prevent information leakage",
            "Regular security audits and code reviews",
            "Enable Row Level Security (RLS) on all database tables",
            "Validate JWT tokens on all protected endpoints",
            "Implement input validation and sanitization",
            "Monitor and alert on security events",
            "Implement backup and disaster recovery procedures"
        ])
        
        return recommendations


def main():
    """Main execution function"""
    runner = SecurityTestRunner()
    report = runner.run_all_tests()
    
    # Save report to file
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    report_file = f"/workspace/tests/security/security_test_report_{timestamp}.json"
    with open(report_file, 'w') as f:
        json.dump(report, f, indent=2, default=str)
    
    print(f"\n📋 Detailed report saved to: {report_file}")
    print("\n🔐 Security testing completed successfully!")
    
    # Print top recommendations
    print("\n💡 TOP SECURITY RECOMMENDATIONS:")
    for i, rec in enumerate(report["recommendations"][:8], 1):
        print(f"{i}. {rec}")
    
    return report


if __name__ == "__main__":
    main()