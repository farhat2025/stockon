"""
Monitoring System Integration and Initialization
Provides a unified interface for all monitoring components.
"""

import logging
import os
import threading
import time
from typing import Dict, Any, Optional, List, Callable
from datetime import datetime, timezone
import json
import asyncio

from .security_metrics import security_metrics, SecurityMetrics
from .audit_logger import audit_logger, AuditLogger, AuditEventType, AuditSeverity
from .jwt_middleware import jwt_manager, JWTMiddleware, create_demo_user, generate_test_token
from .security_events import security_event_tracker, SecurityEventTracker
from .rate_limit import rate_limit_manager, RateLimitMiddleware, SecurityHeaders
from .config import monitoring_config, alerting_config, compliance_config, validate_config


class MonitoringSystem:
    """Unified monitoring system integration"""
    
    def __init__(self, config: Optional[Any] = None):
        self.config = config or monitoring_config
        self.logger = logging.getLogger('monitoring_system')
        self._initialized = False
        self._shutdown_event = threading.Event()
        
        # System status
        self.status = {
            'initialized': False,
            'components': {
                'security_metrics': False,
                'audit_logger': False,
                'jwt_manager': False,
                'security_events': False,
                'rate_limiter': False
            },
            'uptime_start': None,
            'last_health_check': None,
            'error_count': 0,
            'warning_count': 0
        }
        
        # Background tasks
        self._background_threads = []
        self._cleanup_interval = 300  # 5 minutes
        self._health_check_interval = 60  # 1 minute
        
        # Event callbacks
        self.event_callbacks: List[Callable] = []
        
        # Performance monitoring
        self.performance_metrics = {
            'requests_processed': 0,
            'average_response_time': 0.0,
            'memory_usage': 0.0,
            'cpu_usage': 0.0
        }
    
    def initialize(self) -> Dict[str, Any]:
        """Initialize all monitoring components"""
        try:
            self.logger.info("Initializing monitoring system...")
            
            # Validate configuration
            config_issues = validate_config(self.config)
            if config_issues:
                self.logger.warning(f"Configuration issues found: {config_issues}")
                for issue in config_issues:
                    self.logger.warning(f"  - {issue}")
            
            # Initialize components
            init_results = {}
            
            # Security metrics
            try:
                if self.config.metrics_enabled:
                    security_metrics.service_name = self.config.service_name
                    self.status['components']['security_metrics'] = True
                    init_results['security_metrics'] = 'enabled'
                else:
                    init_results['security_metrics'] = 'disabled'
            except Exception as e:
                self.logger.error(f"Failed to initialize security metrics: {e}")
                self.status['error_count'] += 1
            
            # Audit logger
            try:
                if self.config.audit_enabled:
                    audit_logger.service_name = self.config.service_name
                    audit_logger.sentry_dsn = self.config.sentry_dsn
                    audit_logger.secret_key = self.config.audit_secret_key
                    self.status['components']['audit_logger'] = True
                    init_results['audit_logger'] = 'enabled'
                else:
                    init_results['audit_logger'] = 'disabled'
            except Exception as e:
                self.logger.error(f"Failed to initialize audit logger: {e}")
                self.status['error_count'] += 1
            
            # JWT manager
            try:
                jwt_manager.secret_key = self.config.jwt_secret_key
                jwt_manager.algorithm = self.config.jwt_algorithm
                jwt_manager.token_expiry = self.config.jwt_token_expiry
                self.status['components']['jwt_manager'] = True
                init_results['jwt_manager'] = 'initialized'
            except Exception as e:
                self.logger.error(f"Failed to initialize JWT manager: {e}")
                self.status['error_count'] += 1
            
            # Security events tracker
            try:
                if self.config.events_enabled:
                    security_event_tracker.service_name = self.config.service_name
                    self.status['components']['security_events'] = True
                    init_results['security_events'] = 'enabled'
                else:
                    init_results['security_events'] = 'disabled'
            except Exception as e:
                self.logger.error(f"Failed to initialize security events tracker: {e}")
                self.status['error_count'] += 1
            
            # Rate limiter
            try:
                if self.config.rate_limit_enabled:
                    rate_limit_manager.service_name = self.config.service_name
                    self.status['components']['rate_limiter'] = True
                    init_results['rate_limiter'] = 'enabled'
                else:
                    init_results['rate_limiter'] = 'disabled'
            except Exception as e:
                self.logger.error(f"Failed to initialize rate limiter: {e}")
                self.status['error_count'] += 1
            
            # Start background tasks
            if self._start_background_tasks():
                init_results['background_tasks'] = 'started'
            else:
                init_results['background_tasks'] = 'failed'
                self.status['error_count'] += 1
            
            # Update status
            self.status['initialized'] = True
            self.status['uptime_start'] = datetime.now(timezone.utc).isoformat()
            self._initialized = True
            
            # Log system initialization
            self._log_system_startup(init_results)
            
            self.logger.info("Monitoring system initialized successfully")
            
            return {
                'success': True,
                'status': self.status.copy(),
                'components': init_results,
                'timestamp': datetime.now(timezone.utc).isoformat()
            }
            
        except Exception as e:
            self.logger.error(f"Failed to initialize monitoring system: {e}")
            self.status['error_count'] += 1
            return {
                'success': False,
                'error': str(e),
                'status': self.status,
                'timestamp': datetime.now(timezone.utc).isoformat()
            }
    
    def _start_background_tasks(self) -> bool:
        """Start background monitoring tasks"""
        try:
            # Cleanup task
            cleanup_thread = threading.Thread(target=self._cleanup_task, daemon=True)
            cleanup_thread.start()
            self._background_threads.append(cleanup_thread)
            
            # Health check task
            health_thread = threading.Thread(target=self._health_check_task, daemon=True)
            health_thread.start()
            self._background_threads.append(health_thread)
            
            # Performance monitoring task
            perf_thread = threading.Thread(target=self._performance_monitor_task, daemon=True)
            perf_thread.start()
            self._background_threads.append(perf_thread)
            
            return True
            
        except Exception as e:
            self.logger.error(f"Failed to start background tasks: {e}")
            return False
    
    def _cleanup_task(self):
        """Background task for periodic cleanup"""
        while not self._shutdown_event.wait(self._cleanup_interval):
            try:
                # Cleanup JWT manager
                jwt_manager.cleanup_expired_tokens()
                
                # Log cleanup activity
                self.logger.debug("Performed periodic cleanup")
                
            except Exception as e:
                self.logger.error(f"Cleanup task error: {e}")
                self.status['error_count'] += 1
    
    def _health_check_task(self):
        """Background task for health monitoring"""
        while not self._shutdown_event.wait(self._health_check_interval):
            try:
                health_status = self.get_health_status()
                self.status['last_health_check'] = datetime.now(timezone.utc).isoformat()
                
                # Log health status if there are issues
                if health_status['status'] != 'healthy':
                    self.logger.warning(f"Health check issues: {health_status}")
                
            except Exception as e:
                self.logger.error(f"Health check task error: {e}")
                self.status['error_count'] += 1
    
    def _performance_monitor_task(self):
        """Background task for performance monitoring"""
        while not self._shutdown_event.wait(30):  # Every 30 seconds
            try:
                # Update performance metrics (simplified)
                self.performance_metrics['requests_processed'] += 1
                
                # In a real implementation, you would collect actual metrics
                # like memory usage, CPU usage, etc.
                
                # Check for performance alerts
                if (self.performance_metrics['requests_processed'] % 100 == 0):
                    self._check_performance_alerts()
                
            except Exception as e:
                self.logger.error(f"Performance monitor task error: {e}")
                self.status['error_count'] += 1
    
    def _check_performance_alerts(self):
        """Check for performance-related alerts"""
        # Simplified performance check
        if self.status['error_count'] > 10:
            self.logger.critical("High error count detected in monitoring system")
        
        if self.status['warning_count'] > 50:
            self.logger.warning("High warning count detected in monitoring system")
    
    def _log_system_startup(self, init_results: Dict[str, Any]):
        """Log system startup information"""
        startup_event = {
            'monitoring_system_startup': True,
            'components_initialized': init_results,
            'configuration_valid': len(validate_config(self.config)) == 0,
            'uptime_start': self.status['uptime_start'],
            'environment': self.config.environment,
            'service_name': self.config.service_name
        }
        
        self.logger.info(f"Monitoring system startup: {json.dumps(startup_event)}")
    
    def shutdown(self):
        """Gracefully shutdown monitoring system"""
        try:
            self.logger.info("Shutting down monitoring system...")
            
            # Signal shutdown to background threads
            self._shutdown_event.set()
            
            # Wait for threads to finish (with timeout)
            for thread in self._background_threads:
                if thread.is_alive():
                    thread.join(timeout=5)
            
            # Final cleanup
            jwt_manager.cleanup_expired_tokens()
            
            self.logger.info("Monitoring system shutdown complete")
            
        except Exception as e:
            self.logger.error(f"Error during shutdown: {e}")
    
    def get_health_status(self) -> Dict[str, Any]:
        """Get comprehensive health status"""
        try:
            # Check component health
            component_health = {}
            for component, initialized in self.status['components'].items():
                if initialized:
                    try:
                        if component == 'security_metrics':
                            # Test metrics functionality
                            security_metrics.record_request('GET', '/health', 200, 0.001)
                            component_health[component] = 'healthy'
                        elif component == 'audit_logger':
                            # Test audit functionality
                            test_event_id = audit_logger.log_event(
                                AuditEventType.API_ACCESS,
                                AuditSeverity.LOW,
                                details={'health_check': True}
                            )
                            component_health[component] = 'healthy'
                        elif component == 'jwt_manager':
                            # Test JWT functionality
                            test_token = jwt_manager._create_simple_token(
                                type('TestToken', (), {
                                    'user_id': 'test',
                                    'username': 'test',
                                    'roles': [],
                                    'permissions': [],
                                    'token_id': 'test',
                                    'issued_at': datetime.now(timezone.utc).isoformat(),
                                    'expires_at': (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat(),
                                    'session_id': 'test',
                                    'ip_address': '127.0.0.1',
                                    'user_agent': 'health-check'
                                })()
                            )
                            decoded = jwt_manager.decode_token(test_token)
                            component_health[component] = 'healthy' if decoded else 'degraded'
                        elif component == 'security_events':
                            # Test event tracking
                            event_id = security_event_tracker.track_event(
                                'health_check',
                                type('Category', (), {'value': 'health'})(),
                                type('Level', (), {'value': 'info'})(),
                                '127.0.0.1'
                            )
                            component_health[component] = 'healthy'
                        elif component == 'rate_limiter':
                            # Test rate limiting
                            result = rate_limit_manager.check_rate_limit('health-check', 'global_limit')
                            component_health[component] = 'healthy' if result['allowed'] else 'degraded'
                    except Exception as e:
                        component_health[component] = f'unhealthy: {str(e)}'
                else:
                    component_health[component] = 'disabled'
            
            # Overall health status
            unhealthy_components = [
                name for name, status in component_health.items() 
                if status not in ['healthy', 'disabled']
            ]
            
            if not unhealthy_components:
                overall_status = 'healthy'
            elif len(unhealthy_components) <= 2:
                overall_status = 'degraded'
            else:
                overall_status = 'unhealthy'
            
            return {
                'status': overall_status,
                'timestamp': datetime.now(timezone.utc).isoformat(),
                'uptime_start': self.status['uptime_start'],
                'components': component_health,
                'error_count': self.status['error_count'],
                'warning_count': self.status['warning_count'],
                'performance_metrics': self.performance_metrics.copy()
            }
            
        except Exception as e:
            self.logger.error(f"Health check failed: {e}")
            return {
                'status': 'error',
                'error': str(e),
                'timestamp': datetime.now(timezone.utc).isoformat()
            }
    
    def get_metrics_summary(self) -> Dict[str, Any]:
        """Get summary of all metrics"""
        try:
            return {
                'security_metrics': {
                    'service_name': security_metrics.service_name,
                    'total_requests': security_metrics.request_count._value._value,
                    'active_connections': security_metrics.active_connections._value._value
                },
                'audit_logger': audit_logger.get_statistics(),
                'security_events': security_event_tracker.get_event_statistics(),
                'rate_limiter': rate_limit_manager.get_statistics(),
                'jwt_manager': {
                    'active_sessions': len(jwt_manager.active_sessions),
                    'blacklisted_tokens': len(jwt_manager.blacklisted_tokens)
                },
                'system_performance': self.performance_metrics.copy()
            }
        except Exception as e:
            self.logger.error(f"Failed to get metrics summary: {e}")
            return {'error': str(e)}
    
    def process_request(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """Process request through entire monitoring pipeline"""
        start_time = time.time()
        
        try:
            # Apply rate limiting
            middleware = RateLimitMiddleware()
            rate_limited_request = middleware.process_request(request_data)
            
            if 'error' in rate_limited_request:
                return rate_limited_request
            
            # Apply JWT authentication
            jwt_middleware = JWTMiddleware()
            auth_result = jwt_middleware.authenticate_request(rate_limited_request)
            
            if not auth_result['authenticated']:
                return {
                    'error': 'Unauthorized',
                    'message': auth_result['reason'],
                    'status_code': 401
                }
            
            # Track request in security metrics
            duration = time.time() - start_time
            security_metrics.record_request(
                method=request_data.get('method', 'GET'),
                endpoint=request_data.get('path', '/'),
                status_code=200,
                duration=duration,
                user_id=auth_result['data'].get('user', {}).get('user_id'),
                client_ip=request_data.get('client_ip')
            )
            
            # Update performance metrics
            self.performance_metrics['requests_processed'] += 1
            self.performance_metrics['average_response_time'] = (
                (self.performance_metrics['average_response_time'] * 0.9) + (duration * 0.1)
            )
            
            return {
                'authenticated_request': auth_result['data'],
                'security_headers': rate_limited_request.get('security_headers', {}),
                'processing_time': duration
            }
            
        except Exception as e:
            processing_time = time.time() - start_time
            self.status['error_count'] += 1
            
            # Record error in metrics
            security_metrics.record_error('request_processing_error', 'monitoring_system')
            
            return {
                'error': 'Processing failed',
                'message': str(e),
                'status_code': 500,
                'processing_time': processing_time
            }
    
    def add_event_callback(self, callback: Callable[[Dict[str, Any]], None]):
        """Add callback for monitoring events"""
        self.event_callbacks.append(callback)
    
    def trigger_event(self, event_type: str, data: Dict[str, Any]):
        """Trigger monitoring event with callbacks"""
        event_data = {
            'type': event_type,
            'data': data,
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'source': 'monitoring_system'
        }
        
        # Call registered callbacks
        for callback in self.event_callbacks:
            try:
                callback(event_data)
            except Exception as e:
                self.logger.error(f"Event callback error: {e}")
        
        # Log event
        self.logger.info(f"Monitoring event: {event_type}")


# Global monitoring system instance
monitoring_system = MonitoringSystem()


def initialize_monitoring(config: Optional[Any] = None) -> Dict[str, Any]:
    """Initialize the monitoring system"""
    return monitoring_system.initialize()


def get_monitoring_status() -> Dict[str, Any]:
    """Get current monitoring status"""
    return monitoring_system.get_health_status()


def shutdown_monitoring():
    """Shutdown monitoring system"""
    monitoring_system.shutdown()


if __name__ == "__main__":
    # Example usage and testing
    print("Monitoring System Integration - Test Mode")
    
    # Initialize monitoring
    init_result = initialize_monitoring()
    print(f"Initialization result: {init_result['success']}")
    
    if init_result['success']:
        # Get health status
        health = get_monitoring_status()
        print(f"Health status: {health['status']}")
        
        # Test request processing
        test_request = {
            'path': '/api/test',
            'method': 'GET',
            'client_ip': '127.0.0.1',
            'headers': {
                'User-Agent': 'Test Client/1.0',
                'Authorization': f'Bearer {generate_test_token(create_demo_user())}'
            }
        }
        
        result = monitoring_system.process_request(test_request)
        print(f"Request processing result: {result.get('processing_time', 'error'):.3f}s")
        
        # Get metrics summary
        metrics = monitoring_system.get_metrics_summary()
        print(f"Metrics summary: {len(metrics)} categories")
        
        # Test health check
        health = monitoring_system.get_health_status()
        print(f"Final health status: {health['status']}")
        
        # Shutdown
        shutdown_monitoring()
        print("Monitoring system shutdown complete")