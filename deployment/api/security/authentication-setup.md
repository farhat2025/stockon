# API Authentication and Authorization Setup
# Comprehensive guide for implementing secure authentication in the Stockon AI Agent Platform

## Authentication Overview

### Authentication Method
The Stockon API uses **JWT (JSON Web Tokens)** for authentication, specifically:
- **JWT Standard**: RFC 7519
- **Signing Algorithm**: RS256 (RSA with SHA-256)
- **Token Type**: Bearer tokens
- **Token Format**: JWT with base64-encoded header, payload, and signature

### Authorization Model
- **Role-Based Access Control (RBAC)**
- **Resource-Level Permissions**
- **API Tier-Based Access**
- **Dynamic Permission Evaluation**

## JWT Token Structure

### Token Header
```json
{
  "alg": "RS256",
  "typ": "JWT",
  "kid": "key-identifier-123"
}
```

### Token Payload
```json
{
  "iss": "https://api.stockon.io/auth/v1/",
  "sub": "user-uuid-123",
  "aud": "stockon-api",
  "exp": 1640995200,
  "iat": 1640991600,
  "nbf": 1640991600,
  "email": "user@example.com",
  "email_verified": true,
  "phone_verified": false,
  "app_metadata": {
    "provider": "email",
    "providers": ["email"],
    "tier": "premium",
    "subscription_status": "active"
  },
  "user_metadata": {
    "full_name": "John Doe",
    "preferences": {
      "language": "en",
      "timezone": "UTC"
    }
  },
  "role": "user",
  "permissions": [
    "read:agents",
    "write:agents",
    "read:analytics",
    "execute:risk-assessment"
  ],
  "tier": "premium",
  "rate_limit": {
    "per_hour": 1000,
    "per_minute": 50,
    "per_second": 5
  },
  "session_id": "session-uuid-456"
}
```

### Token Claims Description

#### Standard Claims
- `iss` (Issuer): Token issuer identifier
- `sub` (Subject): User identifier
- `aud` (Audience): Intended recipient
- `exp` (Expiration): Token expiration timestamp
- `iat` (Issued At): Token issuance timestamp
- `nbf` (Not Before): Token not valid before timestamp

#### Custom Claims
- `tier`: User subscription tier (free, premium, enterprise, partner)
- `permissions`: Array of granted permissions
- `rate_limit`: Rate limiting configuration for the user
- `session_id`: Current session identifier
- `app_metadata`: Application-specific metadata
- `user_metadata`: User-specific metadata

## Authentication Flow

### 1. User Registration
```typescript
// POST /auth/v1/signup
interface SignupRequest {
  email: string;
  password: string;
  options?: {
    data?: {
      full_name?: string;
      company?: string;
    };
    email_confirm?: boolean;
  };
}

interface SignupResponse {
  user: {
    id: string;
    email: string;
    email_confirmed_at?: string;
    created_at: string;
    app_metadata: {
      tier: 'free';
      subscription_status: 'pending';
    };
    user_metadata: {
      full_name?: string;
    };
  };
  session?: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    token_type: 'bearer';
  };
}
```

### 2. User Login
```typescript
// POST /auth/v1/token?grant_type=password
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: 'bearer';
  user: {
    id: string;
    email: string;
    app_metadata: {
      tier: string;
      subscription_status: string;
    };
  };
}
```

### 3. Token Refresh
```typescript
// POST /auth/v1/token?grant_type=refresh_token
interface RefreshTokenRequest {
  refresh_token: string;
}

interface RefreshTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: 'bearer';
}
```

### 4. Logout
```typescript
// POST /auth/v1/logout
interface LogoutRequest {
  refresh_token?: string; // Optional, revokes specific token
}

interface LogoutResponse {
  message: string;
}
```

## JWT Middleware Implementation

