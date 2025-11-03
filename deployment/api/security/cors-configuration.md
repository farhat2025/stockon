# CORS Configuration Guidelines
# Comprehensive Cross-Origin Resource Sharing setup for the Stockon AI Agent Platform

## CORS Overview

### What is CORS?
Cross-Origin Resource Sharing (CORS) is a security feature that allows or restricts web applications running at one origin (domain) to access resources from a different origin. This is essential for:
- **API Security**: Prevent unauthorized cross-origin requests
- **Browser Compatibility**: Ensure proper browser behavior
- **Development Flexibility**: Allow legitimate cross-origin requests
- **Production Security**: Restrict access to trusted domains only

### CORS in the Stockon API
Our CORS implementation provides:
- **Granular control** over allowed origins
- **Dynamic origin validation** for multi-environment setups
- **Credentials handling** for authenticated requests
- **Security headers** for enhanced protection
- **Error handling** for invalid CORS requests

## CORS Headers Reference

### Standard CORS Headers
```http
# Request Headers (Client → Server)
Origin: https://app.stockon.io
Access-Control-Request-Method: POST
Access-Control-Request-Headers: authorization, content-type
Access-Control-Max-Age: 86400

# Response Headers (Server → Client)
Access-Control-Allow-Origin: https://app.stockon.io
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: authorization, content-type, x-client-info, apikey
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 86400
Access-Control-Expose-Headers: x-ratelimit-limit, x-ratelimit-remaining, x-ratelimit-reset
Vary: Origin
```

### Custom Security Headers
```http
# Additional security headers for CORS
Access-Control-Allow-Private-Network: false
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: cross-origin
```

## Environment-Specific CORS Configuration

### Development Environment
```typescript
const developmentCorsConfig = {
  origin: [
    'http://localhost:3000',    // React dev server
    'http://localhost:3001',    // Alternative React port
    'http://localhost:5173',    // Vite dev server
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    'http://localhost:8000',    // Python backend
    'http://localhost:54321',   // Supabase local
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Authorization',
    'Content-Type',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
    'X-API-Version',
    'X-Client-Info'
  ],
  exposedHeaders: [
    'X-RateLimit-Limit',
    'X-RateLimit-Remaining',
    'X-RateLimit-Reset',
    'X-Request-ID',
    'X-API-Version'
  ],
  maxAge: 86400 // 24 hours
};
```

### Staging Environment
```typescript
const stagingCorsConfig = {
  origin: [
    'https://staging.stockon.io',
    'https://staging-app.stockon.io',
    'https://staging-docs.stockon.io'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Authorization',
    'Content-Type',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
    'X-API-Version'
  ],
  exposedHeaders: [
    'X-RateLimit-Limit',
    'X-RateLimit-Remaining',
    'X-RateLimit-Reset',
    'X-Request-ID',
    'X-API-Version'
  ]
};
```

### Production Environment
```typescript
const productionCorsConfig = {
  origin: [
    'https://app.stockon.io',
    'https://www.stockon.io',
    'https://stockon.io',
    'https://docs.stockon.io',
    'https://marketplace.stockon.io',
    'https://analytics.stockon.io'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Authorization',
    'Content-Type',
    'Accept',
    'Origin',
    'X-API-Version'
  ],
  exposedHeaders: [
    'X-RateLimit-Limit',
    'X-RateLimit-Remaining',
    'X-RateLimit-Reset',
    'X-Request-ID',
    'X-API-Version'
  ],
  // More restrictive for production
  validateOrigin: (origin: string) => {
    return productionCorsConfig.origin.includes(origin);
  }
};
```

## Implementation Patterns

