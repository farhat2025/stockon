# API Versioning Strategy
# Comprehensive versioning approach for the Stockon AI Agent Platform

## Versioning Overview

### Strategy: URL Path Versioning
We use URL path versioning (e.g., `/v1/`, `/v2/`) as it's:
- **Clear and explicit** - Version is visible in the URL
- **Cache-friendly** - Easy to cache different versions
- **Backward compatible** - Old versions can coexist with new ones
- **SEO-friendly** - Search engines can index different versions

### Version Format
- **Major Version**: Breaking changes (`/v1/`, `/v2/`, `/v3/`)
- **Minor Version**: New features, backwards compatible (`/v1.1/`, `/v1.2/`)
- **Patch Version**: Bug fixes (`/v1.1.1/`)

## Version Lifecycle Policy

### Version Support Levels

#### 1. Active Development
- **Status**: Current version receiving new features
- **Support Level**: Full support
- **SLA**: 99.9% uptime
- **Response Time**: < 200ms average
- **Support**: Priority support, active monitoring

#### 2. Maintenance
- **Status**: No new features, bug fixes only
- **Support Level**: Standard support
- **SLA**: 99.5% uptime
- **Response Time**: < 500ms average
- **Support**: Standard support, critical bug fixes only
- **Duration**: 12 months after next major version release

#### 3. Deprecated
- **Status**: No support, scheduled for sunset
- **Support Level**: Best effort only
- **SLA**: 99% uptime
- **Response Time**: < 1000ms average
- **Support**: Community support, no guaranteed fixes
- **Duration**: 6 months maintenance period

#### 4. Sunset
- **Status**: No longer available
- **Support Level**: None
- **Action**: Return 410 Gone status

### Version Timeline Example
```
v1.0 - Released: Jan 2024
  ├─ v1.1 - Released: Mar 2024 (Active)
  │  ├─ v1.2 - Released: Jun 2024 (Active)
  │  └─ v1.3 - Released: Sep 2024 (Active)
  │     └─ v2.0 - Released: Dec 2024 (Active)
  │        └─ v2.1 - Planned: Mar 2025
  │
  └─ v1.x - Maintenance until Jun 2025
     └─ v1.x - Deprecated until Dec 2025
        └─ v1.x - Sunset (Dec 31, 2025)
```

## Version Discovery

### API Version Information Endpoint
```http
GET /api/versions
```

#### Response
```json
{
  "available_versions": [
    {
      "version": "v2.1",
      "status": "active",
      "release_date": "2024-03-15T00:00:00Z",
      "end_of_life": "2025-09-15T00:00:00Z",
      "features": [
        "enhanced_risk_assessment",
        "advanced_portfolio_optimization",
        "new_marketplace_features"
      ],
      "breaking_changes": [
        "changed_risk_score_response_format",
        "deprecated_old_endpoints"
      ],
      "migration_guide": "https://docs.stockon.io/migration/v1-to-v2"
    },
    {
      "version": "v1.3",
      "status": "active",
      "release_date": "2024-09-01T00:00:00Z",
      "end_of_life": "2025-03-01T00:00:00Z",
      "features": [
        "bug_fixes",
        "performance_improvements"
      ],
      "breaking_changes": [],
      "migration_guide": null
    }
  ],
  "recommended_version": "v2.1",
  "deprecation_notice": {
    "version": "v1.0",
    "sunset_date": "2024-12-31T23:59:59Z",
    "message": "v1.0 will be sunset on December 31, 2024. Please migrate to v1.3 or v2.1."
  }
}
```

### Version Header Support
```http
GET /api/agents
API-Version: v2.1
Accept-Version: v2.1

Response:
API-Version: v2.1
Deprecation: Sun, 31 Dec 2024 23:59:59 GMT
Sunset: Sun, 31 Dec 2024 23:59:59 GMT
```

## Version-Specific Endpoint Definitions

