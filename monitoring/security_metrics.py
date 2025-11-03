"""
Security Monitoring Metrics Module
Implements Prometheus metrics for comprehensive security monitoring.
"""

import time
import logging
from typing import Dict, Any, Optional
from functools import wraps
import threading
from datetime import datetime
import json

# Optional Prometheus client for metrics collection
try:
    from prometheus_client import Counter, Histogram, Gauge, generate_latest, CONTENT_TYPE_LATEST
    PROMETHEUS_AVAILABLE = True
except ImportError:
    PROMETHEUS_AVAILABLE = False
    print("Warning: prometheus_client not available. Metrics will be simulated.")
    
    # Mock Prometheus classes for when library is not available
    class Counter:
        def __init__(self, *args, **kwargs): pass
        def labels(self, *args, **kwargs): return self
        def inc(self, *args, **kwargs): pass
        def _value(self): return type('obj', (object,), {'_value': 0})()
    
    class Histogram:
        def __init__(self, *args, **kwargs): pass
        def labels(self, *args, **kwargs): return self
        def observe(self, *args, **kwargs): pass
        def _sum(self): return type('obj', (object,), {'_value': 0})()
    
    class Gauge:
        def __init__(self, *args, **kwargs): pass
        def set(self, *args, **kwargs): pass
        def _value(self): return type('obj', (object,), {'_value': 0})()
    
    def generate_latest():
        return "# Prometheus metrics not available\n"
    
    CONTENT_TYPE_LATEST = "text/plain; version=0.0.4; charset=utf-8"

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SecurityMetrics:
    """Centralized security metrics collection using Prometheus"""
    
    def __init__(self, service_name: str = "security_service"):
        self.service_name = service_name
        self._lock = threading.Lock()
        
        # Request metrics
        self.request_count = Counter(
            f'{service_name}_http_requests_total',
            'Total HTTP requests received',
            ['method', 'endpoint', 'status_code', 'user_id', 'client_ip']
        )
        
        self.request_duration = Histogram(
            f'{service_name}_http_request_duration_seconds',
            'HTTP request duration in seconds',
            ['method', 'endpoint'],
            buckets=(0.1, 0.25, 0.5, 0.75, 1.0, 2.5, 5.0, 7.5, 10.0, float('inf'))
        )
        
        # Assessment metrics
        self.assessment_duration = Histogram(
            f'{service_name}_assessment_duration_seconds',
            'Risk assessment duration in seconds',
            ['assessment_type', 'result'],
            buckets=(0.1, 0.25, 0.5, 0.75, 1.0, 2.5, 5.0, 10.0, 25.0, 50.0, float('inf'))
        )
        
        # Connection metrics
        self.active_connections = Gauge(
            f'{service_name}_active_connections',
            'Number of active connections'
        )
        
        # Security event metrics
        self.security_events = Counter(
            f'{service_name}_security_events_total',
            'Total security events',
            ['event_type', 'severity', 'source']
        )
        
        # Authentication metrics
        self.auth_attempts = Counter(
            f'{service_name}_auth_attempts_total',
            'Total authentication attempts',
            ['result', 'method']
        )
        
        self.auth_duration = Histogram(
            f'{service_name}_auth_duration_seconds',
            'Authentication process duration in seconds',
            ['method'],
            buckets=(0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0, float('inf'))
        )
        
        # Rate limiting metrics
        self.rate_limit_hits = Counter(
            f'{service_name}_rate_limit_hits_total',
            'Total rate limit violations',
            ['endpoint', 'client_ip']
        )
        
        # Database security metrics
        self.db_queries = Counter(
            f'{service_name}_db_queries_total',
            'Total database queries',
            ['query_type', 'table', 'success']
        )
        
        self.db_duration = Histogram(
            f'{service_name}_db_query_duration_seconds',
            'Database query duration in seconds',
            ['query_type'],
            buckets=(0.01, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, float('inf'))
        )
        
        # Error tracking
        self.errors_total = Counter(
            f'{service_name}_errors_total',
            'Total errors encountered',
            ['error_type', 'component', 'severity']
        )

    def record_request(self, method: str, endpoint: str, status_code: int, 
                      duration: float, user_id: Optional[str] = None, 
                      client_ip: Optional[str] = None):
        """Record HTTP request metrics"""
        try:
            with self._lock:
                self.request_count.labels(
                    method=method,
                    endpoint=endpoint,
                    status_code=status_code,
                    user_id=user_id or 'anonymous',
                    client_ip=client_ip or 'unknown'
                ).inc()
                
                self.request_duration.labels(
                    method=method,
                    endpoint=endpoint
                ).observe(duration)
                
        except Exception as e:
            logger.error(f"Error recording request metrics: {e}")

    def record_assessment(self, assessment_type: str, duration: float, result: str):
        """Record risk assessment metrics"""
        try:
            with self._lock:
                self.assessment_duration.labels(
                    assessment_type=assessment_type,
                    result=result
                ).observe(duration)
                
        except Exception as e:
            logger.error(f"Error recording assessment metrics: {e}")

    def update_active_connections(self, count: int):
        """Update active connections gauge"""
        try:
            with self._lock:
                self.active_connections.set(count)
        except Exception as e:
            logger.error(f"Error updating active connections: {e}")

    def record_security_event(self, event_type: str, severity: str, 
                            source: str, details: Optional[Dict] = None):
        """Record security event"""
        try:
            with self._lock:
                self.security_events.labels(
                    event_type=event_type,
                    severity=severity,
                    source=source
                ).inc()
                
                # Log detailed security event
                event_data = {
                    'timestamp': datetime.utcnow().isoformat(),
                    'event_type': event_type,
                    'severity': severity,
                    'source': source,
                    'details': details or {}
                }
                logger.warning(f"Security Event: {json.dumps(event_data)}")
                
        except Exception as e:
            logger.error(f"Error recording security event: {e}")

    def record_auth_attempt(self, result: str, method: str, duration: Optional[float] = None):
        """Record authentication attempt"""
        try:
            with self._lock:
                self.auth_attempts.labels(result=result, method=method).inc()
                
                if duration is not None:
                    self.auth_duration.labels(method=method).observe(duration)
                    
        except Exception as e:
            logger.error(f"Error recording auth attempt: {e}")

    def record_rate_limit_hit(self, endpoint: str, client_ip: str):
        """Record rate limit violation"""
        try:
            with self._lock:
                self.rate_limit_hits.labels(
                    endpoint=endpoint,
                    client_ip=client_ip
                ).inc()
                
        except Exception as e:
            logger.error(f"Error recording rate limit hit: {e}")

    def record_db_query(self, query_type: str, table: str, duration: float, success: bool):
        """Record database query metrics"""
        try:
            with self._lock:
                self.db_queries.labels(
                    query_type=query_type,
                    table=table,
                    success='success' if success else 'error'
                ).inc()
                
                self.db_duration.labels(query_type=query_type).observe(duration)
                
        except Exception as e:
            logger.error(f"Error recording DB query: {e}")

    def record_error(self, error_type: str, component: str, severity: str = 'error'):
        """Record error metrics"""
        try:
            with self._lock:
                self.errors_total.labels(
                    error_type=error_type,
                    component=component,
                    severity=severity
                ).inc()
                
        except Exception as e:
            logger.error(f"Error recording error metrics: {e}")

    def get_metrics(self) -> str:
        """Get Prometheus metrics in text format"""
        try:
            return generate_latest()
        except Exception as e:
            logger.error(f"Error generating metrics: {e}")
            return f"# Error generating metrics: {e}\n"

    def get_metrics_content_type(self) -> str:
        """Get content type for metrics response"""
        return CONTENT_TYPE_LATEST


