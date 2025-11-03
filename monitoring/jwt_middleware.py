"""
JWT Middleware for Secure Request Processing
Provides comprehensive JWT authentication, validation, and security features.
"""

import json
import logging
import os
import time
import uuid
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, Optional, List, Union, Callable
from functools import wraps
import asyncio
import hashlib
import hmac
import re
from dataclasses import dataclass

# Optional PyJWT for real JWT handling
try:
    import jwt as pyjwt
    JWT_AVAILABLE = True
except ImportError:
    JWT_AVAILABLE = False
    print("Warning: PyJWT not available. Install with: pip install PyJWT")

# For demonstration, we'll implement a simple JWT-like token system
# that can be easily replaced with PyJWT in production


@dataclass
class User:
    """User entity for JWT middleware"""
    user_id: str
    username: str
    email: str
    roles: List[str]
    permissions: List[str]
    is_active: bool
    created_at: str
    last_login: Optional[str] = None
    session_id: Optional[str] = None


@dataclass
class TokenData:
    """JWT token data structure"""
    user_id: str
    username: str
    roles: List[str]
    permissions: List[str]
    token_id: str
    issued_at: str
    expires_at: str
    session_id: Optional[str] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None


class JWTManager:
    """JWT token manager with security features"""
    
    def __init__(self, secret_key: Optional[str] = None, algorithm: str = 'HS256'):
        self.secret_key = secret_key or os.getenv('JWT_SECRET_KEY', 'default-jwt-secret')
        self.algorithm = algorithm
        self.logger = logging.getLogger('jwt_manager')
        
        # Token blacklist for logout/invalidated tokens
        self.blacklisted_tokens: Dict[str, str] = {}
        
        # Session management
        self.active_sessions: Dict[str, Dict[str, Any]] = {}
        
        # Rate limiting for auth attempts
        self.auth_attempts: Dict[str, List[float]] = {}
        
        # JWT settings
        self.token_expiry = timedelta(hours=24)
        self.refresh_expiry = timedelta(days=7)
        self.max_login_attempts = 5
        self.lockout_duration = 300  # 5 minutes
        
        # Security settings
        self.allowed_ips: Optional[List[str]] = None
        self.blocked_ips: Optional[List[str]] = None
        self.require_https = True
        
    def _create_simple_token(self, token_data: TokenData) -> str:
        """Create a simple JWT-like token (replace with PyJWT in production)"""
        # This is a simplified implementation for demonstration
        # In production, use PyJWT or similar library
        
        header = {
            'typ': 'JWT',
            'alg': self.algorithm
        }
        
        payload = {
            'user_id': token_data.user_id,
            'username': token_data.username,
            'roles': token_data.roles,
            'permissions': token_data.permissions,
            'token_id': token_data.token_id,
            'iat': token_data.issued_at,
            'exp': token_data.expires_at,
            'sid': token_data.session_id,
            'ip': token_data.ip_address,
            'ua': token_data.user_agent
        }
        
        # Create token using base64 encoding (not secure, use PyJWT in production)
        header_encoded = self._base64_encode(json.dumps(header))
        payload_encoded = self._base64_encode(json.dumps(payload))
        
        signature = hmac.new(
            self.secret_key.encode(),
            f"{header_encoded}.{payload_encoded}".encode(),
            hashlib.sha256
        ).hexdigest()
        
        return f"{header_encoded}.{payload_encoded}.{signature}"
    
    def _decode_simple_token(self, token: str) -> Optional[TokenData]:
        """Decode a simple JWT-like token"""
        try:
            parts = token.split('.')
            if len(parts) != 3:
                return None
            
            header_encoded, payload_encoded, signature = parts
            
            # Verify signature
            expected_signature = hmac.new(
                self.secret_key.encode(),
                f"{header_encoded}.{payload_encoded}".encode(),
                hashlib.sha256
            ).hexdigest()
            
            if not hmac.compare_digest(signature, expected_signature):
                return None
            
            # Decode payload
            payload_data = json.loads(self._base64_decode(payload_encoded))
            
            # Check expiry
            if datetime.fromisoformat(payload_data['exp']) < datetime.utcnow():
                return None
            
            # Check if blacklisted
            if payload_data['token_id'] in self.blacklisted_tokens:
                return None
            
            # Create TokenData object
            return TokenData(
                user_id=payload_data['user_id'],
                username=payload_data['username'],
                roles=payload_data.get('roles', []),
                permissions=payload_data.get('permissions', []),
                token_id=payload_data['token_id'],
                issued_at=payload_data['iat'],
                expires_at=payload_data['exp'],
                session_id=payload_data.get('sid'),
                ip_address=payload_data.get('ip'),
                user_agent=payload_data.get('ua')
            )
            
        except Exception as e:
            self.logger.error(f"Failed to decode token: {e}")
            return None
    
    def _base64_encode(self, data: str) -> str:
        """Simple base64 encoding (use proper encoding in production)"""
        import base64
        return base64.urlsafe_b64encode(data.encode()).decode().rstrip('=')
    
    def _base64_decode(self, data: str) -> str:
        """Simple base64 decoding (use proper decoding in production)"""
        import base64
        padding = 4 - len(data) % 4
        if padding != 4:
            data += '=' * padding
        return base64.urlsafe_b64decode(data).decode()
    
    def create_token(self, user: User, ip_address: Optional[str] = None, 
                    user_agent: Optional[str] = None) -> str:
        """Create JWT token for user"""
        now = datetime.now(timezone.utc)
        
        token_data = TokenData(
            user_id=user.user_id,
            username=user.username,
            roles=user.roles,
            permissions=user.permissions,
            token_id=str(uuid.uuid4()),
            issued_at=now.isoformat(),
            expires_at=(now + self.token_expiry).isoformat(),
            session_id=str(uuid.uuid4()) if not user.session_id else user.session_id,
            ip_address=ip_address,
            user_agent=user_agent
        )
        
        # Store session
        self.active_sessions[token_data.session_id] = {
            'user_id': user.user_id,
            'username': user.username,
            'created_at': now.isoformat(),
            'ip_address': ip_address,
            'user_agent': user_agent,
            'last_activity': now.isoformat()
        }
        
        return self._create_simple_token(token_data)
    
    def decode_token(self, token: str) -> Optional[TokenData]:
        """Decode and validate JWT token"""
        return self._decode_simple_token(token)
    
    def blacklist_token(self, token_data: TokenData):
        """Add token to blacklist (for logout)"""
        self.blacklisted_tokens[token_data.token_id] = datetime.now(timezone.utc).isoformat()
        
        # Remove from active sessions
        if token_data.session_id in self.active_sessions:
            del self.active_sessions[token_data.session_id]
        
        self.logger.info(f"Token blacklisted: {token_data.token_id}")
    
    def cleanup_expired_tokens(self):
        """Clean up expired blacklisted tokens"""
        now = datetime.now(timezone.utc)
        expired_tokens = []
        
        for token_id, blacklisted_at in self.blacklisted_tokens.items():
            if datetime.fromisoformat(blacklisted_at) + timedelta(days=1) < now:
                expired_tokens.append(token_id)
        
        for token_id in expired_tokens:
            del self.blacklisted_tokens[token_id]
        
        if expired_tokens:
            self.logger.info(f"Cleaned up {len(expired_tokens)} expired blacklisted tokens")
    
    def check_rate_limit(self, identifier: str) -> bool:
        """Check rate limiting for authentication attempts"""
        now = time.time()
        
        if identifier not in self.auth_attempts:
            self.auth_attempts[identifier] = []
        
        # Remove old attempts (older than 1 hour)
        self.auth_attempts[identifier] = [
            attempt for attempt in self.auth_attempts[identifier] 
            if now - attempt < 3600
        ]
        
        # Check if limit exceeded
        if len(self.auth_attempts[identifier]) >= self.max_login_attempts:
            return False
        
        # Record this attempt
        self.auth_attempts[identifier].append(now)
        return True
    
    def is_ip_allowed(self, ip_address: str) -> bool:
        """Check if IP address is allowed"""
        if self.blocked_ips and ip_address in self.blocked_ips:
            return False
        
        if self.allowed_ips and ip_address not in self.allowed_ips:
            return False
        
        return True
    
    def validate_security_context(self, token_data: TokenData, ip_address: str, 
                                user_agent: str) -> tuple[bool, str]:
        """Validate security context of token"""
        # Check IP address
        if token_data.ip_address and token_data.ip_address != ip_address:
            return False, "IP address mismatch"
        
        # Check user agent
        if token_data.user_agent and token_data.user_agent != user_agent:
            return False, "User agent mismatch"
        
        # Check if IP is blocked
        if not self.is_ip_allowed(ip_address):
            return False, "IP address not allowed"
        
        # Check session exists
        if token_data.session_id not in self.active_sessions:
            return False, "Session not found"
        
        return True, ""


