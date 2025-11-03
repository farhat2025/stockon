"""
Rate Limiting and Security Headers Middleware
Provides comprehensive rate limiting and security headers for web applications.
"""

import json
import logging
import os
import time
import uuid
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, Optional, List, Union, Callable
from functools import wraps
import threading
from dataclasses import dataclass
from collections import defaultdict, deque
import hashlib
import hmac
import re

from .security_metrics import security_metrics


@dataclass
class RateLimitRule:
    """Rate limiting rule configuration"""
    name: str
    limit: int  # Maximum requests
    window: timedelta  # Time window
    block_duration: timedelta  # How long to block if exceeded
    conditions: Dict[str, str]  # Path, method, IP patterns
    headers_enabled: bool  # Whether to include rate limit headers
    whitelist: List[str]  # IP whitelist
    blacklist: List[str]  # IP blacklist
    user_based: bool  # Whether to use user ID instead of IP
    burst_limit: Optional[int]  # Maximum burst size


class SecurityHeaders:
    """Security headers configuration"""
    
    @staticmethod
    def get_default_headers() -> Dict[str, str]:
        """Get default security headers"""
        return {
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'X-XSS-Protection': '1; mode=block',
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
            'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none';",
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
            'X-Permitted-Cross-Domain-Policies': 'none',
            'Cross-Origin-Opener-Policy': 'same-origin',
            'Cross-Origin-Resource-Policy': 'same-origin'
        }
    
    @staticmethod
    def get_api_headers() -> Dict[str, str]:
        """Get API-specific security headers"""
        headers = SecurityHeaders.get_default_headers()
        headers.update({
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        })
        return headers


