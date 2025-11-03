# API Rate Limiting Configuration
# Comprehensive rate limiting strategy for Stockon AI Agent Platform

## Rate Limiting Tiers

### Tier 1: Free Tier
- **Requests per hour**: 100
- **Requests per minute**: 5
- **Requests per second**: 1
- **Concurrent requests**: 2
- **Burst allowance**: 5 requests in 10 seconds

### Tier 2: Premium Tier  
- **Requests per hour**: 1,000
- **Requests per minute**: 50
- **Requests per second**: 5
- **Concurrent requests**: 10
- **Burst allowance**: 25 requests in 10 seconds

### Tier 3: Enterprise Tier
- **Requests per hour**: 10,000
- **Requests per minute**: 500
- **Requests per second**: 20
- **Concurrent requests**: 50
- **Burst allowance**: 100 requests in 10 seconds

### Tier 4: Partner Tier
- **Requests per hour**: 100,000
- **Requests per minute**: 5,000
- **Requests per second**: 100
- **Concurrent requests**: 200
- **Burst allowance**: 500 requests in 10 seconds

## Rate Limiting by Endpoint

### Critical Endpoints (Higher Limits)
- `/health` - System health checks
  - Free: 1,000/hour
  - Premium: 10,000/hour
  - Enterprise: 100,000/hour

### Authentication Endpoints
- `/auth/v1/token` - Login requests
  - Free: 10/hour per IP
  - Premium: 100/hour per IP
  - Enterprise: 1,000/hour per IP

- `/auth/v1/token?grant_type=refresh_token` - Token refresh
  - Free: 50/hour
  - Premium: 500/hour
  - Enterprise: 5,000/hour

### Core Agent Endpoints
- All `/functions/v1/agent-*-*` endpoints
  - Free: 100/hour per user
  - Premium: 1,000/hour per user
  - Enterprise: 10,000/hour per user
  - Partner: 100,000/hour per user

### Specific Agent Limits

#### Agent 13 - Risk Score (High Usage Expected)
- Free: 200/hour per user
- Premium: 2,000/hour per user
- Enterprise: 20,000/hour per user

#### Agent 72 - Financial Analyzer (Resource Intensive)
- Free: 50/hour per user
- Premium: 500/hour per user
- Enterprise: 5,000/hour per user

#### Agent 14 - Marketplace (Caching Applicable)
- Free: 300/hour per user
- Premium: 3,000/hour per user
- Enterprise: 30,000/hour per user

#### Agent 18 - Security Monitoring (System Load)
- Free: 20/hour per user
- Premium: 200/hour per user
- Enterprise: 2,000/hour per user

## Rate Limiting Algorithms

### Sliding Window
Used for: Per-minute and per-hour limits
```javascript
// Implementation example
const rateLimitConfig = {
  windowMs: 60 * 1000, // 1 minute
  max: 5, // max 5 requests per window
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later.',
      retryAfter: 60
    }
  }
};
```

### Token Bucket
Used for: Per-second limits and burst handling
```javascript
const tokenBucketConfig = {
  capacity: 5, // burst capacity
  refillRate: 1, // tokens per second
  refillInterval: 1000 // milliseconds
};
```

### Leaky Bucket
Used for: Concurrent request limiting
```javascript
const leakyBucketConfig = {
  capacity: 10, // max concurrent requests
  leakRate: 1, // requests per second
  queueLimit: 100 // max queued requests
};
```

## Implementation Configuration

### Supabase Edge Functions Rate Limiting