# Global JWT manager
jwt_manager = JWTManager()


class JWTMiddleware:
    """JWT Authentication Middleware"""
    
    def __init__(self, app: Optional[Callable] = None):
        self.app = app
        self.logger = logging.getLogger('jwt_middleware')
        
        # Configuration
        self.exempt_paths = [
            '/health',
            '/metrics',
            '/docs',
            '/login',
            '/register',
            '/refresh-token'
        ]
        
        self.required_permissions: Dict[str, List[str]] = {
            '/api/admin/*': ['admin'],
            '/api/risk/*': ['risk:read', 'risk:write'],
            '/api/portfolio/*': ['portfolio:read', 'portfolio:write'],
            '/api/user/*': ['user:read', 'user:write']
        }
    
    def authenticate_request(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """Authenticate HTTP request"""
        try:
            # Extract headers and data
            auth_header = request_data.get('headers', {}).get('Authorization', '')
            ip_address = request_data.get('client_ip', 'unknown')
            user_agent = request_data.get('headers', {}).get('User-Agent', '')
            path = request_data.get('path', '/')
            
            # Check if path is exempt
            if any(path.startswith(exempt) for exempt in self.exempt_paths):
                return {
                    'authenticated': False,
                    'reason': 'exempt_path',
                    'data': request_data
                }
            
            # Validate security headers
            security_validation = self._validate_security_headers(request_data)
            if not security_validation['valid']:
                return {
                    'authenticated': False,
                    'reason': security_validation['reason'],
                    'data': request_data
                }
            
            # Extract and validate token
            if not auth_header.startswith('Bearer '):
                return {
                    'authenticated': False,
                    'reason': 'missing_token',
                    'data': request_data
                }
            
            token = auth_header[7:]  # Remove 'Bearer ' prefix
            
            # Decode token
            token_data = jwt_manager.decode_token(token)
            if not token_data:
                return {
                    'authenticated': False,
                    'reason': 'invalid_token',
                    'data': request_data
                }
            
            # Validate security context
            is_valid, validation_reason = jwt_manager.validate_security_context(
                token_data, ip_address, user_agent
            )
            if not is_valid:
                return {
                    'authenticated': False,
                    'reason': validation_reason,
                    'data': request_data
                }
            
            # Check permissions
            required_perms = self._get_required_permissions(path)
            if required_perms and not self._check_permissions(token_data, required_perms):
                return {
                    'authenticated': False,
                    'reason': 'insufficient_permissions',
                    'data': request_data
                }
            
            # Update session activity
            if token_data.session_id in jwt_manager.active_sessions:
                jwt_manager.active_sessions[token_data.session_id]['last_activity'] = \
                    datetime.now(timezone.utc).isoformat()
            
            # Attach user info to request
            authenticated_request = request_data.copy()
            authenticated_request['user'] = {
                'user_id': token_data.user_id,
                'username': token_data.username,
                'roles': token_data.roles,
                'permissions': token_data.permissions,
                'session_id': token_data.session_id
            }
            authenticated_request['token_data'] = token_data
            
            return {
                'authenticated': True,
                'data': authenticated_request
            }
            
        except Exception as e:
            self.logger.error(f"Authentication error: {e}")
            return {
                'authenticated': False,
                'reason': 'authentication_error',
                'error': str(e),
                'data': request_data
            }
    
    def _validate_security_headers(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """Validate security headers"""
        headers = request_data.get('headers', {})
        
        # Check for required security headers
        required_headers = {
            'User-Agent': r'.+',  # Must have user agent
            'Accept': r'.+',      # Must specify accepted content
        }
        
        for header, pattern in required_headers.items():
            if header not in headers:
                return {'valid': False, 'reason': f'missing_header_{header.lower()}'}
            
            if not re.match(pattern, headers[header]):
                return {'valid': False, 'reason': f'invalid_header_{header.lower()}'}
        
        return {'valid': True}
    
    def _get_required_permissions(self, path: str) -> List[str]:
        """Get required permissions for path"""
        for pattern, permissions in self.required_permissions.items():
            if self._match_path_pattern(path, pattern):
                return permissions
        return []
    
    def _match_path_pattern(self, path: str, pattern: str) -> bool:
        """Check if path matches pattern with wildcards"""
        # Simple wildcard matching
        if '*' in pattern:
            prefix = pattern.replace('*', '')
            return path.startswith(prefix)
        else:
            return path == pattern
    
    def _check_permissions(self, token_data: TokenData, required_permissions: List[str]) -> bool:
        """Check if user has required permissions"""
        user_permissions = token_data.permissions
        
        # Admin role has all permissions
        if 'admin' in token_data.roles:
            return True
        
        # Check each required permission
        return all(perm in user_permissions for perm in required_permissions)


# Decorators for JWT middleware
def require_auth(required_permissions: Optional[List[str]] = None):
    """Decorator to require authentication and optionally specific permissions"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Get request data from kwargs or context
            request_data = kwargs.get('request_data') or {}
            
            # Apply JWT middleware
            middleware = JWTMiddleware()
            auth_result = middleware.authenticate_request(request_data)
            
            if not auth_result['authenticated']:
                # Log failed authentication
                from .audit_logger import audit_logger, AuditEventType, AuditSeverity
                audit_logger.log_event(
                    event_type=AuditEventType.USER_ACCESS_DENIED,
                    severity=AuditSeverity.HIGH,
                    user_id=auth_result.get('data', {}).get('user', {}).get('user_id'),
                    client_ip=auth_result.get('data', {}).get('client_ip'),
                    endpoint=auth_result.get('data', {}).get('path'),
                    details={'reason': auth_result['reason'], 'function': func.__name__}
                )
                
                return {
                    'error': 'Unauthorized',
                    'message': auth_result['reason'],
                    'status_code': 401
                }
            
            # Add authenticated user data to kwargs
            kwargs['user'] = auth_result['data']['user']
            kwargs['token_data'] = auth_result['data']['token_data']
            
            # Check specific permissions if required
            if required_permissions:
                user_permissions = auth_result['data']['user'].get('permissions', [])
                if 'admin' not in auth_result['data']['user'].get('roles', []):
                    if not all(perm in user_permissions for perm in required_permissions):
                        return {
                            'error': 'Forbidden',
                            'message': 'Insufficient permissions',
                            'required': required_permissions,
                            'status_code': 403
                        }
            
            return func(*args, **kwargs)
        
        return wrapper
    return decorator


# Utility functions
def create_demo_user(user_id: str = "12345") -> User:
    """Create a demo user for testing"""
    return User(
        user_id=user_id,
        username="demo_user",
        email="demo@example.com",
        roles=["user"],
        permissions=["portfolio:read", "portfolio:write", "risk:read"],
        is_active=True,
        created_at=datetime.now(timezone.utc).isoformat()
    )


def generate_test_token(user: User, ip_address: str = "127.0.0.1") -> str:
    """Generate test token for demo purposes"""
    return jwt_manager.create_token(user, ip_address)


if __name__ == "__main__":
    # Example usage and testing
    print("JWT Middleware - Test Mode")
    
    # Create test user
    user = create_demo_user()
    print(f"Created user: {user.username}")
    
    # Generate token
    token = generate_test_token(user, "192.168.1.1")
    print(f"Generated token: {token[:50]}...")
    
    # Test middleware
    middleware = JWTMiddleware()
    
    # Test request with token
    request_data = {
        'headers': {
            'Authorization': f'Bearer {token}',
            'User-Agent': 'Test Client/1.0',
            'Accept': 'application/json'
        },
        'client_ip': '192.168.1.1',
        'path': '/api/portfolio/read',
        'method': 'GET'
    }
    
    auth_result = middleware.authenticate_request(request_data)
    print(f"Authentication result: {auth_result['authenticated']}")
    
    if auth_result['authenticated']:
        print(f"User: {auth_result['data']['user']}")
    
    # Test rate limiting
    client_ip = "192.168.1.100"
    for i in range(6):  # Test exceeding limit
        allowed = jwt_manager.check_rate_limit(client_ip)
        print(f"Rate limit check {i+1}: {allowed}")
    
    # Test token blacklisting
    token_data = jwt_manager.decode_token(token)
    if token_data:
        jwt_manager.blacklist_token(token_data)
        
        # Try to use blacklisted token
        blacklisted_result = middleware.authenticate_request(request_data)
        print(f"Blacklisted token result: {blacklisted_result['authenticated']}")
    
    # Get statistics
    print(f"Active sessions: {len(jwt_manager.active_sessions)}")
    print(f"Blacklisted tokens: {len(jwt_manager.blacklisted_tokens)}")
    
    # Test permission check
    @require_auth(['portfolio:write'])
    def protected_function(user, data):
        return {'message': 'Access granted', 'user': user['username']}
    
    # Test with permissions
    result = protected_function(
        request_data=request_data,
        user=auth_result['data']['user']
    )
    print(f"Protected function result: {result}")