### Supabase Edge Function Middleware
```typescript
interface JWTPayload {
  sub: string;
  email: string;
  tier: string;
  permissions: string[];
  rate_limit: {
    per_hour: number;
    per_minute: number;
    per_second: number;
  };
  exp: number;
  iat: number;
}

interface AuthContext {
  userId: string;
  email: string;
  tier: string;
  permissions: string[];
  rateLimit: {
    per_hour: number;
    per_minute: number;
    per_second: number;
  };
}

class JWTAuthMiddleware {
  private supabaseUrl: string;
  private serviceRoleKey: string;
  
  constructor(supabaseUrl: string, serviceRoleKey: string) {
    this.supabaseUrl = supabaseUrl;
    this.serviceRoleKey = serviceRoleKey;
  }
  
  async authenticate(request: Request): Promise<AuthContext> {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('AUTHENTICATION_ERROR: Missing or invalid Authorization header');
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    try {
      const payload = await this.verifyJWT(token);
      
      // Check token expiration
      if (payload.exp < Date.now() / 1000) {
        throw new Error('AUTHENTICATION_ERROR: Token expired');
      }
      
      return {
        userId: payload.sub,
        email: payload.email,
        tier: payload.app_metadata?.tier || 'free',
        permissions: payload.permissions || [],
        rateLimit: payload.rate_limit || {
          per_hour: 100,
          per_minute: 5,
          per_second: 1
        }
      };
    } catch (error) {
      throw new Error('AUTHENTICATION_ERROR: Invalid token');
    }
  }
  
  private async verifyJWT(token: string): Promise<JWTPayload> {
    // Use Supabase JWT verification
    const response = await fetch(`${this.supabaseUrl}/auth/v1/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'apikey': this.serviceRoleKey
      }
    });
    
    if (!response.ok) {
      throw new Error('Token verification failed');
    }
    
    const user = await response.json();
    
    // Extract JWT payload from user object
    // This depends on Supabase implementation details
    return user.jwt_payload as JWTPayload;
  }
}