### Supabase Edge Function CORS
```typescript
interface CorsConfig {
  allowedOrigins: string[];
  allowedMethods: string[];
  allowedHeaders: string[];
  exposedHeaders: string[];
  credentials: boolean;
  maxAge: number;
}

class CorsHandler {
  private config: CorsConfig;
  
  constructor(config: CorsConfig) {
    this.config = config;
  }
  
  createCorsHeaders(request: Request): Record<string, string> {
    const origin = request.headers.get('Origin');
    const isAllowedOrigin = this.isOriginAllowed(origin);
    
    const headers: Record<string, string> = {
      'Access-Control-Allow-Methods': this.config.allowedMethods.join(', '),
      'Access-Control-Allow-Headers': this.config.allowedHeaders.join(', '),
      'Access-Control-Expose-Headers': this.config.exposedHeaders.join(', '),
      'Access-Control-Max-Age': this.config.maxAge.toString(),
      'Access-Control-Allow-Credentials': this.config.credentials.toString(),
      'Access-Control-Allow-Private-Network': 'false'
    };
    
    // Set Allow-Origin header
    if (isAllowedOrigin && origin) {
      headers['Access-Control-Allow-Origin'] = origin;
      
      // Add Vary header for proper caching
      headers['Vary'] = 'Origin';
    } else if (this.config.credentials) {
      // When credentials are allowed, we can't use '*'
      headers['Access-Control-Allow-Origin'] = 'null';
    } else {
      headers['Access-Control-Allow-Origin'] = '*';
    }
    
    // Add security headers
    headers['Cross-Origin-Embedder-Policy'] = 'require-corp';
    headers['Cross-Origin-Opener-Policy'] = 'same-origin';
    headers['Cross-Origin-Resource-Policy'] = 'cross-origin';
    
    return headers;
  }
  
  isOriginAllowed(origin: string | null): boolean {
    if (!origin) return false;
    
    // Check exact match
    if (this.config.allowedOrigins.includes(origin)) {
      return true;
    }
    
    // Check wildcard patterns
    return this.config.allowedOrigins.some(pattern => {
      if (pattern === '*') return true;
      if (pattern.startsWith('*.') && origin.endsWith(pattern.substring(1))) {
        return true;
      }
      return false;
    });
  }
  
  handlePreflightRequest(request: Request): Response {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: this.createCorsHeaders(request)
      });
    }
    
    return new Response(null, { status: 405 });
  }
  
  addCorsHeaders(response: Response, request: Request): Response {
    const corsHeaders = this.createCorsHeaders(request);
    const responseHeaders = new Headers(response.headers);
    
    // Merge CORS headers with response headers
    Object.entries(corsHeaders).forEach(([key, value]) => {
      responseHeaders.set(key, value);
    });
    
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders
    });
  }
}

// Usage in edge function
const corsConfig = getCorsConfigForEnvironment();
const corsHandler = new CorsHandler(corsConfig);

Deno.serve(async (req) => {
  const corsHeaders = corsHandler.createCorsHeaders(req);
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return corsHandler.handlePreflightRequest(req);
  }
  
  try {
    // Process the request
    const result = await processRequest(req);
    
    // Add CORS headers to response
    return corsHandler.addCorsHeaders(
      new Response(JSON.stringify({ data: result }), {
        headers: { 'Content-Type': 'application/json' }
      }),
      req
    );
    
  } catch (error) {
    const errorResponse = new Response(JSON.stringify({
      error: {
        code: 'CORS_ERROR',
        message: error.message
      }
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
    
    return corsHandler.addCorsHeaders(errorResponse, req);
  }
});

function getCorsConfigForEnvironment(): CorsConfig {
  const environment = Deno.env.get('ENVIRONMENT') || 'development';
  
  switch (environment) {
    case 'production':
      return productionCorsConfig;
    case 'staging':
      return stagingCorsConfig;
    default:
      return developmentCorsConfig;
  }
}
```

### FastAPI CORS Middleware
```python
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
import os

# Environment-specific CORS configurations
CORS_CONFIGS = {
    'development': {
        'allow_origins': [
            'http://localhost:3000',
            'http://localhost:5173',
            'http://127.0.0.1:3000',
        ],
        'allow_credentials': True,
        'allow_methods': ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        'allow_headers': [
            'Authorization',
            'Content-Type',
            'X-Requested-With',
            'Accept',
            'Origin',
        ],
        'expose_headers': [
            'X-RateLimit-Limit',
            'X-RateLimit-Remaining',
            'X-RateLimit-Reset',
            'X-Request-ID',
        ]
    },
    'production': {
        'allow_origins': [
            'https://app.stockon.io',
            'https://www.stockon.io',
            'https://stockon.io',
        ],
        'allow_credentials': True,
        'allow_methods': ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        'allow_headers': ['Authorization', 'Content-Type', 'Accept', 'Origin'],
        'expose_headers': [
            'X-RateLimit-Limit',
            'X-RateLimit-Remaining',
            'X-RateLimit-Reset',
            'X-Request-ID',
        ]
    }
}

def create_app() -> FastAPI:
    app = FastAPI(title="Stockon AI API")
    
    # Get environment
    environment = os.getenv('ENVIRONMENT', 'development')
    cors_config = CORS_CONFIGS.get(environment, CORS_CONFIGS['development'])
    
    # Add CORS middleware
    app.add_middleware(
        CORSMiddleware,
        **cors_config,
        add_special_headers=True,
        allow_origin_regex=None  # Set to regex pattern if needed
    )
    
    @app.middleware("http")
    async def add_security_headers(request: Request, call_next):
        response = await call_next(request)
        
        # Add additional security headers
        response.headers["Cross-Origin-Embedder-Policy"] = "require-corp"
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        response.headers["Cross-Origin-Resource-Policy"] = "cross-origin"
        
        # Add request ID for tracking
        request_id = getattr(request.state, 'request_id', None)
        if request_id:
            response.headers["X-Request-ID"] = request_id
        
        return response
    
    @app.middleware("http")
    async def custom_cors_headers(request: Request, call_next):
        # Handle preflight requests manually if needed
        if request.method == "OPTIONS":
            response = Response()
            response.headers["Access-Control-Allow-Methods"] = ", ".join(cors_config['allow_methods'])
            response.headers["Access-Control-Allow-Headers"] = ", ".join(cors_config['allow_headers'])
            response.headers["Access-Control-Max-Age"] = "86400"
            response.headers["Access-Control-Allow-Credentials"] = "true"
            return response
        
        response = await call_next(request)
        return response
    
    return app

app = create_app()
```

