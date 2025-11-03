# API Monitoring and Analytics
# Comprehensive monitoring solution for the Stockon AI Agent Platform

## Monitoring Overview

### Monitoring Stack
- **Prometheus**: Metrics collection and alerting
- **Grafana**: Visualization and dashboards
- **ELK Stack**: Log aggregation and analysis
- **Jaeger**: Distributed tracing
- **Sentry**: Error tracking and performance monitoring
- **Custom Metrics**: Business-specific metrics

### Monitoring Layers
1. **Infrastructure Monitoring**: CPU, memory, disk, network
2. **Application Monitoring**: Response times, error rates, throughput
3. **Business Monitoring**: User engagement, conversion rates, revenue
4. **Security Monitoring**: Authentication failures, rate limit violations
5. **Compliance Monitoring**: GDPR, audit trails, data access

## Metrics Collection

### Core API Metrics
```typescript
interface CoreAPIMetrics {
  // Request metrics
  total_requests: Counter;
  successful_requests: Counter;
  failed_requests: Counter;
  request_duration: Histogram;
  request_size: Histogram;
  response_size: Histogram;
  
  // Business metrics
  user_registrations: Counter;
  agent_executions: Counter;
  revenue_generated: Counter;
  
  // Performance metrics
  database_query_duration: Histogram;
  external_api_duration: Histogram;
  cache_hit_rate: Gauge;
  
  // Security metrics
  authentication_failures: Counter;
  rate_limit_violations: Counter;
  suspicious_requests: Counter;
}

class MetricsCollector {
  private prometheus = require('prom-client');
  
  constructor() {
    this.registerDefaultMetrics();
  }
  
  private registerDefaultMetrics(): void {
    // HTTP request duration
    this.requestDuration = new this.prometheus.Histogram({
      name: 'api_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code', 'version'],
      buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
    });
    
    // HTTP requests total
    this.requestTotal = new this.prometheus.Counter({
      name: 'api_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code', 'version']
    });
    
    // Active connections
    this.activeConnections = new this.prometheus.Gauge({
      name: 'api_active_connections',
      help: 'Number of active HTTP connections',
      labelNames: ['version']
    });
    
    // Error rate
    this.errorRate = new this.prometheus.Gauge({
      name: 'api_error_rate',
      help: 'Current error rate percentage',
      labelNames: ['version', 'endpoint']
    });
    
    // Authentication metrics
    this.authSuccess = new this.prometheus.Counter({
      name: 'api_auth_success_total',
      help: 'Total successful authentications',
      labelNames: ['method', 'tier']
    });
    
    this.authFailure = new this.prometheus.Counter({
      name: 'api_auth_failure_total',
      help: 'Total failed authentications',
      labelNames: ['method', 'failure_reason']
    });
    
    // Rate limiting metrics
    this.rateLimitHits = new this.prometheus.Counter({
      name: 'api_rate_limit_hits_total',
      help: 'Total rate limit violations',
      labelNames: ['endpoint', 'tier']
    });
    
    // Business metrics
    this.agentExecutions = new this.prometheus.Counter({
      name: 'api_agent_executions_total',
      help: 'Total agent executions',
      labelNames: ['agent_id', 'tier', 'status']
    });
    
    this.userRegistrations = new this.prometheus.Counter({
      name: 'api_user_registrations_total',
      help: 'Total user registrations',
      labelNames: ['tier', 'source']
    });
    
    // Database metrics
    this.dbQueryDuration = new this.prometheus.Histogram({
      name: 'api_db_query_duration_seconds',
      help: 'Database query duration',
      labelNames: ['query_type', 'table'],
      buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5]
    });
    
    // Cache metrics
    this.cacheHitRate = new this.prometheus.Gauge({
      name: 'api_cache_hit_rate',
      help: 'Cache hit rate percentage',
      labelNames: ['cache_type', 'agent_id']
    });
  }
  
  recordRequest(
    method: string,
    route: string,
    statusCode: number,
    duration: number,
    version: string
  ): void {
    this.requestTotal
      .labels(method, route, statusCode.toString(), version)
      .inc();
      
    this.requestDuration
      .labels(method, route, statusCode.toString(), version)
      .observe(duration);
      
    // Calculate error rate
    if (statusCode >= 400) {
      const errorLabels = {
        version,
        endpoint: route
      };
      
      // This would be calculated over a time window
      // Implementation depends on your metrics storage
    }
  }
  
  recordAuthSuccess(method: string, tier: string): void {
    this.authSuccess.labels(method, tier).inc();
  }
  
  recordAuthFailure(method: string, reason: string): void {
    this.authFailure.labels(method, reason).inc();
  }
  
  recordRateLimitHit(endpoint: string, tier: string): void {
    this.rateLimitHits.labels(endpoint, tier).inc();
  }
  
  recordAgentExecution(agentId: string, tier: string, status: string): void {
    this.agentExecutions.labels(agentId, tier, status).inc();
  }
  
  updateCacheHitRate(cacheType: string, agentId: string, hitRate: number): void {
    this.cacheHitRate.labels(cacheType, agentId).set(hitRate);
  }
}
```

