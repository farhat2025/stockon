"""
Authentication and Authorization Service
Handles user authentication, authorization, and security
"""

from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import hashlib
import secrets
import jwt
import logging

logger = logging.getLogger(__name__)

class AuthService:
    """Authentication and authorization service"""
    
    def __init__(self, secret_key: str = None):
        self.secret_key = secret_key or secrets.token_hex(32)
        self.users = {}  # In production, use proper database
        self.sessions = {}
        
    def hash_password(self, password: str) -> str:
        """Hash a password using SHA-256 with salt"""
        salt = secrets.token_hex(16)
        return hashlib.sha256((password + salt).encode()).hexdigest() + ':' + salt
        
    def verify_password(self, password: str, hashed: str) -> bool:
        """Verify a password against its hash"""
        try:
            hash_part, salt = hashed.split(':')
            return hashlib.sha256((password + salt).encode()).hexdigest() == hash_part
        except:
            return False
            
    def create_user(self, username: str, email: str, password: str) -> Dict:
        """Create a new user"""
        if username in self.users:
            raise ValueError("Username already exists")
            
        user = {
            "id": secrets.token_hex(16),
            "username": username,
            "email": email,
            "password_hash": self.hash_password(password),
            "created_at": datetime.utcnow().isoformat(),
            "is_active": True,
            "roles": ["user"]
        }
        
        self.users[username] = user
        return {k: v for k, v in user.items() if k != "password_hash"}
        
    def authenticate(self, username: str, password: str) -> Optional[Dict]:
        """Authenticate a user"""
        user = self.users.get(username)
        if not user or not user["is_active"]:
            return None
            
        if not self.verify_password(password, user["password_hash"]):
            return None
            
        return {k: v for k, v in user.items() if k != "password_hash"}
        
    def create_token(self, user_data: Dict, expires_in: int = 3600) -> str:
        """Create a JWT token for user"""
        payload = {
            "user_id": user_data["id"],
            "username": user_data["username"],
            "roles": user_data["roles"],
            "exp": datetime.utcnow() + timedelta(seconds=expires_in),
            "iat": datetime.utcnow()
        }
        
        return jwt.encode(payload, self.secret_key, algorithm="HS256")
        
    def verify_token(self, token: str) -> Optional[Dict]:
        """Verify and decode a JWT token"""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=["HS256"])
            return payload
        except jwt.ExpiredSignatureError:
            logger.warning("Token has expired")
            return None
        except jwt.InvalidTokenError:
            logger.warning("Invalid token")
            return None
            
    def check_permission(self, user_roles: List[str], required_role: str) -> bool:
        """Check if user has required permission"""
        role_hierarchy = {
            "user": 1,
            "admin": 2,
            "superadmin": 3
        }
        
        user_level = max(role_hierarchy.get(role, 0) for role in user_roles)
        required_level = role_hierarchy.get(required_role, 0)
        
        return user_level >= required_level

# Export main service
auth_service = AuthService()