// Usage in edge function
Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'false'
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    // Initialize authentication middleware
    const auth = new JWTAuthMiddleware(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );
    
    // Authenticate request
    const authContext = await auth.authenticate(req);
    
    // Process authenticated request
    const requestData = await req.json();
    const result = await processRequest(requestData, authContext);
    
    return new Response(JSON.stringify({ data: result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    const errorResponse = {
      error: {
        code: error.message.includes('AUTHENTICATION_ERROR') ? 'AUTHENTICATION_ERROR' : 'INTERNAL_ERROR',
        message: error.message,
        details: {
          timestamp: new Date().toISOString(),
          request_id: crypto.randomUUID()
        }
      }
    };

    return new Response(JSON.stringify(errorResponse), {
      status: error.message.includes('AUTHENTICATION_ERROR') ? 401 : 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
```

### FastAPI Authentication Middleware
```python
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from typing import List, Optional
import os

security = HTTPBearer()

class AuthContext(BaseModel):
    user_id: str
    email: str
    tier: str = "free"
    permissions: List[str] = []
    rate_limit: dict = {
        "per_hour": 100,
        "per_minute": 5,
        "per_second": 1
    }

class JWTConfig:
    secret_key = os.getenv("JWT_SECRET_KEY")
    algorithm = "RS256"
    issuer = "https://api.stockon.io/auth/v1/"
    audience = "stockon-api"

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> AuthContext:
    token = credentials.credentials
    
    try:
        payload = jwt.decode(
            token,
            JWTConfig.secret_key,
            algorithms=[JWTConfig.algorithm],
            audience=JWTConfig.audience,
            issuer=JWTConfig.issuer
        )
        
        user_id = payload.get("sub")
        email = payload.get("email")
        
        if user_id is None or email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload"
            )
        
        return AuthContext(
            user_id=user_id,
            email=email,
            tier=payload.get("app_metadata", {}).get("tier", "free"),
            permissions=payload.get("permissions", []),
            rate_limit=payload.get("rate_limit", {
                "per_hour": 100,
                "per_minute": 5,
                "per_second": 1
            })
        )
        
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

# Protected endpoint example
@app.post("/api/v1/risk/assess/simple")
async def simple_risk_assessment(
    request_data: SimpleProjectData,
    auth: AuthContext = Depends(verify_token)
):
    # Rate limiting check
    await check_rate_limit(auth.user_id, auth.rate_limit)
    
    # Process the request
    result = await perform_risk_assessment(request_data, auth)
    
    return {"data": result}
```

## Authorization System

### Permission System
```typescript
interface Permission {
  resource: string; // e.g., "agents", "analytics", "portfolio"
  action: string;   // e.g., "read", "write", "execute", "admin"
  scope?: string;   // e.g., "own", "all", "specific_agent_id"
}

const PERMISSIONS = {
  // Agent permissions
  'read:agents': { resource: 'agents', action: 'read' },
  'write:agents': { resource: 'agents', action: 'write' },
  'execute:risk-assessment': { resource: 'risk-assessment', action: 'execute' },
  'execute:financial-analysis': { resource: 'financial-analysis', action: 'execute' },
  'execute:smart-contract': { resource: 'smart-contract', action: 'execute' },
  
  // Marketplace permissions
  'read:marketplace': { resource: 'marketplace', action: 'read' },
  'write:marketplace': { resource: 'marketplace', action: 'write' },
  'purchase:agents': { resource: 'marketplace', action: 'purchase' },
  
  // Portfolio permissions
  'read:portfolio': { resource: 'portfolio', action: 'read' },
  'write:portfolio': { resource: 'portfolio', action: 'write' },
  'manage:investments': { resource: 'portfolio', action: 'manage' },
  
  // Admin permissions
  'admin:users': { resource: 'users', action: 'admin' },
  'admin:agents': { resource: 'agents', action: 'admin' },
  'admin:system': { resource: 'system', action: 'admin' }
};

class AuthorizationService {
  async checkPermission(
    auth: AuthContext,
    requiredPermission: Permission
  ): Promise<boolean> {
    // Check if user has the required permission
    const hasPermission = auth.permissions.some(perm => {
      const permConfig = PERMISSIONS[perm];
      return permConfig &&
             permConfig.resource === requiredPermission.resource &&
             permConfig.action === requiredPermission.action &&
             (!requiredPermission.scope || permConfig.scope === requiredPermission.scope);
    });
    
    if (!hasPermission) {
      throw new Error(`AUTHORIZATION_ERROR: Missing required permission: ${requiredPermission.resource}:${requiredPermission.action}`);
    }
    
    return true;
  }
  
  async checkResourceAccess(
    auth: AuthContext,
    resourceId: string,
    resourceOwner: string
  ): Promise<boolean> {
    // Users can always access their own resources
    if (auth.userId === resourceOwner) {
      return true;
    }
    
    // Check if user has admin permissions
    const hasAdminPermission = auth.permissions.includes('admin:system') ||
                               auth.permissions.includes(`admin:${resourceId.split(':')[0]}`);
    
    return hasAdminPermission;
  }
}
```

### Tier-Based Access Control
```typescript
interface TierConfig {
  name: string;
  permissions: string[];
  rate_limits: {
    per_hour: number;
    per_minute: number;
    per_second: number;
  };
  features: string[];
  agent_access: string[];
}

const TIER_CONFIGS: Record<string, TierConfig> = {
  free: {
    name: 'Free',
    permissions: ['read:agents', 'execute:risk-assessment', 'read:marketplace'],
    rate_limits: {
      per_hour: 100,
      per_minute: 5,
      per_second: 1
    },
    features: ['basic_analytics', 'community_support'],
    agent_access: ['agent-13-risk-score', 'agent-1-project-validator']
  },
  premium: {
    name: 'Premium',
    permissions: [
      'read:agents', 'write:agents', 'execute:risk-assessment',
      'execute:financial-analysis', 'execute:smart-contract',
      'read:marketplace', 'write:marketplace', 'purchase:agents',
      'read:portfolio', 'write:portfolio'
    ],
    rate_limits: {
      per_hour: 1000,
      per_minute: 50,
      per_second: 5
    },
    features: ['advanced_analytics', 'priority_support', 'custom_agents'],
    agent_access: [
      'agent-13-risk-score', 'agent-1-project-validator', 'agent-72-financial-analyzer',
      'agent-2-smart-contract', 'agent-14-marketplace', 'agent-16-investment-advisor'
    ]
  },
  enterprise: {
    name: 'Enterprise',
    permissions: [
      'read:agents', 'write:agents', 'execute:risk-assessment',
      'execute:financial-analysis', 'execute:smart-contract',
      'read:marketplace', 'write:marketplace', 'purchase:agents',
      'read:portfolio', 'write:portfolio', 'manage:investments',
      'admin:users', 'admin:agents'
    ],
    rate_limits: {
      per_hour: 10000,
      per_minute: 500,
      per_second: 20
    },
    features: ['enterprise_analytics', 'dedicated_support', 'white_label', 'api_access'],
    agent_access: ['*'] // All agents
  }
};

class TierAccessControl {
  async checkAgentAccess(auth: AuthContext, agentId: string): Promise<boolean> {
    const tierConfig = TIER_CONFIGS[auth.tier];
    
    if (!tierConfig) {
      return false;
    }
    
    // Check if agent is in allowed list
    return tierConfig.agent_access.includes('*') || 
           tierConfig.agent_access.includes(agentId);
  }
  
  async checkFeatureAccess(auth: AuthContext, feature: string): Promise<boolean> {
    const tierConfig = TIER_CONFIGS[auth.tier];
    
    return tierConfig?.features.includes(feature) || false;
  }
}
```

## Security Best Practices

### Token Security
1. **Secure Storage**
   - Store tokens in HttpOnly cookies for web
   - Use secure local storage for mobile apps
   - Never store tokens in URLs or logs

2. **Token Expiration**
   - Access tokens: 1 hour expiration
   - Refresh tokens: 30 days expiration
   - Implement token rotation

3. **Token Revocation**
   ```typescript
   interface TokenBlacklist {
     token_id: string;
     user_id: string;
     revoked_at: Date;
     reason: string;
   }
   
   class TokenBlacklistService {
     async blacklistToken(tokenId: string, userId: string, reason: string): Promise<void> {
       // Store in Redis for fast lookup
       await this.redis.setex(
         `blacklist:${tokenId}`,
         86400 * 30, // 30 days
         JSON.stringify({ userId, reason, revokedAt: new Date() })
       );
     }
     
     async isTokenBlacklisted(tokenId: string): Promise<boolean> {
       return await this.redis.exists(`blacklist:${tokenId}`) === 1;
     }
   }
   ```

### Request Security
1. **HTTPS Enforcement**
   ```typescript
   const securityHeaders = {
     'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
     'X-Content-Type-Options': 'nosniff',
     'X-Frame-Options': 'DENY',
     'X-XSS-Protection': '1; mode=block',
     'Content-Security-Policy': "default-src 'self'",
     'Referrer-Policy': 'strict-origin-when-cross-origin'
   };
   ```

2. **CORS Configuration**
   ```typescript
   const corsConfig = {
     origin: process.env.ALLOWED_ORIGINS?.split(',') || ['https://stockon.io'],
     credentials: true,
     methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
     allowedHeaders: [
       'Authorization',
       'Content-Type',
       'X-Requested-With',
       'X-API-Version'
     ],
     exposedHeaders: [
       'X-RateLimit-Limit',
       'X-RateLimit-Remaining',
       'X-RateLimit-Reset'
     ]
   };
   ```

3. **Input Validation**
   ```typescript
   class InputValidator {
     static validateEmail(email: string): boolean {
       const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
       return emailRegex.test(email);
     }
     
     static sanitizeString(input: string, maxLength: number = 1000): string {
       return input
         .trim()
         .substring(0, maxLength)
         .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
     }
     
     static validateUUID(uuid: string): boolean {
       const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
       return uuidRegex.test(uuid);
     }
   }
   ```

### Session Management
```typescript
class SessionManager {
  async createSession(userId: string, metadata: any): Promise<string> {
    const sessionId = crypto.randomUUID();
    const sessionData = {
      userId,
      createdAt: new Date(),
      metadata,
      lastActivity: new Date(),
      ipAddress: metadata.ipAddress,
      userAgent: metadata.userAgent
    };
    
    // Store session in Redis with TTL
    await this.redis.setex(
      `session:${sessionId}`,
      86400, // 24 hours
      JSON.stringify(sessionData)
    );
    
    return sessionId;
  }
  
  async validateSession(sessionId: string): Promise<SessionData | null> {
    const sessionData = await this.redis.get(`session:${sessionId}`);
    
    if (!sessionData) {
      return null;
    }
    
    const session = JSON.parse(sessionData);
    
    // Check if session is expired (24 hours)
    const sessionAge = Date.now() - new Date(session.lastActivity).getTime();
    if (sessionAge > 86400000) {
      await this.redis.del(`session:${sessionId}`);
      return null;
    }
    
    // Update last activity
    session.lastActivity = new Date();
    await this.redis.setex(
      `session:${sessionId}`,
      86400,
      JSON.stringify(session)
    );
    
    return session;
  }
  
  async revokeSession(sessionId: string): Promise<void> {
    await this.redis.del(`session:${sessionId}`);
  }
  
  async revokeAllUserSessions(userId: string): Promise<void> {
    // Get all sessions for user
    const sessions = await this.redis.keys(`session:*`);
    
    for (const sessionKey of sessions) {
      const sessionData = await this.redis.get(sessionKey);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        if (session.userId === userId) {
          await this.redis.del(sessionKey);
        }
      }
    }
  }
}
```

## Multi-Factor Authentication (MFA)

### TOTP Implementation
```typescript
import * as speakeasy from 'speakeasy';

class MFAService {
  async generateSecret(userEmail: string): Promise<string> {
    const secret = speakeasy.generateSecret({
      name: `Stockon AI (${userEmail})`,
      issuer: 'Stockon AI Platform',
      length: 32
    });
    
    return secret.base32;
  }
  
  async verifyTOTP(token: string, secret: string): Promise<boolean> {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2 // Allow 2 time steps (60 seconds) variance
    });
  }
  
  async enableMFA(userId: string, secret: string): Promise<void> {
    await this.db.users.update(userId, {
      mfa_enabled: true,
      mfa_secret: secret,
      mfa_enabled_at: new Date()
    });
  }
}
```

### SMS-based MFA
```typescript
class SMSMFA {
  async sendOTP(phoneNumber: string): Promise<string> {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP with 5-minute expiration
    await this.redis.setex(
      `otp:${phoneNumber}`,
      300, // 5 minutes
      otp
    );
    
    // Send SMS (implement with your SMS provider)
    await this.smsProvider.sendSMS(phoneNumber, `Your Stockon AI verification code is: ${otp}`);
    
    return otp; // Only for development - don't return in production
  }
  
  async verifyOTP(phoneNumber: string, providedOTP: string): Promise<boolean> {
    const storedOTP = await this.redis.get(`otp:${phoneNumber}`);
    
    if (!storedOTP || storedOTP !== providedOTP) {
      return false;
    }
    
    // Delete OTP after successful verification
    await this.redis.del(`otp:${phoneNumber}`);
    
    return true;
  }
}
```

## Integration Examples

### Frontend Integration (React)
```typescript
import axios from 'axios';

class APIAuthService {
  private baseURL: string;
  private tokenStorageKey = 'stockon_auth_token';
  
  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }
  
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await axios.post(`${this.baseURL}/auth/v1/token?grant_type=password`, {
      email,
      password
    });
    
    const { access_token, refresh_token, user } = response.data;
    
    // Store tokens securely
    localStorage.setItem(this.tokenStorageKey, access_token);
    sessionStorage.setItem('stockon_refresh_token', refresh_token);
    
    return { access_token, user };
  }
  
  async refreshToken(): Promise<string | null> {
    const refreshToken = sessionStorage.getItem('stockon_refresh_token');
    
    if (!refreshToken) {
      return null;
    }
    
    try {
      const response = await axios.post(
        `${this.baseURL}/auth/v1/token?grant_type=refresh_token`,
        { refresh_token: refreshToken }
      );
      
      const { access_token } = response.data;
      localStorage.setItem(this.tokenStorageKey, access_token);
      
      return access_token;
    } catch (error) {
      // Refresh failed, redirect to login
      this.logout();
      return null;
    }
  }
  
  logout(): void {
    localStorage.removeItem(this.tokenStorageKey);
    sessionStorage.removeItem('stockon_refresh_token');
    window.location.href = '/login';
  }
  
  getAuthHeader(): string | null {
    const token = localStorage.getItem(this.tokenStorageKey);
    return token ? `Bearer ${token}` : null;
  }
  
  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.tokenStorageKey);
  }
}