### Version 1.x Endpoints
```typescript
// Base path: /v1

interface V1Endpoints {
  // Project Validation
  'POST /v1/projects/validate': {
    request: {
      name: string;
      description: string;
      industry: string;
    };
    response: {
      valid: boolean;
      score: number;
      suggestions: string[];
    };
  };
  
  // Risk Assessment (V1 format)
  'POST /v1/risk/assess': {
    request: {
      project_id: string;
      data: {
        market_size: number;
        competition_level: string;
      };
    };
    response: {
      risk_score: number;
      risk_level: 'low' | 'medium' | 'high';
      factors: Array<{
        name: string;
        impact: number;
      }>;
    };
  };
  
  // Financial Analysis (V1 format)
  'POST /v1/financial/analyze': {
    request: {
      investment_amount: number;
      time_horizon: number;
    };
    response: {
      roi_estimate: number;
      confidence_level: number;
    };
  };
}
```

### Version 2.x Endpoints
```typescript
// Base path: /v2

interface V2Endpoints {
  // Enhanced Project Validation
  'POST /v2/projects/validate': {
    request: {
      name: string;
      description: string;
      industry: string;
      target_market?: string;
      business_model?: string;
    };
    response: {
      validation_id: string;
      viability_score: number;
      confidence_interval: {
        lower: number;
        upper: number;
      };
      recommendations: Array<{
        priority: 'high' | 'medium' | 'low';
        description: string;
        impact: string;
      }>;
      market_analysis: {
        size: number;
        growth_rate: number;
        competition_analysis: string[];
      };
    };
  };
  
  // Enhanced Risk Assessment (V2 format)
  'POST /v2/risk/assess': {
    request: {
      project_id: string;
      data: {
        market_size: number;
        competition_level: 'low' | 'medium' | 'high';
        team_experience: number;
        funding_stage: string;
        business_model: string;
      };
      options?: {
        include_scenario_analysis: boolean;
        include_benchmark_comparison: boolean;
      };
    };
    response: {
      assessment_id: string;
      overall_score: number;
      risk_level: 'very_low' | 'low' | 'medium' | 'high' | 'very_high';
      risk_breakdown: {
        market_risk: number;
        execution_risk: number;
        financial_risk: number;
        team_risk: number;
      };
      scenario_analysis?: {
        best_case: number;
        expected_case: number;
        worst_case: number;
      };
      benchmarks?: {
        industry_average: number;
        percentile_ranking: number;
      };
      recommendations: string[];
    };
  };
  
  // Enhanced Financial Analysis (V2 format)
  'POST /v2/financial/analyze': {
    request: {
      investment_amount: number;
      time_horizon: number;
      risk_tolerance: 'conservative' | 'moderate' | 'aggressive';
      asset_allocation?: {
        stocks: number;
        bonds: number;
        crypto: number;
        cash: number;
      };
    };
    response: {
      analysis_id: string;
      roi_estimate: {
        expected: number;
        confidence_interval: {
          lower: number;
          upper: number;
        };
      };
      risk_metrics: {
        volatility: number;
        sharpe_ratio: number;
        max_drawdown: number;
      };
      portfolio_recommendations: Array<{
        asset_class: string;
        recommended_allocation: number;
        reasoning: string;
      }>;
      scenario_projections: Array<{
        scenario: string;
        probability: number;
        outcome: number;
      }>;
    };
  };
  
  // New V2-only endpoints
  'POST /v2/portfolio/optimize': {
    request: {
      current_portfolio: Record<string, number>;
      constraints: {
        max_allocation?: number;
        min_allocation?: number;
        excluded_assets?: string[];
      };
      objectives: {
        primary: 'max_return' | 'min_risk' | 'balanced';
        secondary?: string;
      };
    };
    response: {
      optimization_id: string;
      optimized_portfolio: Record<string, number>;
      expected_improvement: {
        return_improvement: number;
        risk_reduction: number;
      };
      rebalancing_actions: Array<{
        asset: string;
        action: 'buy' | 'sell' | 'hold';
        amount: number;
      }>;
    };
  };
}
```

## Breaking Changes Policy

### What Constitutes a Breaking Change
1. **Response Format Changes**
   - Removing or renaming fields
   - Changing data types
   - Changing response structure