### Agent-Specific Metrics
```typescript
class AgentMetricsCollector {
  private metrics: MetricsCollector;
  
  constructor(metrics: MetricsCollector) {
    this.metrics = metrics;
  }
  
  // Risk Assessment Agent Metrics
  recordRiskAssessment(agentId: string, data: {
    userTier: string;
    processingTime: number;
    riskScore: number;
    success: boolean;
    errorType?: string;
  }): void {
    this.metrics.agentExecutions
      .labels(agentId, data.userTier, data.success ? 'success' : 'error')
      .inc();
      
    // Record processing time
    this.metrics.requestDuration
      .labels('POST', `/functions/v1/${agentId}`, data.success ? '200' : '500', 'v1')
      .observe(data.processingTime);
      
    // Record risk score distribution
    this.riskScoreHistogram
      .labels(agentId, data.userTier)
      .observe(data.riskScore);
  }
  
  // Financial Analysis Agent Metrics
  recordFinancialAnalysis(agentId: string, data: {
    userTier: string;
    processingTime: number;
    roi: number;
    analysisType: string;
  }): void {
    this.metrics.agentExecutions
      .labels(agentId, data.userTier, 'success')
      .inc();
      
    this.metrics.requestDuration
      .labels('POST', `/functions/v1/${agentId}`, '200', 'v1')
      .observe(data.processingTime);
      
    // Record ROI distribution
    this.roiHistogram
      .labels(agentId, data.analysisType)
      .observe(data.roi);
  }
  
  // Custom histograms for agent metrics
  private riskScoreHistogram = new this.metrics.prometheus.Histogram({
    name: 'agent_risk_score',
    help: 'Risk score distribution',
    labelNames: ['agent_id', 'user_tier'],
    buckets: [0, 20, 40, 60, 80, 100]
  });
  
  private roiHistogram = new this.metrics.prometheus.Histogram({
    name: 'agent_roi_percentage',
    help: 'ROI percentage distribution',
    labelNames: ['agent_id', 'analysis_type'],
    buckets: [-50, -20, -10, 0, 10, 20, 50, 100, 200]
  });
}
```

### Real-Time Business Metrics
```typescript
class BusinessMetricsTracker {
  async trackUserJourney(userId: string, event: string, metadata: any): Promise<void> {
    const journeyEvent = {
      user_id: userId,
      event_type: event,
      timestamp: new Date(),
      metadata,
      session_id: metadata.session_id
    };
    
    // Store in analytics database
    await this.analyticsDB.insert('user_journey_events', journeyEvent);
    
    // Real-time aggregation
    await this.updateRealtimeMetrics(event, metadata);
  }
  
  private async updateRealtimeMetrics(event: string, metadata: any): Promise<void> {
    // User registrations today
    if (event === 'user_registered') {
      await this.redis.incr('metrics:registrations_today');
      await this.redis.expire('metrics:registrations_today', 86400);
    }
    
    // Agent usage by tier
    if (event === 'agent_executed') {
      const { agent_id, user_tier } = metadata;
      await this.redis.incr(`metrics:agent_usage:${agent_id}:${user_tier}`);
    }
    
    // Conversion funnel
    if (event === 'trial_started') {
      await this.redis.incr('metrics:funnel:trial_started');
    }
    
    if (event === 'payment_completed') {
      await this.redis.incr('metrics:funnel:payment_completed');
    }
  }
  
  async getRealtimeMetrics(): Promise<BusinessMetrics> {
    const [
      registrationsToday,
      activeUsers,
      agentUsage,
      conversionRate
    ] = await Promise.all([
      this.redis.get('metrics:registrations_today'),
      this.redis.scard('metrics:active_users'),
      this.getAgentUsageStats(),
      this.calculateConversionRate()
    ]);
    
    return {
      registrations_today: parseInt(registrationsToday) || 0,
      active_users: activeUsers,
      agent_usage: agentUsage,
      conversion_rate: conversionRate,
      timestamp: new Date()
    };
  }
}
```