#### Rate Limiting Middleware
```typescript
interface RateLimitConfig {
  tier: 'free' | 'premium' | 'enterprise' | 'partner';
  endpoint: string;
  limits: {
    perHour: number;
    perMinute: number;
    perSecond: number;
    concurrent: number;
    burst: number;
  };
  tierOverrides?: {
    [endpoint: string]: Partial<RateLimitConfig['limits']>;
  };
}

const RATE_LIMITS: RateLimitConfig[] = [
  {
    tier: 'free',
    endpoint: '*',
    limits: {
      perHour: 100,
      perMinute: 5,
      perSecond: 1,
      concurrent: 2,
      burst: 5
    },
    tierOverrides: {
      '/health': { perHour: 1000 },
      '/agent-13-risk-score': { perHour: 200 }
    }
  },
  {
    tier: 'premium',
    endpoint: '*',
    limits: {
      perHour: 1000,
      perMinute: 50,
      perSecond: 5,
      concurrent: 10,
      burst: 25
    },
    tierOverrides: {
      '/health': { perHour: 10000 },
      '/agent-13-risk-score': { perHour: 2000 }
    }
  },
  {
    tier: 'enterprise',
    endpoint: '*',
    limits: {
      perHour: 10000,
      perMinute: 500,
      perSecond: 20,
      concurrent: 50,
      burst: 100
    }
  },
  {
    tier: 'partner',
    endpoint: '*',
    limits: {
      perHour: 100000,
      perMinute: 5000,
      perSecond: 100,
      concurrent: 200,
      burst: 500
    }
  }
];
```

#### Rate Limit Storage
```typescript
// Redis-based rate limit storage
interface RateLimitStore {
  userId: string;
  endpoint: string;
  timestamp: number;
  count: number;
  window: 'hour' | 'minute' | 'second';
}

class RateLimitStore {
  private redis: Redis;
  
  async increment(userId: string, endpoint: string, window: string): Promise<number> {
    const key = `ratelimit:${userId}:${endpoint}:${window}`;
    const now = Date.now();
    const windowStart = this.getWindowStart(now, window);
    
    // Clean old entries
    await this.redis.zremrangebyscore(key, 0, windowStart - 1);
    
    // Increment current count
    const count = await this.redis.zincrby(key, 1, now);
    await this.redis.expire(key, this.getWindowSize(window));
    
    return count;
  }
  
  private getWindowStart(timestamp: number, window: string): number {
    const windows = {
      second: 1000,
      minute: 60000,
      hour: 3600000
    };
    
    const windowSize = windows[window] || windows.hour;
    return Math.floor(timestamp / windowSize) * windowSize;
  }
  
  private getWindowSize(window: string): number {
    const sizes = {
      second: 60, // 1 minute TTL
      minute: 3600, // 1 hour TTL
      hour: 86400 // 1 day TTL
    };
    
    return sizes[window] || sizes.hour;
  }
}
```

### Nginx Rate Limiting Configuration

#### Rate Limiting Zones
```nginx
# Define rate limiting zones
limit_req_zone $binary_remote_addr zone=free_tier:10m rate=1r/s;
limit_req_zone $binary_remote_addr zone=premium_tier:10m rate=5r/s;
limit_req_zone $binary_remote_addr zone=enterprise_tier:10m rate=20r/s;

limit_req_zone $jwt_claims_tier zone=by_tier:10m rate=10r/s;
limit_conn_zone $binary_remote_addr zone=conn_limit_per_ip:10m;

# Health check endpoint (higher limits)
limit_req_zone $binary_remote_addr zone=health_checks:10m rate=10r/s;

# Authentication endpoints (strict limits)
limit_req_zone $binary_remote_addr zone=auth:10m rate=1r/m;

server {
    location /health {
        limit_req zone=health_checks burst=20 nodelay;
        proxy_pass http://upstream;
    }
    
    location /auth/v1/token {
        limit_req zone=auth burst=5 nodelay;
        proxy_pass http://upstream;
    }
    
    location /functions/v1/ {
        # Rate limiting based on JWT tier claim
        limit_req zone=by_tier burst=50 nodelay;
        
        # Concurrent connection limiting
        limit_conn conn_limit_per_ip 10;
        
        proxy_pass http://upstream;
        proxy_set_header Authorization $http_authorization;
    }
}
```

