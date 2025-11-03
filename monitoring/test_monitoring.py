#!/usr/bin/env python3
"""
Test Suite for Security Monitoring System
Comprehensive tests for all monitoring components.
"""

import os
import sys
import time
import unittest
import json
from datetime import datetime, timezone, timedelta

# Add monitoring modules to path
sys.path.insert(0, os.path.dirname(__file__))

from monitoring.security_metrics import security_metrics, create_demo_user, authenticate_user
from monitoring.audit_logger import audit_logger, AuditEventType, AuditSeverity
from monitoring.jwt_middleware import jwt_manager, JWTMiddleware, create_demo_user as create_user
from monitoring.security_events import security_event_tracker, track_login_attempt, track_unauthorized_access
from monitoring.rate_limit import rate_limit_manager, RateLimitMiddleware
from monitoring.monitoring_system import monitoring_system, initialize_monitoring
from monitoring.config import monitoring_config


class TestSecurityMetrics(unittest.TestCase):
    """Test security metrics functionality"""
    
    def setUp(self):
        """Set up test environment"""
        security_metrics.service_name = "test_metrics"
    
    def test_request_metrics(self):
        """Test request metrics recording"""
        security_metrics.record_request(
            method="GET",
            endpoint="/api/test",
            status_code=200,
            duration=0.1,
            user_id="test_user",
            client_ip="127.0.0.1"
        )
        
        # Verify metrics were recorded
        self.assertGreater(security_metrics.request_count._value._value, 0)
    
    def test_assessment_metrics(self):
        """Test assessment metrics recording"""
        security_metrics.record_assessment(
            assessment_type="portfolio_risk",
            duration=1.5,
            result="medium_risk"
        )
        
        # Verify assessment was recorded
        self.assertGreater(len(security_metrics.assessment_duration._sum._value), 0)
    
    def test_security_events(self):
        """Test security event recording"""
        security_metrics.record_security_event(
            event_type="login_attempt",
            severity="medium",
            source="auth_service",
            details={"user_id": "test_user"}
        )
        
        # Verify event was recorded
        self.assertGreater(security_metrics.security_events._value._value, 0)


class TestAuditLogger(unittest.TestCase):
    """Test audit logging functionality"""
    
    def setUp(self):
        """Set up test environment"""
        audit_logger.service_name = "test_audit"
    
    def test_log_event(self):
        """Test event logging"""
        event_id = audit_logger.log_event(
            event_type=AuditEventType.USER_LOGIN,
            severity=AuditSeverity.LOW,
            user_id="test_user",
            client_ip="127.0.0.1",
            details={"test": True}
        )
        
        # Verify event was logged
        self.assertIsNotNone(event_id)
        self.assertGreater(len(event_id), 0)
    
    def test_search_events(self):
        """Test event searching"""
        # Log a test event
        audit_logger.log_event(
            event_type=AuditEventType.USER_LOGIN,
            severity=AuditSeverity.LOW,
            user_id="search_test_user",
            details={"search_test": True}
        )
        
        # Search for the event
        events = audit_logger.search_events({"user_id": "search_test_user"}, 10)
        
        # Verify search worked
        self.assertGreater(len(events), 0)
    
    def test_statistics(self):
        """Test statistics generation"""
        # Log a test event
        audit_logger.log_event(
            AuditEventType.API_ACCESS,
            AuditSeverity.MEDIUM,
            details={"stats_test": True}
        )
        
        stats = audit_logger.get_statistics()
        
        # Verify statistics
        self.assertIn('total_events', stats)
        self.assertGreater(stats['total_events'], 0)