## Grafana Dashboards

### Main API Dashboard
```json
{
  "dashboard": {
    "title": "Stockon AI API - Overview",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(api_requests_total[5m])) by (version)",
            "legendFormat": "{{version}}"
          }
        ]
      },
      {
        "title": "Response Time (95th percentile)",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, sum(rate(api_request_duration_seconds_bucket[5m])) by (le, version))",
            "legendFormat": "{{version}}"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "singlestat",
        "targets": [
          {
            "expr": "sum(rate(api_requests_total{status_code=~\"5..\"}[5m])) / sum(rate(api_requests_total[5m])) * 100",
            "legendFormat": "Error Rate %"
          }
        ]
      },
      {
        "title": "Active Users (last 24h)",
        "type": "singlestat",
        "targets": [
          {
            "expr": "sum(user_active_24h)",
            "legendFormat": "Active Users"
          }
        ]
      },
      {
        "title": "Agent Executions by Type",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(api_agent_executions_total[1h])) by (agent_id)",
            "legendFormat": "{{agent_id}}"
          }
        ]
      },
      {
        "title": "Geographic Distribution",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(api_requests_total[1h])) by (country)",
            "legendFormat": "{{country}}"
          }
        ]
      },
      {
        "title": "Tier Distribution",
        "type": "piechart",
        "targets": [
          {
            "expr": "sum(rate(api_requests_total[1h])) by (user_tier)",
            "legendFormat": "{{user_tier}}"
          }
        ]
      },
      {
        "title": "Database Performance",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, sum(rate(api_db_query_duration_seconds_bucket[5m])) by (le, query_type))",
            "legendFormat": "{{query_type}}"
          }
        ]
      },
      {
        "title": "Cache Hit Rate",
        "type": "singlestat",
        "targets": [
          {
            "expr": "avg(api_cache_hit_rate)",
            "legendFormat": "Cache Hit Rate %"
          }
        ]
      },
      {
        "title": "Rate Limit Violations",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(api_rate_limit_hits_total[5m])) by (tier)",
            "legendFormat": "{{tier}} Tier"
          }
        ]
      }
    ]
  }
}
```

### Agent-Specific Dashboard
```json
{
  "dashboard": {
    "title": "Agent 13 - Risk Assessment",
    "panels": [
      {
        "title": "Executions Over Time",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(api_agent_executions_total{agent_id=\"agent-13-risk-score\"}[5m])) by (user_tier)",
            "legendFormat": "{{user_tier}} Tier"
          }
        ]
      },
      {
        "title": "Average Processing Time",
        "type": "graph",
        "targets": [
          {
            "expr": "avg(rate(api_request_duration_seconds_sum{route=\"/functions/v1/agent-13-risk-score\"}[5m]) / rate(api_request_duration_seconds_count{route=\"/functions/v1/agent-13-risk-score\"}[5m]))",
            "legendFormat": "Avg Processing Time"
          }
        ]
      },
      {
        "title": "Risk Score Distribution",
        "type": "heatmap",
        "targets": [
          {
            "expr": "agent_risk_score_bucket{agent_id=\"agent-13-risk-score\"}",
            "legendFormat": "{{le}}"
          }
        ]
      },
      {
        "title": "Success Rate by Tier",
        "type": "graph",
        "targets": [
          {
            "expr": "sum(rate(api_agent_executions_total{agent_id=\"agent-13-risk-score\", status=\"success\"}[5m])) by (user_tier) / sum(rate(api_agent_executions_total{agent_id=\"agent-13-risk-score\"}[5m])) by (user_tier) * 100",
            "legendFormat": "{{user_tier}}"
          }
        ]
      },
      {
        "title": "Top Error Types",
        "type": "table",
        "targets": [
          {
            "expr": "topk(10, sum(rate(api_agent_executions_total{agent_id=\"agent-13-risk-score\", status=\"error\"}[1h])) by (error_type))",
            "legendFormat": "{{error_type}}"
          }
        ]
      }
    ]
  }
}
```

## Alerting Rules