### Nginx CORS Configuration
```nginx
# Nginx CORS configuration for reverse proxy
server {
    listen 443 ssl http2;
    server_name api.stockon.io;
    
    # CORS preflight handling
    location / {
        if ($request_method = 'OPTIONS') {
            # Preflight request
            add_header 'Access-Control-Allow-Origin' $cors_origin always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type, Accept, Origin' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Access-Control-Max-Age' '86400' always;
            add_header 'Access-Control-Expose-Headers' 'X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset' always;
            add_header 'Content-Length' '0' always;
            add_header 'Content-Type' 'text/plain charset=UTF-8' always;
            return 204;
        }
        
        # Set CORS origin based on request
        set $cors_origin '';
        if ($http_origin ~* "^https://(.+\.)?stockon\.io$") {
            set $cors_origin $http_origin;
        }
        
        # Proxy to backend
        proxy_pass http://localhost:54321;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Add CORS headers to response
        add_header 'Access-Control-Allow-Origin' $cors_origin always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
        add_header 'Access-Control-Expose-Headers' 'X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset' always;
        
        # Security headers
        add_header 'Cross-Origin-Embedder-Policy' 'require-corp' always;
        add_header 'Cross-Origin-Opener-Policy' 'same-origin' always;
        add_header 'Cross-Origin-Resource-Policy' 'cross-origin' always;
        add_header 'X-Content-Type-Options' 'nosniff' always;
        add_header 'X-Frame-Options' 'DENY' always;
        add_header 'X-XSS-Protection' '1; mode=block' always;
    }
    
    # Health check endpoint (more permissive CORS)
    location /health {
        add_header 'Access-Control-Allow-Origin' '*' always;
        add_header 'Access-Control-Allow-Methods' 'GET, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Origin, Content-Type, Accept' always;
        add_header 'Access-Control-Max-Age' '86400' always;
        
        proxy_pass http://localhost:54321/health;
    }
}
```

## Dynamic Origin Validation