# Global metrics instance
security_metrics = SecurityMetrics()


# Decorators for easy metric collection
def monitor_request_metrics(func):
    """Decorator to automatically collect request metrics"""
    @wraps(func)
    def wrapper(*args, **kwargs):
        start_time = time.time()
        
        # Extract request info from context if available
        method = kwargs.get('method', 'GET')
        endpoint = kwargs.get('endpoint', 'unknown')
        user_id = kwargs.get('user_id')
        client_ip = kwargs.get('client_ip')
        
        try:
            result = func(*args, **kwargs)
            duration = time.time() - start_time
            
            # Determine status code from result
            status_code = 200 if result else 500
            
            security_metrics.record_request(
                method=method,
                endpoint=endpoint,
                status_code=status_code,
                duration=duration,
                user_id=user_id,
                client_ip=client_ip
            )
            
            return result
            
        except Exception as e:
            duration = time.time() - start_time
            
            security_metrics.record_request(
                method=method,
                endpoint=endpoint,
                status_code=500,
                duration=duration,
                user_id=user_id,
                client_ip=client_ip
            )
            
            security_metrics.record_error('exception', func.__name__)
            raise
            
    return wrapper


def monitor_assessment_metrics(func):
    """Decorator to automatically collect assessment metrics"""
    @wraps(func)
    def wrapper(*args, **kwargs):
        start_time = time.time()
        
        # Get assessment type from kwargs or function name
        assessment_type = kwargs.get('assessment_type', func.__name__)
        
        try:
            result = func(*args, **kwargs)
            duration = time.time() - start_time
            
            # Determine result from function output
            assessment_result = 'success'
            if isinstance(result, dict):
                assessment_result = result.get('risk_level', 'unknown')
            
            security_metrics.record_assessment(
                assessment_type=assessment_type,
                duration=duration,
                result=assessment_result
            )
            
            return result
            
        except Exception as e:
            duration = time.time() - start_time
            
            security_metrics.record_assessment(
                assessment_type=assessment_type,
                duration=duration,
                result='error'
            )
            
            security_metrics.record_error('assessment_error', func.__name__)
            raise
            
    return wrapper