// Axios interceptor for automatic token refresh
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const authService = new APIAuthService('http://localhost:54321');
      const newToken = await authService.refreshToken();
      
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axios(originalRequest);
      }
    }
    
    return Promise.reject(error);
  }
);
```

### Python Integration
```python
import jwt
import requests
from typing import Optional, Dict, Any

class StockonAuthClient:
    def __init__(self, base_url: str, api_key: str):
        self.base_url = base_url
        self.api_key = api_key
        self.access_token: Optional[str] = None
        self.refresh_token: Optional[str] = None
    
    def login(self, email: str, password: str) -> Dict[str, Any]:
        response = requests.post(
            f"{self.base_url}/auth/v1/token?grant_type=password",
            json={"email": email, "password": password},
            headers={"apikey": self.api_key}
        )
        response.raise_for_status()
        
        data = response.json()
        self.access_token = data["access_token"]
        self.refresh_token = data["refresh_token"]
        
        return data
    
    def refresh_access_token(self) -> str:
        if not self.refresh_token:
            raise ValueError("No refresh token available")
        
        response = requests.post(
            f"{self.base_url}/auth/v1/token?grant_type=refresh_token",
            json={"refresh_token": self.refresh_token},
            headers={"apikey": self.api_key}
        )
        response.raise_for_status()
        
        data = response.json()
        self.access_token = data["access_token"]
        
        return self.access_token
    
    def make_authenticated_request(self, method: str, endpoint: str, **kwargs) -> requests.Response:
        headers = kwargs.get("headers", {})
        headers["Authorization"] = f"Bearer {self.access_token}"
        kwargs["headers"] = headers
        
        response = requests.request(method, f"{self.base_url}{endpoint}", **kwargs)
        
        if response.status_code == 401:
            # Try to refresh token
            self.refresh_access_token()
            headers["Authorization"] = f"Bearer {self.access_token}"
            kwargs["headers"] = headers
            response = requests.request(method, f"{self.base_url}{endpoint}", **kwargs)
        
        return response
    
    def decode_token(self, token: Optional[str] = None) -> Dict[str, Any]:
        token = token or self.access_token
        if not token:
            raise ValueError("No token available")
        
        return jwt.decode(token, options={"verify_signature": False})