## Rate Limit Headers

### Response Headers
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
X-RateLimit-Window: 3600
X-RateLimit-Tier: premium
```

### Error Response Headers
```
Retry-After: 3600
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1640995200
```

## Monitoring and Alerts

### Key Metrics to Track
1. **Request Volume**
   - Total requests per endpoint
   - Requests per user tier
   - Peak traffic times

2. **Rate Limit Violations**
   - Rate limit hits by endpoint
   - Rate limit hits by user tier
   - Geographic distribution of violations

3. **Performance Impact**
   - Average response time during rate limiting
   - Queue processing time
   - Memory usage for rate limit storage

4. **Business Impact**
   - User complaints about rate limits
   - Conversion impact of rate limiting
   - Tier upgrade requests

### Alerting Rules
```yaml
# Prometheus alerting rules
groups:
  - name: rate_limiting
    rules:
      - alert: HighRateLimitViolations
        expr: rate_limit_violations_total > 100
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High rate limit violations detected"
          
      - alert: RateLimitStorageHigh
        expr: rate_limit_storage_usage_percent > 80
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Rate limit storage usage is high"
          
      - alert: AuthenticationRateLimiting
        expr: rate(auth_requests_total[5m]) > 10
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "High authentication request rate"
```

### Dashboard Configuration
```json
{
  "dashboard": {
    "title": "API Rate Limiting Dashboard",
    "panels": [
      {
        "title": "Requests per Second by Tier",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(api_requests_total[1m])) by (tier)",
            "legendFormat": "{{tier}}"
          }
        ]
      },
      {
        "title": "Rate Limit Violations",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(rate_limit_violations_total[5m])",
            "legendFormat": "{{endpoint}}"
          }
        ]
      },
      {
        "title": "Current Rate Limit Usage",
        "type": "stat",
        "targets": [
          {
            "expr": "rate_limit_current_usage_percent",
            "legendFormat": "{{tier}} - {{endpoint}}"
          }
        ]
      }
    ]
  }
}
```

## Dynamic Rate Limiting

### Adaptive Rate Limiting
```typescript
class AdaptiveRateLimiter {
  private baseLimits: Map<string, number>;
  private currentLoad: number;
  
  constructor(baseLimits: Map<string, number>) {
    this.baseLimits = baseLimits;
    this.currentLoad = 0;
  }
  
  calculateDynamicLimit(baseLimit: number): number {
    // Reduce limits when system load is high
    const loadFactor = this.getLoadFactor();
    const dynamicLimit = Math.floor(baseLimit * loadFactor);
    
    // Ensure minimum limit is respected
    return Math.max(dynamicLimit, baseLimit * 0.1);
  }
  
  private getLoadFactor(): number {
    if (this.currentLoad > 0.9) return 0.5; // 50% of base limit
    if (this.currentLoad > 0.7) return 0.7; // 70% of base limit
    if (this.currentLoad > 0.5) return 0.8; // 80% of base limit
    return 1.0; // Full limit
  }
  
  updateSystemLoad(load: number): void {
    this.currentLoad = Math.min(Math.max(load, 0), 1);
  }
}
```

### Business Hours Rate Limiting
```typescript
const businessHoursConfig = {
  timezone: 'UTC',
  schedule: {
    weekdays: {
      start: '09:00',
      end: '17:00',
      multiplier: 1.0 // Full rate limits
    },
    weekends: {
      start: '00:00',
      end: '23:59',
      multiplier: 0.5 // Reduced limits on weekends
    }
  }
};