def security_event(event_type: str, severity: str = 'medium', source: str = 'application'):
    """Decorator to record security events"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            try:
                result = func(*args, **kwargs)
                
                # Record successful execution as security event
                security_metrics.record_security_event(
                    event_type=event_type,
                    severity=severity,
                    source=source,
                    details={
                        'function': func.__name__,
                        'args': str(args[:3]) if args else 'none',  # Limit for security
                        'success': True
                    }
                )
                
                return result
                
            except Exception as e:
                # Record failed execution as security event
                security_metrics.record_security_event(
                    event_type=f"{event_type}_failed",
                    severity='high',
                    source=source,
                    details={
                        'function': func.__name__,
                        'error': str(e),
                        'success': False
                    }
                )
                raise
                
        return wrapper
    return decorator


# Utility functions for common security monitoring tasks
def track_connection_lifecycle(func):
    """Decorator to track connection lifecycle"""
    @wraps(func)
    def wrapper(*args, **kwargs):
        try:
            # Increment active connections
            security_metrics.update_active_connections(
                security_metrics.active_connections._value._value + 1
            )
            
            result = func(*args, **kwargs)
            
            return result
            
        finally:
            # Decrement active connections
            security_metrics.update_active_connections(
                max(0, security_metrics.active_connections._value._value - 1)
            )
            
    return wrapper


def authenticate_user(username: str, password: str, method: str = 'jwt') -> Dict[str, Any]:
    """
    Simulated user authentication with metrics tracking
    In production, this would integrate with your actual auth system
    """
    start_time = time.time()
    
    try:
        # Simulate authentication logic
        if username == 'admin' and password == 'admin':
            duration = time.time() - start_time
            security_metrics.record_auth_attempt('success', method, duration)
            return {'success': True, 'user_id': '123', 'token': 'jwt_token'}
        else:
            duration = time.time() - start_time
            security_metrics.record_auth_attempt('failure', method, duration)
            return {'success': False, 'error': 'Invalid credentials'}
            
    except Exception as e:
        duration = time.time() - start_time
        security_metrics.record_auth_attempt('error', method, duration)
        security_metrics.record_error('auth_error', 'authentication', 'high')
        raise


def rate_limit_check(client_ip: str, endpoint: str, limit: int = 100) -> bool:
    """
    Simulated rate limit check with metrics tracking
    In production, use Redis or similar for distributed rate limiting
    """
    # Simulate rate limit logic
    current_requests = hash(f"{client_ip}:{endpoint}") % limit
    
    if current_requests > limit * 0.9:  # 90% of limit reached
        security_metrics.record_rate_limit_hit(endpoint, client_ip)
        security_metrics.record_security_event(
            'rate_limit_warning',
            'medium',
            'rate_limiter',
            {'client_ip': client_ip, 'endpoint': endpoint, 'requests': current_requests}
        )
        return False
        
    return True


if __name__ == "__main__":
    # Example usage and testing
    print("Security Metrics Module - Test Mode")
    
    # Test metrics recording
    security_metrics.record_request('GET', '/api/test', 200, 0.1, 'user123', '192.168.1.1')
    security_metrics.record_assessment('portfolio', 1.5, 'high_risk')
    security_metrics.record_security_event('login_attempt', 'low', 'auth_service')
    
    # Test authentication
    result = authenticate_user('admin', 'admin')
    print(f"Auth result: {result}")
    
    # Test rate limiting
    allowed = rate_limit_check('192.168.1.1', '/api/test')
    print(f"Rate limit check: {allowed}")
    
    # Get metrics
    metrics = security_metrics.get_metrics()
    print(f"\nGenerated metrics:\n{metrics[:500]}...")  # Print first 500 chars