### Dynamic CORS Handler
```typescript
class DynamicCorsHandler {
  private environment: string;
  private allowedOrigins: Map<string, OriginConfig> = new Map();
  
  constructor(environment: string) {
    this.environment = environment;
    this.initializeOrigins();
  }
  
  private initializeOrigins(): void {
    // Load from environment variables or configuration
    const origins = this.loadOriginsFromConfig();
    
    origins.forEach(origin => {
      this.allowedOrigins.set(origin.domain, {
        domain: origin.domain,
        environments: origin.environments,
        subdomains: origin.subdomains || [],
        rateLimit: origin.rateLimit || 'standard'
      });
    });
  }
  
  private loadOriginsFromConfig(): OriginConfig[] {
    // This would load from a configuration service or environment variables
    return [
      {
        domain: 'stockon.io',
        environments: ['production', 'staging'],
        subdomains: ['app', 'www', 'docs', 'marketplace'],
        rateLimit: 'premium'
      },
      {
        domain: 'localhost',
        environments: ['development'],
        subdomains: [],
        rateLimit: 'development'
      }
    ];
  }
  
  validateOrigin(origin: string | null): OriginValidation {
    if (!origin) {
      return { allowed: false, reason: 'No origin provided' };
    }
    
    try {
      const url = new URL(origin);
      const hostname = url.hostname;
      const isHttps = url.protocol === 'https:';
      
      // Check if origin matches any configured origin
      for (const [domain, config] of this.allowedOrigins) {
        if (this.matchesOrigin(hostname, domain, config)) {
          // Additional security checks
          if (this.environment === 'production' && !isHttps) {
            return { allowed: false, reason: 'HTTPS required in production' };
          }
          
          if (!config.environments.includes(this.environment)) {
            return { 
              allowed: false, 
              reason: `Origin not allowed in ${this.environment}` 
            };
          }
          
          return { 
            allowed: true, 
            rateLimit: config.rateLimit,
            origin: origin 
          };
        }
      }
      
      return { allowed: false, reason: 'Origin not in allowlist' };
      
    } catch (error) {
      return { allowed: false, reason: 'Invalid origin format' };
    }
  }
  
  private matchesOrigin(
    hostname: string, 
    domain: string, 
    config: OriginConfig
  ): boolean {
    // Exact match
    if (hostname === domain) {
      return true;
    }
    
    // Subdomain match
    if (config.subdomains.length > 0) {
      for (const subdomain of config.subdomains) {
        if (hostname === `${subdomain}.${domain}`) {
          return true;
        }
      }
    }
    
    // Wildcard subdomain match
    if (hostname.endsWith(`.${domain}`) && domain !== 'localhost') {
      return true;
    }
    
    return false;
  }
  
  createSecurityHeaders(origin: string | null): Record<string, string> {
    const validation = this.validateOrigin(origin);
    
    return {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': validation.allowed ? 'SAMEORIGIN' : 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
    };
  }
}

interface OriginConfig {
  domain: string;
  environments: string[];
  subdomains: string[];
  rateLimit: string;
}

interface OriginValidation {
  allowed: boolean;
  reason?: string;
  rateLimit?: string;
  origin?: string;
}
```

## Client-Side CORS Handling

### JavaScript/TypeScript Client
```typescript
class APIClient {
  private baseURL: string;
  private corsHandler: ClientCorsHandler;
  
  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.corsHandler = new ClientCorsHandler();
  }
  
  async makeRequest(
    endpoint: string, 
    options: RequestOptions = {}
  ): Promise<APIResponse> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Handle preflight request for complex requests
    if (this.needsPreflight(options)) {
      await this.handlePreflight(url, options);
    }
    
    try {
      const response = await fetch(url, {
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
        credentials: 'include' // Include cookies/credentials
      });
      
      // Check CORS response headers
      this.corsHandler.validateResponse(response);
      
      if (!response.ok) {
        throw new APIError(response.status, await response.json());
      }
      
      return await response.json();
      
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('CORS')) {
        throw new CORSError('CORS policy blocked the request');
      }
      throw error;
    }
  }
  
  private async handlePreflight(url: string, options: RequestOptions): Promise<void> {
    const preflightHeaders = {
      'Origin': window.location.origin,
      'Access-Control-Request-Method': options.method || 'GET',
      'Access-Control-Request-Headers': this.getRequestHeaders(options)
    };
    
    const response = await fetch(url, {
      method: 'OPTIONS',
      headers: preflightHeaders
    });
    
    if (!response.ok) {
      throw new CORSError('Preflight request failed');
    }
  }
  
  private needsPreflight(options: RequestOptions): boolean {
    return !this.corsHandler.isSimpleRequest(options);
  }
  
  private getRequestHeaders(options: RequestOptions): string {
    const headers = ['Content-Type', ...Object.keys(options.headers || {})];
    return headers.join(', ');
  }
}

class ClientCorsHandler {
  isSimpleRequest(options: RequestOptions): boolean {
    const method = (options.method || 'GET').toUpperCase();
    const contentType = options.headers?.['Content-Type'] || 'application/json';
    
    // Simple requests are GET, HEAD, POST with specific content types
    return (
      (method === 'GET' || method === 'HEAD') ||
      (method === 'POST' && ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'].includes(contentType))
    ) && !this.hasCustomHeaders(options.headers);
  }
  
  private hasCustomHeaders(headers?: Record<string, string>): boolean {
    if (!headers) return false;
    
    const forbiddenHeaders = [
      'accept-charset',
      'accept-encoding',
      'access-control-request-headers',
      'access-control-request-method',
      'connection',
      'content-length',
      'cookie',
      'cookie2',
      'date',
      'dnt',
      'expect',
      'host',
      'keep-alive',
      'origin',
      'referer',
      'te',
      'trailer',
      'transfer-encoding',
      'upgrade',
      'via'
    ];
    
    return Object.keys(headers).some(header => 
      forbiddenHeaders.includes(header.toLowerCase())
    );
  }
  
  validateResponse(response: Response): void {
    // Check if response was blocked by CORS
    if (response.status === 0) {
      throw new CORSError('Request blocked by CORS policy');
    }
    
    // Validate CORS headers
    const corsOrigin = response.headers.get('Access-Control-Allow-Origin');
    const actualOrigin = window.location.origin;
    
    if (corsOrigin && corsOrigin !== actualOrigin && corsOrigin !== '*') {
      throw new CORSError('CORS origin mismatch');
    }
  }
}

// Usage example
const apiClient = new APIClient('https://api.stockon.io/v1');

// This will trigger a preflight request due to custom headers
const result = await apiClient.makeRequest('/agent-13-risk-score', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer token',
    'X-Custom-Header': 'value'
  },
  body: {
    idea_text: 'Test idea',
    target_industry: 'FINTECH'
  }
});
```