### Critical Alerts
```yaml
groups:
  - name: stockon_api_critical
    rules:
      - alert: HighErrorRate
        expr: sum(rate(api_requests_total{status_code=~"5.."}[5m])) / sum(rate(api_requests_total[5m])) > 0.05
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value | humanizePercentage }} for the last 5 minutes"
          
      - alert: HighResponseTime
        expr: histogram_quantile(0.95, sum(rate(api_request_duration_seconds_bucket[5m])) by (le)) > 2
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High response time detected"
          description: "95th percentile response time is {{ $value }}s"
          
      - alert: LowAvailability
        expr: up{job="stockon-api"} < 1
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "API service is down"
          description: "API service {{ $labels.instance }} is down"
          
      - alert: HighAuthenticationFailure
        expr: sum(rate(api_auth_failure_total[5m])) > 10
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "High authentication failure rate"
          description: "Authentication failures: {{ $value }}/min"
          
      - alert: DatabaseConnectionFailure
        expr: up{job="postgresql"} < 1
        for: 30s
        labels:
          severity: critical
        annotations:
          summary: "Database connection failed"
          description: "Database service is unavailable"
```

### Business Alerts
```yaml
groups:
  - name: stockon_api_business
    rules:
      - alert: LowUserRegistration
        expr: increase(user_registrations_total[1h]) < 5
        for: 30m
        labels:
          severity: warning
        annotations:
          summary: "Low user registration rate"
          description: "Less than 5 new users registered in the last hour"
          
      - alert: HighAgentFailureRate
        expr: sum(rate(api_agent_executions_total{status="error"}[10m])) by (agent_id) / sum(rate(api_agent_executions_total[10m])) by (agent_id) > 0.1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High agent failure rate"
          description: "Agent {{ $labels.agent_id }} has failure rate of {{ $value | humanizePercentage }}"
          
      - alert: UnusualTrafficPattern
        expr: abs(sum(rate(api_requests_total[5m])) - avg_over_time(sum(rate(api_requests_total[5m]))[1h:5m])) > avg_over_time(sum(rate(api_requests_total[5m]))[1h:5m]) * 2
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Unusual traffic pattern detected"
          description: "Traffic is {{ $value }}x higher than normal"
```

## Log Aggregation

### Structured Logging
```typescript
interface APILogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  service: string;
  version: string;
  request_id: string;
  user_id?: string;
  session_id?: string;
  method: string;
  path: string;
  user_agent?: string;
  ip_address: string;
  status_code: number;
  response_time: number;
  error_code?: string;
  error_message?: string;
  metadata?: Record<string, any>;
}

class StructuredLogger {
  logRequest(entry: APILogEntry): void {
    // Format as JSON for structured logging
    const logEntry = JSON.stringify({
      timestamp: entry.timestamp,
      level: 'info',
      service: 'stockon-api',
      version: entry.version,
      request_id: entry.request_id,
      user_id: entry.user_id,
      http: {
        method: entry.method,
        path: entry.path,
        status_code: entry.status_code,
        response_time: entry.response_time,
        user_agent: entry.user_agent,
        ip_address: entry.ip_address
      },
      ...(entry.error_code && {
        error: {
          code: entry.error_code,
          message: entry.error_message
        }
      }),
      ...(entry.metadata && { metadata: entry.metadata })
    });
    
    // Send to log aggregator
    this.sendToLogAggregator(logEntry);
  }
  
  logError(error: Error, context: Partial<APILogEntry>): void {
    const logEntry: APILogEntry = {
      timestamp: new Date().toISOString(),
      level: 'error',
      service: 'stockon-api',
      version: context.version || 'v1',
      request_id: context.request_id || 'unknown',
      method: context.method || 'UNKNOWN',
      path: context.path || 'unknown',
      status_code: context.status_code || 500,
      response_time: context.response_time || 0,
      ip_address: context.ip_address || 'unknown',
      error_code: error.name,
      error_message: error.message,
      metadata: {
        stack: error.stack,
        ...context.metadata
      }
    };
    
    this.logRequest(logEntry);
  }
  
  logBusinessEvent(event: string, data: Record<string, any>): void {
    const logEntry = JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      service: 'stockon-api',
      event_type: 'business',
      event_name: event,
      data,
      request_id: data.request_id || 'unknown'
    });
    
    this.sendToLogAggregator(logEntry);
  }
}
```