class RateLimitManager:
    """Advanced rate limiting with distributed support simulation"""
    
    def __init__(self, service_name: str = "stockon_rate_limiter"):
        self.service_name = service_name
        self.logger = logging.getLogger(service_name)
        self._lock = threading.Lock()
        
        # Rate limiting storage (in production, use Redis)
        self.rate_limits: Dict[str, deque] = defaultdict(lambda: deque(maxlen=10000))
        self.blocked_clients: Dict[str, datetime] = {}
        self.whitelisted_clients: set = set()
        self.blacklisted_clients: set = set()
        
        # Rate limit rules
        self.rules: Dict[str, RateLimitRule] = {}
        self._load_default_rules()
        
        # Statistics
        self.stats = {
            'total_requests': 0,
            'requests_allowed': 0,
            'requests_blocked': 0,
            'clients_blocked': 0,
            'rules_hit': defaultdict(int)
        }
        
        # Real-time monitoring
        self.request_stream: deque = deque(maxlen=1000)
        self.suspicious_patterns: Dict[str, List[float]] = defaultdict(list)
        
    def _load_default_rules(self):
        """Load default rate limiting rules"""
        default_rules = [
            RateLimitRule(
                name="api_general",
                limit=1000,
                window=timedelta(hours=1),
                block_duration=timedelta(minutes=15),
                conditions={'path': '/api/*', 'method': '*'},
                headers_enabled=True,
                whitelist=[],
                blacklist=[],
                user_based=False,
                burst_limit=50
            ),
            RateLimitRule(
                name="auth_endpoints",
                limit=10,
                window=timedelta(minutes=15),
                block_duration=timedelta(minutes=30),
                conditions={'path': '/api/auth/*', 'method': 'POST'},
                headers_enabled=True,
                whitelist=[],
                blacklist=[],
                user_based=False,
                burst_limit=3
            ),
            RateLimitRule(
                name="risk_assessment",
                limit=100,
                window=timedelta(hours=1),
                block_duration=timedelta(minutes=60),
                conditions={'path': '/api/risk/*', 'method': '*'},
                headers_enabled=True,
                whitelist=[],
                blacklist=[],
                user_based=True,
                burst_limit=10
            ),
            RateLimitRule(
                name="file_upload",
                limit=50,
                window=timedelta(hours=1),
                block_duration=timedelta(minutes=120),
                conditions={'path': '/api/upload/*', 'method': 'POST'},
                headers_enabled=True,
                whitelist=[],
                blacklist=[],
                user_based=True,
                burst_limit=5
            ),
            RateLimitRule(
                name="admin_endpoints",
                limit=500,
                window=timedelta(hours=1),
                block_duration=timedelta(minutes=60),
                conditions={'path': '/api/admin/*', 'method': '*'},
                headers_enabled=True,
                whitelist=['127.0.0.1', '::1'],  # Localhost only
                blacklist=[],
                user_based=False,
                burst_limit=20
            ),
            RateLimitRule(
                name="global_limit",
                limit=5000,
                window=timedelta(hours=1),
                block_duration=timedelta(minutes=30),
                conditions={'path': '*', 'method': '*'},
                headers_enabled=False,
                whitelist=[],
                blacklist=[],
                user_based=False,
                burst_limit=100
            )
        ]
        
        for rule in default_rules:
            self.rules[rule.name] = rule
    
    def check_rate_limit(self, client_identifier: str, rule_name: str,
                        user_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Check if request is within rate limit
        
        Returns:
            Dict with 'allowed' boolean and 'headers' for rate limit info
        """
        with self._lock:
            if rule_name not in self.rules:
                return {'allowed': True, 'reason': 'no_rule_found'}
            
            rule = self.rules[rule_name]
            now = datetime.now(timezone.utc)
            
            # Check blacklist
            if client_identifier in self.blacklisted_clients or client_identifier in rule.blacklist:
                self._record_blocked_request(client_identifier, rule_name, 'blacklisted')
                return {
                    'allowed': False,
                    'reason': 'client_blacklisted',
                    'retry_after': int(rule.block_duration.total_seconds())
                }
            
            # Check whitelist
            if (self.whitelisted_clients or rule.whitelist) and \
               (client_identifier in self.whitelisted_clients or client_identifier in rule.whitelist):
                return {'allowed': True, 'reason': 'whitelisted'}
            
            # Check if currently blocked
            if client_identifier in self.blocked_clients:
                blocked_until = self.blocked_clients[client_identifier]
                if now < blocked_until:
                    remaining_time = (blocked_until - now).total_seconds()
                    self._record_blocked_request(client_identifier, rule_name, 'temporarily_blocked')
                    return {
                        'allowed': False,
                        'reason': 'temporarily_blocked',
                        'retry_after': int(remaining_time)
                    }
                else:
                    # Unblock client
                    del self.blocked_clients[client_identifier]
            
            # Get request history
            requests = self.rate_limits[client_identifier]
            
            # Clean old requests outside window
            cutoff_time = now - rule.window
            while requests and datetime.fromtimestamp(requests[0]) < cutoff_time:
                requests.popleft()
            
            # Check burst limit first (shorter time window)
            if rule.burst_limit:
                burst_cutoff = now - timedelta(minutes=1)  # 1-minute burst window
                recent_requests = [req for req in requests if 
                                 datetime.fromtimestamp(req) >= burst_cutoff]
                if len(recent_requests) >= rule.burst_limit:
                    self._record_blocked_request(client_identifier, rule_name, 'burst_limit_exceeded')
                    return {
                        'allowed': False,
                        'reason': 'burst_limit_exceeded',
                        'retry_after': 60
                    }
            
            # Check main limit
            current_requests = len(requests)
            
            if current_requests >= rule.limit:
                # Block the client
                block_until = now + rule.block_duration
                self.blocked_clients[client_identifier] = block_until
                self.stats['clients_blocked'] += 1
                
                self._record_blocked_request(client_identifier, rule_name, 'rate_limit_exceeded')
                
                security_metrics.record_rate_limit_hit(rule_name, client_identifier)
                
                return {
                    'allowed': False,
                    'reason': 'rate_limit_exceeded',
                    'retry_after': int(rule.block_duration.total_seconds()),
                    'limit': rule.limit,
                    'window_seconds': int(rule.window.total_seconds()),
                    'requests_made': current_requests
                }
            
            # Allow request and record it
            requests.append(now.timestamp())
            self.stats['requests_allowed'] += 1
            self.stats['rules_hit'][rule_name] += 1
            
            # Add suspicious pattern detection
            self._detect_suspicious_patterns(client_identifier, now)
            
            # Prepare rate limit headers if enabled
            headers = {}
            if rule.headers_enabled:
                headers.update({
                    'X-RateLimit-Limit': str(rule.limit),
                    'X-RateLimit-Remaining': str(rule.limit - current_requests - 1),
                    'X-RateLimit-Reset': str(int((now + rule.window).timestamp()))
                })
            
            return {
                'allowed': True,
                'reason': 'within_limit',
                'headers': headers,
                'limit': rule.limit,
                'remaining': rule.limit - current_requests - 1,
                'window_seconds': int(rule.window.total_seconds())
            }
    
    def _record_blocked_request(self, client_identifier: str, rule_name: str, reason: str):
        """Record blocked request for statistics"""
        self.stats['requests_blocked'] += 1
        
        # Log security event
        security_metrics.record_security_event(
            event_type='rate_limit_violation',
            severity='medium',
            source=client_identifier,
            details={
                'rule_name': rule_name,
                'reason': reason,
                'timestamp': datetime.now(timezone.utc).isoformat()
            }
        )
        
        # Record to request stream
        self.request_stream.append({
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'client_identifier': client_identifier,
            'rule_name': rule_name,
            'blocked': True,
            'reason': reason
        })
    
    def _detect_suspicious_patterns(self, client_identifier: str, now: datetime):
        """Detect suspicious request patterns"""
        # Simple pattern detection based on request frequency
        requests = self.rate_limits[client_identifier]
        recent_window = now - timedelta(minutes=5)
        
        recent_requests = [req for req in requests if 
                         datetime.fromtimestamp(req) >= recent_window.timestamp()]
        
        if len(recent_requests) > 20:  # More than 20 requests in 5 minutes
            self.suspicious_patterns[client_identifier].append(now.timestamp())
            
            # Log suspicious activity
            self.logger.warning(f"Suspicious activity detected from {client_identifier}: "
                              f"{len(recent_requests)} requests in 5 minutes")
    
    def get_client_stats(self, client_identifier: str) -> Dict[str, Any]:
        """Get detailed statistics for a client"""
        with self._lock:
            now = datetime.now(timezone.utc)
            requests = list(self.rate_limits[client_identifier])
            
            # Calculate request counts in different time windows
            stats = {
                'client_identifier': client_identifier,
                'total_requests': len(requests),
                'blocked': client_identifier in self.blocked_clients,
                'blocked_until': self.blocked_clients.get(client_identifier, {}).isoformat() 
                                if client_identifier in self.blocked_clients else None,
                'whitelisted': client_identifier in self.whitelisted_clients,
                'blacklisted': client_identifier in self.blacklisted_clients,
                'recent_activity': {
                    'last_hour': 0,
                    'last_day': 0
                }
            }
            
            # Count requests in recent time windows
            for request_time in requests:
                dt = datetime.fromtimestamp(request_time)
                if now - dt <= timedelta(hours=1):
                    stats['recent_activity']['last_hour'] += 1
                if now - dt <= timedelta(days=1):
                    stats['recent_activity']['last_day'] += 1
            
            return stats
    
    def add_to_whitelist(self, client_identifier: str, reason: str = "manual_addition"):
        """Add client to whitelist"""
        with self._lock:
            self.whitelisted_clients.add(client_identifier)
            if client_identifier in self.blocked_clients:
                del self.blocked_clients[client_identifier]
            
            self.logger.info(f"Client {client_identifier} whitelisted: {reason}")
    
    def add_to_blacklist(self, client_identifier: str, reason: str = "manual_addition"):
        """Add client to blacklist"""
        with self._lock:
            self.blacklisted_clients.add(client_identifier)
            if client_identifier in self.whitelisted_clients:
                self.whitelisted_clients.remove(client_identifier)
            
            self.logger.warning(f"Client {client_identifier} blacklisted: {reason}")
    
    def remove_from_lists(self, client_identifier: str):
        """Remove client from all lists"""
        with self._lock:
            self.whitelisted_clients.discard(client_identifier)
            self.blacklisted_clients.discard(client_identifier)
            if client_identifier in self.blocked_clients:
                del self.blocked_clients[client_identifier]
    
    def get_statistics(self) -> Dict[str, Any]:
        """Get rate limiting statistics"""
        with self._lock:
            return {
                'total_requests': self.stats['total_requests'],
                'requests_allowed': self.stats['requests_allowed'],
                'requests_blocked': self.stats['requests_blocked'],
                'block_rate': self.stats['requests_blocked'] / max(self.stats['total_requests'], 1),
                'clients_blocked': self.stats['clients_blocked'],
                'active_blocks': len(self.blocked_clients),
                'whitelisted_clients': len(self.whitelisted_clients),
                'blacklisted_clients': len(self.blacklisted_clients),
                'rules_hit': dict(self.stats['rules_hit']),
                'suspicious_clients': len(self.suspicious_patterns)
            }


# Global rate limit manager
rate_limit_manager = RateLimitManager()


class RateLimitMiddleware:
    """Rate limiting middleware for HTTP requests"""
    
    def __init__(self, app: Optional[Callable] = None):
        self.app = app
        self.logger = logging.getLogger('rate_limit_middleware')
        
        # Security headers
        self.security_headers = SecurityHeaders()
        
        # Paths that don't require rate limiting
        self.exempt_paths = [
            '/health',
            '/metrics',
            '/favicon.ico',
            '/robots.txt'
        ]
    
    def process_request(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """Process request with rate limiting and security headers"""
        try:
            # Extract request information
            path = request_data.get('path', '/')
            method = request_data.get('method', 'GET')
            client_ip = request_data.get('client_ip', 'unknown')
            user_agent = request_data.get('headers', {}).get('User-Agent', '')
            user_id = request_data.get('user', {}).get('user_id')
            
            # Check if path is exempt
            if any(path.startswith(exempt) for exempt in self.exempt_paths):
                # Still add security headers
                response_data = request_data.copy()
                response_data['security_headers'] = self.security_headers.get_api_headers()
                return response_data
            
            # Determine rate limiting rule
            rule_name = self._determine_rule(path, method)
            
            # Get client identifier
            if user_id:
                client_identifier = f"user:{user_id}"
            else:
                client_identifier = client_ip
            
            # Check rate limit
            rate_limit_result = rate_limit_manager.check_rate_limit(
                client_identifier, rule_name, user_id
            )
            
            # Update statistics
            rate_limit_manager.stats['total_requests'] += 1
            
            if rate_limit_result['allowed']:
                # Add security headers to response
                response_data = request_data.copy()
                response_data['security_headers'] = self.security_headers.get_api_headers()
                
                # Add rate limit headers if available
                if 'headers' in rate_limit_result:
                    response_data['security_headers'].update(rate_limit_result['headers'])
                
                # Log request for monitoring
                self._log_request(request_data, rate_limit_result)
                
                return response_data
            else:
                # Return rate limit response
                return {
                    'error': 'Rate limit exceeded',
                    'message': rate_limit_result['reason'],
                    'retry_after': rate_limit_result['retry_after'],
                    'status_code': 429,
                    'rate_limit_info': {
                        'limit': rate_limit_result.get('limit'),
                        'window_seconds': rate_limit_result.get('window_seconds'),
                        'requests_made': rate_limit_result.get('requests_made')
                    },
                    'security_headers': self.security_headers.get_api_headers()
                }
                
        except Exception as e:
            self.logger.error(f"Error processing request: {e}")
            # In case of error, allow request but log the issue
            return request_data
    
    def _determine_rule(self, path: str, method: str) -> str:
        """Determine which rate limiting rule applies to this request"""
        # Check rules in order of specificity
        for rule_name, rule in rate_limit_manager.rules.items():
            if self._matches_rule(rule, path, method):
                return rule_name
        
        # Fallback to global limit
        return "global_limit"
    
    def _matches_rule(self, rule: RateLimitRule, path: str, method: str) -> bool:
        """Check if request matches rule conditions"""
        conditions = rule.conditions
        
        # Check path pattern
        if 'path' in conditions:
            pattern = conditions['path'].replace('*', '.*')
            if not re.match(pattern, path):
                return False
        
        # Check method
        if 'method' in conditions:
            if conditions['method'] != '*' and conditions['method'] != method:
                return False
        
        return True
    
    def _log_request(self, request_data: Dict[str, Any], rate_limit_result: Dict[str, Any]):
        """Log request for monitoring and audit"""
        try:
            # Add to request stream
            rate_limit_manager.request_stream.append({
                'timestamp': datetime.now(timezone.utc).isoformat(),
                'client_ip': request_data.get('client_ip'),
                'path': request_data.get('path'),
                'method': request_data.get('method'),
                'user_id': request_data.get('user', {}).get('user_id'),
                'allowed': True,
                'rule_used': rate_limit_result.get('rule_name', 'unknown')
            })
            
        except Exception as e:
            self.logger.error(f"Error logging request: {e}")
    
    def get_rate_limit_headers(self, rule_name: str) -> Dict[str, str]:
        """Get rate limit headers for a specific rule"""
        if rule_name in rate_limit_manager.rules:
            rule = rate_limit_manager.rules[rule_name]
            return {
                'X-RateLimit-Limit': str(rule.limit),
                'X-RateLimit-Remaining': str(rule.limit),
                'X-RateLimit-Reset': str(int((datetime.now(timezone.utc) + rule.window).timestamp()))
            }
        return {}


# Security header decorators
def add_security_headers(headers_dict: Dict[str, str]) -> Dict[str, str]:
    """Add comprehensive security headers to response"""
    security_headers = SecurityHeaders.get_default_headers()
    security_headers.update(headers_dict or {})
    return security_headers


def require_security_headers(func):
    """Decorator to ensure security headers are present"""
    @wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        
        if isinstance(result, dict) and 'headers' in result:
            result['headers'] = add_security_headers(result['headers'])
        
        return result
    return wrapper


# Rate limit decorators
def rate_limit(rule_name: str = "api_general", user_based: bool = False):
    """Decorator to apply rate limiting to functions"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Extract client identifier
            client_identifier = 'anonymous'
            
            if user_based:
                # Try to get user ID from kwargs
                user = kwargs.get('user') or args[0] if args else None
                if isinstance(user, dict) and 'user_id' in user:
                    client_identifier = f"user:{user['user_id']}"
            else:
                # Use IP address from kwargs or context
                client_identifier = kwargs.get('client_ip', 'unknown')
            
            # Check rate limit
            result = rate_limit_manager.check_rate_limit(client_identifier, rule_name)
            
            if not result['allowed']:
                return {
                    'error': 'Rate limit exceeded',
                    'message': result['reason'],
                    'retry_after': result['retry_after'],
                    'status_code': 429
                }
            
            # Execute function with rate limit context
            kwargs['rate_limit_info'] = result
            return func(*args, **kwargs)
        
        return wrapper
    return decorator


if __name__ == "__main__":
    # Example usage and testing
    print("Rate Limiting and Security Headers - Test Mode")
    
    # Test middleware
    middleware = RateLimitMiddleware()
    
    # Test API request
    request_data = {
        'path': '/api/portfolio/read',
        'method': 'GET',
        'client_ip': '192.168.1.100',
        'headers': {
            'User-Agent': 'Test Client/1.0',
            'Accept': 'application/json'
        },
        'user': {'user_id': 'user123'}
    }
    
    # Simulate multiple requests
    for i in range(3):
        result = middleware.process_request(request_data)
        print(f"Request {i+1}: Allowed = {'allowed' not in result}")
    
    # Test rate limit exceeded
    for i in range(15):  # Exceed limit
        result = middleware.process_request(request_data)
        if 'error' in result:
            print(f"Rate limited on request {i+1}: {result['message']}")
            break
    
    # Test security headers
    test_response = {
        'data': {'message': 'Hello World'},
        'status_code': 200
    }
    
    enhanced_response = add_security_headers(test_response)
    print(f"Security headers added: {len(enhanced_response.get('headers', {}))} headers")
    
    # Test decorators
    @rate_limit('auth_endpoints')
    def protected_function(data, rate_limit_info=None):
        return {
            'data': data,
            'rate_limit_info': rate_limit_info
        }
    
    # Test protected function
    result = protected_function(
        {'message': 'protected'},
        user={'user_id': 'user123'},
        client_ip='192.168.1.200'
    )
    print(f"Protected function result: {result.get('data', {}).get('message')}")
    
    # Get statistics
    stats = rate_limit_manager.get_statistics()
    print(f"Rate limiting statistics: {json.dumps(stats, indent=2)}")
    
    # Test client management
    rate_limit_manager.add_to_whitelist('127.0.0.1', 'local_development')
    rate_limit_manager.add_to_blacklist('10.0.0.100', 'suspicious_activity')
    
    # Test client stats
    client_stats = rate_limit_manager.get_client_stats('192.168.1.100')
    print(f"Client statistics: {json.dumps(client_stats, indent=2)}")