2. **Request Format Changes**
   - Making required fields optional (major version)
   - Adding new required fields
   - Changing parameter types or formats

3. **Behavior Changes**
   - Changing default values
   - Changing error codes or messages
   - Changing authentication requirements

4. **Endpoint Changes**
   - Removing endpoints
   - Changing HTTP methods
   - Changing endpoint paths

### Non-Breaking Changes
1. **Additive Changes**
   - Adding optional fields
   - Adding new endpoints
   - Adding new enum values

2. **Deprecations (with warnings)**
   - Marking fields/endpoints as deprecated
   - Adding deprecation headers

## Implementation Patterns

### Version Routing in Edge Functions
```typescript
// Supabase Edge Function with Version Routing
interface VersionConfig {
  version: string;
  handlers: {
    [endpoint: string]: (req: Request, auth: AuthContext) => Promise<Response>;
  };
  deprecationDate?: string;
  sunsetDate?: string;
}

const API_VERSIONS: VersionConfig[] = [
  {
    version: 'v2.1',
    handlers: {
      'POST /risk/assess': handleV2RiskAssessment,
      'POST /financial/analyze': handleV2FinancialAnalysis,
      'POST /portfolio/optimize': handleV2PortfolioOptimization,
    }
  },
  {
    version: 'v1.3',
    handlers: {
      'POST /risk/assess': handleV1RiskAssessment,
      'POST /financial/analyze': handleV1FinancialAnalysis,
    },
    deprecationDate: '2025-03-01T00:00:00Z'
  }
];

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
    // Parse request
    const url = new URL(req.url);
    const pathParts = url.pathname.split('/');
    
    // Extract version and endpoint
    const version = pathParts[1]; // /v1, /v2, etc.
    const endpoint = `${req.method} /${pathParts.slice(2).join('/')}`;
    
    // Find version config
    const versionConfig = API_VERSIONS.find(v => v.version === version);
    
    if (!versionConfig) {
      return new Response(JSON.stringify({
        error: {
          code: 'VERSION_NOT_FOUND',
          message: `API version ${version} is not supported`,
          supported_versions: API_VERSIONS.map(v => v.version)
        }
      }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    
    // Check if version is deprecated
    if (versionConfig.deprecationDate && new Date(versionConfig.deprecationDate) < new Date()) {
      const deprecationHeaders = {
        ...corsHeaders,
        'Content-Type': 'application/json',
        'Deprecation': 'true',
        'Link': `<https://docs.stockon.io/migration/${version.replace('.', '-to-')}>; rel="migration-guide"`
      };
      
      return new Response(JSON.stringify({
        error: {
          code: 'VERSION_DEPRECATED',
          message: `API version ${version} is deprecated`,
          sunset_date: versionConfig.sunsetDate,
          migration_guide: `https://docs.stockon.io/migration/${version.replace('.', '-to-')}`
        }
      }), {
        status: 426, // Upgrade Required
        headers: deprecationHeaders
      });
    }
    
    // Find endpoint handler
    const handler = versionConfig.handlers[endpoint];
    
    if (!handler) {
      return new Response(JSON.stringify({
        error: {
          code: 'ENDPOINT_NOT_FOUND',
          message: `Endpoint ${endpoint} not found in version ${version}`
        }
      }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    
    // Authenticate request
    const auth = await authenticateRequest(req);
    
    // Call version-specific handler
    const response = await handler(req, auth);
    
    // Add version info to response headers
    const responseHeaders = {
      ...Object.fromEntries(response.headers.entries()),
      'API-Version': version,
      'X-API-Version': version
    };
    
    return new Response(response.body, {
      status: response.status,
      headers: responseHeaders
    });
    
  } catch (error) {
    return new Response(JSON.stringify({
      error: {
        code: 'INTERNAL_ERROR',
        message: error.message,
        version: version
      }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
```

### FastAPI Version Routing
```python
from fastapi import FastAPI, Request, HTTPException
from fastapi.routing import APIRoute
from typing import Callable, Dict, Any
import re

app = FastAPI()

# Version-specific handlers
VERSION_HANDLERS = {
    'v2': {
        'POST /risk/assess': handle_v2_risk_assessment,
        'POST /financial/analyze': handle_v2_financial_analysis,
        'POST /portfolio/optimize': handle_v2_portfolio_optimization,
    },
    'v1': {
        'POST /risk/assess': handle_v1_risk_assessment,
        'POST /financial/analyze': handle_v1_financial_analysis,
    }
}

@app.middleware("http")
async def version_routing_middleware(request: Request, call_next):
    # Extract version from URL path
    path_parts = request.url.path.split('/')
    if len(path_parts) < 3 or not path_parts[1].startswith('v'):
        raise HTTPException(status_code=404, detail="Invalid API path")
    
    version = path_parts[1]
    endpoint = f"{request.method} /{'/'.join(path_parts[2:])}"
    
    # Check if version is supported
    if version not in VERSION_HANDLERS:
        raise HTTPException(
            status_code=404,
            detail=f"API version {version} not supported",
            headers={
                'X-API-Version': version,
                'X-Supported-Versions': ','.join(VERSION_HANDLERS.keys())
            }
        )
    
    # Check if endpoint exists in this version
    if endpoint not in VERSION_HANDLERS[version]:
        raise HTTPException(
            status_code=404,
            detail=f"Endpoint {endpoint} not found in version {version}"
        )
    
    # Add version info to request state
    request.state.api_version = version
    
    response = await call_next(request)
    
    # Add version headers to response
    response.headers['API-Version'] = version
    response.headers['X-API-Version'] = version
    
    return response

# Version-specific route handlers
async def handle_v2_risk_assessment(request: Request, data: dict, auth: AuthContext):
    # V2 implementation with enhanced features
    return {
        'assessment_id': 'v2-assess-123',
        'overall_score': 85,
        'risk_breakdown': {
            'market_risk': 20,
            'execution_risk': 15,
            'financial_risk': 10,
            'team_risk': 5
        },
        'scenario_analysis': {
            'best_case': 95,
            'expected_case': 85,
            'worst_case': 65
        }
    }

async def handle_v1_risk_assessment(request: Request, data: dict, auth: AuthContext):
    # V1 legacy implementation
    return {
        'risk_score': 85,
        'risk_level': 'medium',
        'factors': [
            {'name': 'market', 'impact': 0.2},
            {'name': 'execution', 'impact': 0.15}
        ]
    }
```

## Deprecation Management

### Deprecation Headers
```http
# Deprecation notice
Deprecation: Sun, 01 Mar 2025 00:00:00 GMT
Link: <https://docs.stockon.io/migration/v1-to-v2>; rel="deprecation"

# Sunset notice
Sunset: Sun, 01 Sep 2025 23:59:59 GMT
Link: <https://docs.stockon.io/migration/v1-to-v2>; rel="sunset-guide"

# Deprecated feature
Warning: 299 - "This endpoint is deprecated and will be removed in v3.0"
```

### Deprecation Warnings in Responses
```json
{
  "data": { ... },
  "deprecation_warning": {
    "message": "This endpoint is deprecated and will be removed in v3.0",
    "replacement": "/v2/risk/assess/enhanced",
    "sunset_date": "2025-09-01T23:59:59Z",
    "migration_guide": "https://docs.stockon.io/migration/v1-to-v2"
  }
}
```

## Version Migration Strategies

### Automated Migration Tools
```python
class VersionMigrationTool:
    def __init__(self):
        self.migration_rules = {
            'v1_to_v2': {
                'request_transforms': {
                    'POST /v1/risk/assess': self.transform_v1_risk_request,
                    'POST /v1/financial/analyze': self.transform_v1_financial_request
                },
                'response_transforms': {
                    'POST /v2/risk/assess': self.transform_v2_risk_response,
                    'POST /v2/financial/analyze': self.transform_v2_financial_response
                }
            }
        }
    
    def transform_v1_risk_request(self, v1_request: dict) -> dict:
        """Transform V1 request to V2 format"""
        return {
            'project_id': v1_request.get('project_id'),
            'data': {
                'market_size': v1_request['data']['market_size'],
                'competition_level': self.normalize_competition_level(
                    v1_request['data']['competition_level']
                ),
                'team_experience': 5,  # Default value
                'funding_stage': 'seed',  # Default value
                'business_model': 'saas'  # Default value
            },
            'options': {
                'include_scenario_analysis': True,
                'include_benchmark_comparison': True
            }
        }
    
    def transform_v2_risk_response(self, v2_response: dict) -> dict:
        """Transform V2 response to V1-compatible format"""
        return {
            'risk_score': v2_response['overall_score'],
            'risk_level': self.normalize_risk_level(v2_response['risk_level']),
            'factors': [
                {'name': 'market', 'impact': v2_response['risk_breakdown']['market_risk'] / 100},
                {'name': 'execution', 'impact': v2_response['risk_breakdown']['execution_risk'] / 100},
                {'name': 'financial', 'impact': v2_response['risk_breakdown']['financial_risk'] / 100},
                {'name': 'team', 'impact': v2_response['risk_breakdown']['team_risk'] / 100}
            ]
        }
    
    def migrate_request(self, request: dict, from_version: str, to_version: str) -> dict:
        migration_key = f"{from_version}_to_{to_version}"
        migration_rule = self.migration_rules.get(migration_key)
        
        if not migration_rule:
            raise ValueError(f"No migration path from {from_version} to {to_version}")
        
        # Apply request transforms
        endpoint = request.get('endpoint')
        transform_func = migration_rule['request_transforms'].get(endpoint)
        
        if transform_func:
            return transform_func(request)
        
        return request
```

### Client-Side Migration Helpers
```typescript
class APIVersionManager {
  private currentVersion: string;
  private availableVersions: string[];
  
  constructor(baseURL: string) {
    this.currentVersion = 'v1';
    this.availableVersions = [];
    this.discoverVersions(baseURL);
  }
  
  async discoverVersions(baseURL: string): Promise<void> {
    try {
      const response = await fetch(`${baseURL}/api/versions`);
      const data = await response.json();
      this.availableVersions = data.available_versions.map((v: any) => v.version);
    } catch (error) {
      console.warn('Could not discover API versions:', error);
    }
  }
  
  async migrateRequest<T>(
    request: T,
    fromVersion: string,
    toVersion: string
  ): Promise<T> {
    const migration = await this.getMigrationRules(fromVersion, toVersion);
    
    if (migration && migration.requestTransform) {
      return migration.requestTransform(request);
    }
    
    return request;
  }
  
  async transformResponse<T>(
    response: T,
    fromVersion: string,
    toVersion: string
  ): Promise<T> {
    const migration = await this.getMigrationRules(fromVersion, toVersion);
    
    if (migration && migration.responseTransform) {
      return migration.responseTransform(response);
    }
    
    return response;
  }
  
  private async getMigrationRules(fromVersion: string, toVersion: string) {
    // Fetch migration rules from API
    const response = await fetch(`/api/migration/${fromVersion}-to-${toVersion}`);
    return response.json();
  }
}
```

## Monitoring and Analytics

### Version Usage Tracking
```typescript
interface VersionUsageMetrics {
  version: string;
  endpoint: string;
  method: string;
  user_agent: string;
  timestamp: Date;
  response_time: number;
  status_code: number;
  user_tier: string;
}

class VersionAnalytics {
  async trackRequest(metrics: VersionUsageMetrics): Promise<void> {
    // Store in time-series database
    await this.timeseriesDB.insert('api_version_usage', metrics);
    
    // Update real-time counters
    await this.redis.incr(`version_usage:${metrics.version}:${metrics.endpoint}`);
    
    // Check for version adoption rates
    await this.analyzeVersionAdoption(metrics);
  }
  
  async analyzeVersionAdoption(metrics: VersionUsageMetrics): Promise<void> {
    // Calculate adoption rates
    const v2Usage = await this.redis.get('version_usage:v2:total');
    const v1Usage = await this.redis.get('version_usage:v1:total');
    
    const totalUsage = parseInt(v2Usage) + parseInt(v1Usage);
    const v2AdoptionRate = parseInt(v2Usage) / totalUsage;
    
    if (v2AdoptionRate < 0.8 && new Date() > new Date('2025-01-01')) {
      await this.alerting.sendAlert({
        type: 'low_adoption_rate',
        message: 'V2 adoption rate is below 80%',
        metrics: {
          v2_adoption_rate: v2AdoptionRate,
          total_requests: totalUsage
        }
      });
    }
  }
}
```

### Version Health Monitoring
```typescript
interface VersionHealthMetrics {
  version: string;
  uptime_percentage: number;
  average_response_time: number;
  error_rate: number;
  last_deployment: Date;
  active_issues: string[];
}

class VersionHealthMonitor {
  async checkVersionHealth(version: string): Promise<VersionHealthMetrics> {
    const metrics = await this.gatherMetrics(version);
    
    // Health score calculation
    let healthScore = 100;
    
    if (metrics.uptime_percentage < 99.9) healthScore -= 10;
    if (metrics.average_response_time > 500) healthScore -= 15;
    if (metrics.error_rate > 0.1) healthScore -= 20;
    
    return {
      version,
      uptime_percentage: metrics.uptime_percentage,
      average_response_time: metrics.average_response_time,
      error_rate: metrics.error_rate,
      last_deployment: metrics.last_deployment,
      active_issues: metrics.active_issues,
      health_score: healthScore
    };
  }
}
```

## Testing Strategy

### Version-Specific Test Suites
```python
import pytest

class TestAPIVersioning:
    
    @pytest.mark.parametrize("version", ["v1", "v2"])
    def test_version_endpoint_exists(self, version, client):
        """Test that basic endpoints exist in all versions"""
        response = client.post(f"/{version}/risk/assess", json=test_data)
        assert response.status_code in [200, 400]  # 400 for validation errors is ok
    
    def test_v1_to_v2_migration(self, client):
        """Test that V1 requests can be migrated to V2"""
        # Make V1 request
        v1_response = client.post("/v1/risk/assess", json=v1_test_data)
        assert v1_response.status_code == 200
        
        # Make equivalent V2 request
        v2_data = self.transform_v1_to_v2(v1_test_data)
        v2_response = client.post("/v2/risk/assess", json=v2_data)
        assert v2_response.status_code == 200
        
        # Responses should have similar information
        v1_result = v1_response.json()
        v2_result = v2_response.json()
        
        # V2 should have more detailed information
        assert 'overall_score' in v2_result
        assert 'risk_breakdown' in v2_result
    
    def test_deprecation_warnings(self, client):
        """Test that deprecated versions return proper warnings"""
        response = client.post("/v1/risk/assess", json=test_data)
        
        assert response.status_code == 200
        assert 'Deprecation' in response.headers
        assert 'X-API-Version' in response.headers
    
    def test_unsupported_version(self, client):
        """Test that unsupported versions return proper error"""
        response = client.post("/v999/risk/assess", json=test_data)
        
        assert response.status_code == 404
        error = response.json()
        assert error['error']['code'] == 'VERSION_NOT_FOUND'
        assert 'supported_versions' in error['error']
```

### Load Testing by Version
```python
import asyncio
import aiohttp

class VersionLoadTester:
    async def test_version_performance(self, version: str, concurrent_users: int):
        """Load test a specific API version"""
        async with aiohttp.ClientSession() as session:
            tasks = []
            
            for i in range(concurrent_users):
                task = self.make_requests(session, version)
                tasks.append(task)
            
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            successful_requests = sum(1 for r in results if not isinstance(r, Exception))
            average_response_time = sum(r.response_time for r in results if not isinstance(r, Exception)) / successful_requests
            
            return {
                'version': version,
                'concurrent_users': concurrent_users,
                'successful_requests': successful_requests,
                'success_rate': successful_requests / concurrent_users,
                'average_response_time': average_response_time,
                'errors': [str(r) for r in results if isinstance(r, Exception)]
            }
```

This comprehensive versioning strategy ensures smooth evolution of the API while maintaining backward compatibility and providing clear migration paths for users.