### ELK Stack Configuration
```yaml
# Logstash configuration
input {
  beats {
    port => 5044
  }
}

filter {
  # Parse JSON logs
  json {
    source => "message"
  }
  
  # Extract request details
  if [http] {
    mutate {
      add_field => {
        "request_method" => "%{[http][method]}"
        "request_path" => "%{[http][path]}"
        "response_status" => "%{[http][status_code]}"
        "response_time" => "%{[http][response_time]}"
        "client_ip" => "%{[http][ip_address]}"
      }
    }
  }
  
  # Parse error logs
  if [error] {
    mutate {
      add_field => {
        "error_type" => "%{[error][code]}"
        "error_message" => "%{[error][message]}"
      }
    }
  }
  
  # Add geo-location for IP addresses
  if [client_ip] {
    geoip {
      source => "client_ip"
      target => "geoip"
    }
  }
  
  # User agent parsing
  if [http][user_agent] {
    useragent {
      source => "[http][user_agent]"
      target => "user_agent"
    }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "stockon-api-%{+YYYY.MM.dd}"
  }
  
  # Debug output
  stdout {
    codec => rubydebug
  }
}
```

## Distributed Tracing

### OpenTelemetry Integration
```typescript
import { trace, metrics, SpanStatusCode } from '@opentelemetry/api';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

class DistributedTracer {
  private tracer = trace.getTracer('stockon-api');
  
  async traceRequest(
    operation: string,
    callback: (span: any) => Promise<any>
  ): Promise<any> {
    return await this.tracer.startSpan(operation, async (span) => {
      try {
        const result = await callback(span);
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error.message
        });
        span.setAttribute('error', true);
        span.setAttribute('error.message', error.message);
        span.setAttribute('error.stack', error.stack);
        throw error;
      } finally {
        span.end();
      }
    });
  }
  
  traceAgentExecution(
    agentId: string,
    userId: string,
    requestData: any,
    callback: (span: any) => Promise<any>
  ): Promise<any> {
    return this.traceRequest(`agent_execution_${agentId}`, async (span) => {
      // Set span attributes
      span.setAttribute('agent.id', agentId);
      span.setAttribute('user.id', userId);
      span.setAttribute('agent.request.size', JSON.stringify(requestData).length);
      
      // Add custom attributes based on agent type
      if (agentId === 'agent-13-risk-score') {
        span.setAttribute('agent.type', 'risk_assessment');
        span.setAttribute('risk.assessment.request', true);
      }
      
      if (agentId === 'agent-72-financial-analyzer') {
        span.setAttribute('agent.type', 'financial_analysis');
        span.setAttribute('financial.analysis.request', true);
      }
      
      return await callback(span);
    });
  }
  
  traceDatabaseQuery(
    queryType: string,
    table: string,
    callback: (span: any) => Promise<any>
  ): Promise<any> {
    return this.traceRequest(`db_${queryType}`, async (span) => {
      span.setAttribute('db.type', 'postgresql');
      span.setAttribute('db.table', table);
      span.setAttribute('db.operation', queryType);
      
      return await callback(span);
    });
  }
}

// Usage in edge function
const tracer = new DistributedTracer();

Deno.serve(async (req) => {
  return await tracer.traceRequest('http_request', async (span) => {
    // Add request attributes
    span.setAttribute('http.method', req.method);
    span.setAttribute('http.url', req.url);
    
    try {
      // Trace agent execution
      const result = await tracer.traceAgentExecution(
        'agent-13-risk-score',
        userId,
        requestData,
        async (agentSpan) => {
          // Actual agent execution
          const result = await executeAgent(requestData);
          agentSpan.setAttribute('agent.response.size', JSON.stringify(result).length);
          return result;
        }
      );
      
      span.setStatus({ code: SpanStatusCode.OK });
      return new Response(JSON.stringify({ data: result }), {
        headers: { 'Content-Type': 'application/json' }
      });
      
    } catch (error) {
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error.message
      });
      throw error;
    }
  });
});
```

## Performance Monitoring