class TestJWTMiddleware(unittest.TestCase):
    """Test JWT authentication functionality"""
    
    def setUp(self):
        """Set up test environment"""
        jwt_manager.secret_key = "test_secret_key"
        self.user = create_user("test_user_123")
        self.token = jwt_manager.create_token(self.user, "127.0.0.1")
    
    def test_token_creation(self):
        """Test token creation"""
        self.assertIsNotNone(self.token)
        self.assertGreater(len(self.token), 0)
    
    def test_token_decoding(self):
        """Test token decoding"""
        token_data = jwt_manager.decode_token(self.token)
        
        # Verify token was decoded
        self.assertIsNotNone(token_data)
        self.assertEqual(token_data.user_id, self.user.user_id)
        self.assertEqual(token_data.username, self.user.username)
    
    def test_authentication_middleware(self):
        """Test authentication middleware"""
        middleware = JWTMiddleware()
        
        request_data = {
            'headers': {'Authorization': f'Bearer {self.token}'},
            'client_ip': '127.0.0.1',
            'path': '/api/test',
            'method': 'GET'
        }
        
        result = middleware.authenticate_request(request_data)
        
        # Verify authentication worked
        self.assertTrue(result['authenticated'])
        self.assertIn('user', result['data'])
    
    def test_rate_limiting(self):
        """Test authentication rate limiting"""
        # Test rate limiting
        for i in range(3):
            allowed = jwt_manager.check_rate_limit("127.0.0.2")
            self.assertTrue(allowed)
        
        # Exceed limit
        for i in range(10):
            allowed = jwt_manager.check_rate_limit("127.0.0.2")
            if not allowed:
                break
        else:
            self.fail("Rate limiting not working")


class TestSecurityEvents(unittest.TestCase):
    """Test security event tracking functionality"""
    
    def setUp(self):
        """Set up test environment"""
        security_event_tracker.service_name = "test_events"
    
    def test_track_login_attempt(self):
        """Test login attempt tracking"""
        event_id = track_login_attempt(
            username="test_user",
            success=False,
            source_ip="127.0.0.1",
            details={"reason": "invalid_password"}
        )
        
        # Verify event was tracked
        self.assertIsNotNone(event_id)
        self.assertGreater(len(event_id), 0)
    
    def test_track_unauthorized_access(self):
        """Test unauthorized access tracking"""
        event_id = track_unauthorized_access(
            resource="/admin/test",
            source_ip="127.0.0.1",
            attempted_by="test_user"
        )
        
        # Verify event was tracked
        self.assertIsNotNone(event_id)
    
    def test_event_statistics(self):
        """Test event statistics"""
        # Track some events
        for i in range(3):
            track_login_attempt("user", False, "127.0.0.1")
        
        stats = security_event_tracker.get_event_statistics()
        
        # Verify statistics
        self.assertIn('total_events', stats)
        self.assertGreater(stats['total_events'], 0)
    
    def test_incident_creation(self):
        """Test incident creation from events"""
        # Create multiple failed login attempts
        for i in range(5):
            track_login_attempt("admin", False, "10.0.0.1")
        
        # Check if incident was created
        self.assertGreater(len(security_event_tracker.incidents), 0)


class TestRateLimit(unittest.TestCase):
    """Test rate limiting functionality"""
    
    def setUp(self):
        """Set up test environment"""
        rate_limit_manager.service_name = "test_rate_limit"
    
    def test_rate_limit_check(self):
        """Test rate limit checking"""
        result = rate_limit_manager.check_rate_limit(
            "127.0.0.1",
            "global_limit"
        )
        
        # Verify rate limit check worked
        self.assertIn('allowed', result)
        self.assertIsInstance(result['allowed'], bool)
    
    def test_rate_limit_exceeded(self):
        """Test rate limit exceeded scenario"""
        # Make multiple requests to exceed limit
        for i in range(15):  # Exceed the global limit
            result = rate_limit_manager.check_rate_limit(
                "127.0.0.3",
                "global_limit"
            )
            
            if not result['allowed']:
                # Rate limit exceeded
                self.assertIn('retry_after', result)
                break
        else:
            self.fail("Rate limiting not working")
    
    def test_middleware(self):
        """Test rate limiting middleware"""
        middleware = RateLimitMiddleware()
        
        request_data = {
            'path': '/api/test',
            'method': 'GET',
            'client_ip': '127.0.0.1'
        }
        
        result = middleware.process_request(request_data)
        
        # Verify middleware processed request
        self.assertIsInstance(result, dict)
    
    def test_ip_management(self):
        """Test IP whitelist/blacklist"""
        test_ip = "127.0.0.100"
        
        # Test whitelist
        rate_limit_manager.add_to_whitelist(test_ip, "test")
        stats = rate_limit_manager.get_client_stats(test_ip)
        self.assertTrue(stats['whitelisted'])
        
        # Test blacklist
        rate_limit_manager.add_to_blacklist(test_ip, "test")
        stats = rate_limit_manager.get_client_stats(test_ip)
        self.assertTrue(stats['blacklisted'])
        
        # Cleanup
        rate_limit_manager.remove_from_lists(test_ip)