```

## Testing Authentication

### Unit Tests
```typescript
describe('Authentication', () => {
  describe('JWT Middleware', () => {
    test('should authenticate valid token', async () => {
      const token = generateValidJWT();
      const request = new Request('http://localhost', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const auth = await middleware.authenticate(request);
      
      expect(auth.userId).toBe('user-123');
      expect(auth.tier).toBe('premium');
    });
    
    test('should reject expired token', async () => {
      const token = generateExpiredJWT();
      const request = new Request('http://localhost', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      await expect(middleware.authenticate(request)).rejects.toThrow('Token expired');
    });
    
    test('should reject invalid token', async () => {
      const token = 'invalid.token.here';
      const request = new Request('http://localhost', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      await expect(middleware.authenticate(request)).rejects.toThrow('Invalid token');
    });
  });
  
  describe('Authorization', () => {
    test('should allow access with correct permission', async () => {
      const auth = createAuthContext({
        permissions: ['execute:risk-assessment']
      });
      
      const permission = { resource: 'risk-assessment', action: 'execute' };
      await expect(authService.checkPermission(auth, permission)).resolves.toBe(true);
    });
    
    test('should deny access without permission', async () => {
      const auth = createAuthContext({
        permissions: ['read:agents']
      });
      
      const permission = { resource: 'risk-assessment', action: 'execute' };
      await expect(authService.checkPermission(auth, permission)).rejects.toThrow();
    });
  });
});
```

### Integration Tests
```typescript
describe('Authentication Integration', () => {
  test('should authenticate and process request', async () => {
    const { accessToken } = await authenticateUser();
    
    const response = await fetch('/functions/v1/agent-13-risk-score', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testRiskData)
    });
    
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data).toBeDefined();
  });
  
  test('should return 401 for missing token', async () => {
    const response = await fetch('/functions/v1/agent-13-risk-score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testRiskData)
    });
    
    expect(response.status).toBe(401);
    const error = await response.json();
    expect(error.error.code).toBe('AUTHENTICATION_ERROR');
  });
});
```

## Monitoring and Auditing

### Authentication Events Tracking
```typescript
interface AuthEvent {
  event_type: 'login' | 'logout' | 'token_refresh' | 'failed_login' | 'password_reset';
  user_id?: string;
  ip_address: string;
  user_agent: string;
  timestamp: Date;
  success: boolean;
  failure_reason?: string;
  metadata?: Record<string, any>;
}

class AuthEventLogger {
  async logEvent(event: AuthEvent): Promise<void> {
    // Log to database for auditing
    await this.db.auth_events.insert(event);
    
    // Send to monitoring system
    await this.monitoring.trackEvent('auth_event', event);
    
    // Alert on suspicious activity
    if (event.event_type === 'failed_login' && this.isSuspiciousActivity(event)) {
      await this.security.alert('suspicious_login_attempts', event);
    }
  }
  
  private isSuspiciousActivity(event: AuthEvent): boolean {
    // Check for multiple failed attempts from same IP
    // Check for attempts from unusual locations
    // Check for brute force patterns
    return false; // Implementation depends on security requirements
  }
}
```

This comprehensive authentication and authorization setup provides a secure, scalable foundation for the Stockon AI Agent Platform API, with proper JWT handling, role-based permissions, rate limiting, and monitoring capabilities.