### Real User Monitoring (RUM)
```typescript
class RealUserMonitoring {
  constructor() {
    this.initializeRUM();
  }
  
  private initializeRUM(): void {
    // Monitor page load performance
    this.monitorPageLoad();
    
    // Monitor API call performance
    this.monitorAPICalls();
    
    // Monitor user interactions
    this.monitorUserInteractions();
  }
  
  private monitorPageLoad(): void {
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      this.trackPerformanceMetric('page_load_time', navigation.loadEventEnd - navigation.navigationStart);
      this.trackPerformanceMetric('dom_content_loaded', navigation.domContentLoadedEventEnd - navigation.navigationStart);
      this.trackPerformanceMetric('first_paint', performance.getEntriesByType('paint')[0]?.startTime || 0);
    });
  }
  
  private monitorAPICalls(): void {
    // Patch fetch to monitor API calls
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const startTime = performance.now();
      const url = args[0];
      
      try {
        const response = await originalFetch(...args);
        const endTime = performance.now();
        
        this.trackAPICall({
          url: typeof url === 'string' ? url : url.toString(),
          method: args[1]?.method || 'GET',
          status: response.status,
          duration: endTime - startTime,
          timestamp: new Date().toISOString()
        });
        
        return response;
      } catch (error) {
        const endTime = performance.now();
        
        this.trackAPICall({
          url: typeof url === 'string' ? url : url.toString(),
          method: args[1]?.method || 'GET',
          status: 0,
          duration: endTime - startTime,
          error: error.message,
          timestamp: new Date().toISOString()
        });
        
        throw error;
      }
    };
  }
  
  private trackAPICall(call: APICallMetric): void {
    // Send to analytics service
    fetch('/api/analytics/rum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'api_call',
        data: call
      })
    });
  }
  
  private trackPerformanceMetric(name: string, value: number): void {
    // Send performance metric
    fetch('/api/analytics/rum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'performance',
        data: {
          name,
          value,
          timestamp: new Date().toISOString()
        }
      })
    });
  }
}
```

## Health Checks

### Comprehensive Health Check System
```typescript
interface HealthCheck {
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  responseTime: number;
  error?: string;
  metadata?: Record<string, any>;
}

interface HealthStatus {
  overall: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  uptime: number;
  checks: HealthCheck[];
  dependencies: {
    database: HealthCheck;
    redis: HealthCheck;
    external_apis: HealthCheck[];
  };
}

class HealthChecker {
  private startTime = Date.now();
  
  async performHealthCheck(): Promise<HealthStatus> {
    const checks = await Promise.allSettled([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkExternalAPIs(),
      this.checkDiskSpace(),
      this.checkMemory(),
      this.checkRateLimits()
    ]);
    
    const healthChecks: HealthCheck[] = checks.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          name: `check_${index}`,
          status: 'unhealthy',
          responseTime: 0,
          error: result.reason.message
        };
      }
    });
    
    const overall = this.calculateOverallStatus(healthChecks);
    
    return {
      overall,
      timestamp: new Date().toISOString(),
      version: process.env.API_VERSION || 'v1',
      uptime: Date.now() - this.startTime,
      checks: healthChecks,
      dependencies: {
        database: healthChecks.find(c => c.name === 'database')!,
        redis: healthChecks.find(c => c.name === 'redis')!,
        external_apis: healthChecks.filter(c => c.name.startsWith('external_api'))
      }
    };
  }
  
  private async checkDatabase(): Promise<HealthCheck> {
    const startTime = Date.now();
    
    try {
      // Simple query to test database connection
      const result = await this.database.query('SELECT 1');
      
      return {
        name: 'database',
        status: result.length === 1 ? 'healthy' : 'degraded',
        responseTime: Date.now() - startTime
      };
    } catch (error) {
      return {
        name: 'database',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        error: error.message
      };
    }
  }
  
  private async checkRedis(): Promise<HealthCheck> {
    const startTime = Date.now();
    
    try {
      await this.redis.ping();
      
      return {
        name: 'redis',
        status: 'healthy',
        responseTime: Date.now() - startTime
      };
    } catch (error) {
      return {
        name: 'redis',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        error: error.message
      };
    }
  }
  
  private calculateOverallStatus(checks: HealthCheck[]): 'healthy' | 'degraded' | 'unhealthy' {
    const unhealthyCount = checks.filter(c => c.status === 'unhealthy').length;
    const degradedCount = checks.filter(c => c.status === 'degraded').length;
    
    if (unhealthyCount > 0) return 'unhealthy';
    if (degradedCount > 0) return 'degraded';
    return 'healthy';
  }
}
```

This comprehensive monitoring and analytics solution provides complete visibility into the API's performance, usage patterns, and business metrics, enabling proactive monitoring and optimization.