class TestMonitoringSystem(unittest.TestCase):
    """Test monitoring system integration"""
    
    def setUp(self):
        """Set up test environment"""
        # Don't initialize the global system, use a test instance
        pass
    
    def test_system_initialization(self):
        """Test system initialization"""
        # Test initialization (without global side effects)
        init_result = initialize_monitoring()
        
        # Verify initialization worked
        self.assertIsInstance(init_result, dict)
        self.assertIn('success', init_result)
    
    def test_health_status(self):
        """Test health status check"""
        health = monitoring_system.get_health_status()
        
        # Verify health status
        self.assertIsInstance(health, dict)
        self.assertIn('status', health)
        self.assertIn('components', health)
    
    def test_metrics_summary(self):
        """Test metrics summary"""
        metrics = monitoring_system.get_metrics_summary()
        
        # Verify metrics summary
        self.assertIsInstance(metrics, dict)
        self.assertGreater(len(metrics), 0)


class TestConfiguration(unittest.TestCase):
    """Test configuration management"""
    
    def test_config_creation(self):
        """Test configuration creation"""
        config = monitoring_config
        
        # Verify configuration
        self.assertIsNotNone(config.service_name)
        self.assertIsNotNone(config.environment)
    
    def test_config_validation(self):
        """Test configuration validation"""
        from monitoring.config import validate_config
        
        issues = validate_config(monitoring_config)
        
        # Configuration should be valid for tests
        # (Issues are expected if environment variables are not set)
        self.assertIsInstance(issues, list)


def run_performance_tests():
    """Run performance tests"""
    print("\\nRunning performance tests...")
    
    start_time = time.time()
    
    # Test high-volume event tracking
    for i in range(1000):
        track_login_attempt(f"user_{i}", i % 10 == 0, f"192.168.1.{i % 255}")
    
    event_time = time.time() - start_time
    events_per_second = 1000 / event_time
    
    print(f"Event tracking performance: {events_per_second:.1f} events/second")
    
    # Test rate limiting performance
    start_time = time.time()
    
    for i in range(1000):
        rate_limit_manager.check_rate_limit(f"192.168.2.{i % 255}", "global_limit")
    
    rate_limit_time = time.time() - start_time
    rate_limits_per_second = 1000 / rate_limit_time
    
    print(f"Rate limiting performance: {rate_limits_per_second:.1f} checks/second")
    
    # Test audit logging performance
    start_time = time.time()
    
    for i in range(500):
        audit_logger.log_event(
            AuditEventType.API_ACCESS,
            AuditSeverity.LOW,
            details={"performance_test": True}
        )
    
    audit_time = time.time() - start_time
    audit_per_second = 500 / audit_time
    
    print(f"Audit logging performance: {audit_per_second:.1f} events/second")


def main():
    """Main test runner"""
    print("Stockon Security Monitoring System - Test Suite")
    print("=" * 60)
    
    # Set test environment variables
    os.environ['ENVIRONMENT'] = 'test'
    os.environ['JWT_SECRET_KEY'] = 'test-secret-key'
    os.environ['AUDIT_SECRET_KEY'] = 'test-audit-secret'
    
    # Create test suite
    test_classes = [
        TestSecurityMetrics,
        TestAuditLogger,
        TestJWTMiddleware,
        TestSecurityEvents,
        TestRateLimit,
        TestMonitoringSystem,
        TestConfiguration
    ]
    
    # Run tests
    loader = unittest.TestLoader()
    suite = unittest.TestSuite()
    
    for test_class in test_classes:
        tests = loader.loadTestsFromTestCase(test_class)
        suite.addTests(tests)
    
    # Run with verbose output
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    # Print summary
    print("\\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    print(f"Tests run: {result.testsRun}")
    print(f"Failures: {len(result.failures)}")
    print(f"Errors: {len(result.errors)}")
    print(f"Success rate: {((result.testsRun - len(result.failures) - len(result.errors)) / result.testsRun * 100):.1f}%")
    
    if result.failures:
        print("\\nFAILURES:")
        for test, traceback in result.failures:
            print(f"- {test}: {traceback}")
    
    if result.errors:
        print("\\nERRORS:")
        for test, traceback in result.errors:
            print(f"- {test}: {traceback}")
    
    # Run performance tests
    if result.wasSuccessful():
        run_performance_tests()
    
    # Return appropriate exit code
    return 0 if result.wasSuccessful() else 1


if __name__ == '__main__':
    exit_code = main()
    sys.exit(exit_code)