function getRateLimitMultiplier(): number {
  const now = new Date();
  const hour = now.getUTCHours();
  const day = now.getUTCDay();
  
  // Weekend (Saturday = 6, Sunday = 0)
  if (day === 0 || day === 6) {
    return businessHoursConfig.schedule.weekends.multiplier;
  }
  
  // Weekday business hours
  if (hour >= 9 && hour < 17) {
    return businessHoursConfig.schedule.weekdays.multiplier;
  }
  
  // After hours - reduced limits
  return 0.7;
}
```

## Rate Limit Exceeded Handling

### Error Response Format
```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded. Please try again later.",
    "details": {
      "limit": 100,
      "window": "hour",
      "resetTime": "2024-01-01T01:00:00Z",
      "retryAfter": 3600,
      "tier": "free"
    }
  },
  "data": null
}
```

### Retry Strategy
```typescript
class RateLimitRetryStrategy {
  private maxRetries = 3;
  private baseDelay = 1000; // 1 second
  
  async retryWithBackoff(request: () => Promise<any>): Promise<any> {
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        return await request();
      } catch (error) {
        if (error.code === 'RATE_LIMIT_EXCEEDED' && attempt < this.maxRetries) {
          const delay = this.calculateBackoffDelay(attempt);
          await this.sleep(delay);
          continue;
        }
        throw error;
      }
    }
  }
  
  private calculateBackoffDelay(attempt: number): number {
    // Exponential backoff with jitter
    const exponentialDelay = this.baseDelay * Math.pow(2, attempt - 1);
    const jitter = Math.random() * 0.1 * exponentialDelay;
    return Math.floor(exponentialDelay + jitter);
  }
  
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

## Configuration Management

### Environment-Specific Configurations

#### Development Environment
```yaml
rate_limiting:
  enabled: true
  strict_mode: false
  logging_level: "debug"
  tiers:
    free:
      per_hour: 1000  # Higher limits for testing
      per_minute: 50
```

#### Production Environment
```yaml
rate_limiting:
  enabled: true
  strict_mode: true
  logging_level: "info"
  tiers:
    free:
      per_hour: 100
      per_minute: 5
    premium:
      per_hour: 1000
      per_minute: 50
```

#### Load Testing Environment
```yaml
rate_limiting:
  enabled: false  # Disable during load testing
  strict_mode: false
  logging_level: "debug"
```

## Testing Rate Limiting

### Unit Tests
```typescript
describe('Rate Limiting', () => {
  test('should allow requests within limit', async () => {
    const limiter = new RateLimiter(tierLimits.free);
    
    for (let i = 0; i < 100; i++) {
      const result = await limiter.checkLimit('user123', '/agent-13-risk-score');
      expect(result.allowed).toBe(true);
    }
  });
  
  test('should block requests exceeding limit', async () => {
    const limiter = new RateLimiter(tierLimits.free);
    
    // Exceed the limit
    for (let i = 0; i < 101; i++) {
      await limiter.checkLimit('user123', '/agent-13-risk-score');
    }
    
    const result = await limiter.checkLimit('user123', '/agent-13-risk-score');
    expect(result.allowed).toBe(false);
    expect(result.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });
});
```

### Integration Tests
```typescript
describe('Rate Limiting Integration', () => {
  test('should enforce rate limits across multiple endpoints', async () => {
    const requests = Array(101).fill(null).map(() => 
      fetch('/functions/v1/agent-13-risk-score', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(testData)
      })
    );
    
    const responses = await Promise.all(requests);
    const rateLimitedResponses = responses.filter(r => r.status === 429);
    
    expect(rateLimitedResponses.length).toBeGreaterThan(0);
  });
});
```

## Best Practices

### 1. User Communication
- Clear error messages explaining rate limits
- Include retry-after headers
- Provide upgrade path information

### 2. Fair Usage
- Rate limit by user/account, not just IP
- Implement progressive rate limiting
- Consider burst allowances

### 3. Monitoring
- Track rate limit effectiveness
- Monitor false positives
- Alert on unusual patterns

### 4. Flexibility
- Allow rate limit increases for premium users
- Implement emergency rate limiting
- Support temporary rate limit exemptions

### 5. Performance
- Use efficient data structures for tracking
- Implement proper cleanup of expired entries
- Consider distributed rate limiting for scalability