### React Query CORS Configuration
```typescript
import { QueryClient } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry CORS errors
        if (error instanceof CORSError) {
          return false;
        }
        return failureCount < 3;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});

// Custom fetch function with CORS handling
const customFetch = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, {
    ...options,
    credentials: 'include', // Important for CORS with credentials
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new APIError(response.status, error);
  }
  
  return response.json();
};

// API hooks with CORS-aware configuration
export const useRiskAssessment = () => {
  return useMutation({
    mutationFn: (data: RiskAssessmentRequest) =>
      customFetch('/api/v1/agent-13-risk-score', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onError: (error) => {
      if (error instanceof CORSError) {
        console.error('CORS error - check origin configuration');
      }
    },
  });
};
```

## CORS Security Best Practices

### Security Checklist
```markdown
## CORS Security Checklist

### ✅ Configuration Security
- [ ] Use specific origins instead of wildcards in production
- [ ] Validate origins server-side, not client-side
- [ ] Use HTTPS for all production origins
- [ ] Set appropriate CORS headers for all responses
- [ ] Configure Vary header for proper caching

### ✅ Preflight Handling
- [ ] Handle OPTIONS requests properly
- [ ] Cache preflight responses appropriately
- [ ] Validate preflight requests
- [ ] Set Access-Control-Max-Age appropriately

### ✅ Credentials Handling
- [ ] Only allow credentials when necessary
- [ ] Never use wildcard (*) with credentials in production
- [ ] Validate cookie domains and paths
- [ ] Implement proper session management

### ✅ Request Validation
- [ ] Validate all incoming requests
- [ ] Check Origin header on all requests
- [ ] Implement rate limiting per origin
- [ ] Monitor CORS violations

### ✅ Security Headers
- [ ] Set Content-Security-Policy
- [ ] Configure X-Frame-Options
- [ ] Set X-Content-Type-Options
- [ ] Implement HTTPS enforcement
- [ ] Add HSTS headers

### ✅ Error Handling
- [ ] Provide meaningful CORS error messages
- [ ] Log CORS violations for security monitoring
- [ ] Implement proper fallback handling
- [ ] Avoid exposing sensitive information in errors
```

### Monitoring CORS Violations
```typescript
class CORSViolationMonitor {
  async trackViolation(violation: CORSViolation): Promise<void> {
    // Log violation
    console.warn('CORS violation detected:', violation);
    
    // Store in database
    await this.database.insert('cors_violations', {
      timestamp: new Date(),
      origin: violation.origin,
      target_origin: violation.targetOrigin,
      method: violation.method,
      path: violation.path,
      user_agent: violation.userAgent,
      ip_address: violation.ipAddress,
      severity: violation.severity
    });
    
    // Alert on high-severity violations
    if (violation.severity === 'high') {
      await this.alerting.sendAlert({
        type: 'cors_violation',
        message: `High-severity CORS violation from ${violation.origin}`,
        data: violation
      });
    }
  }
  
  generateCORSReport(): Promise<CORSReport> {
    return this.database.query(`
      SELECT 
        origin,
        COUNT(*) as violation_count,
        MAX(timestamp) as last_violation,
        severity
      FROM cors_violations 
      WHERE timestamp > NOW() - INTERVAL '24 hours'
      GROUP BY origin, severity
      ORDER BY violation_count DESC
    `);
  }
}
```

This comprehensive CORS configuration ensures secure, flexible, and properly configured cross-origin resource sharing for the Stockon AI Agent Platform.