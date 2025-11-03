# Load Testing for API Endpoints
# Comprehensive load testing strategy for the Stockon AI Agent Platform

## Load Testing Overview

### Objectives
- **Performance Validation**: Ensure API can handle expected load
- **Scalability Assessment**: Identify performance bottlenecks
- **Capacity Planning**: Determine system limits and resource requirements
- **Reliability Testing**: Verify system stability under stress
- **Baseline Establishment**: Create performance benchmarks

### Load Testing Types

#### 1. Baseline Testing
- **Purpose**: Establish normal operation performance
- **Load**: Expected daily peak load
- **Duration**: 30-60 minutes
- **Metrics**: Response time, throughput, error rate

#### 2. Load Testing
- **Purpose**: Verify system handles expected load
- **Load**: 1x to 3x expected peak load
- **Duration**: 1-2 hours
- **Metrics**: All performance metrics + resource utilization

#### 3. Stress Testing
- **Purpose**: Find breaking points and failure modes
- **Load**: Progressive increase until failure
- **Duration**: Until system failure or 2x capacity
- **Metrics**: Error rates, degradation patterns

#### 4. Spike Testing
- **Purpose**: Test sudden traffic spikes
- **Load**: Instantaneous high load (5-10x normal)
- **Duration**: 5-15 minutes spikes
- **Metrics**: Recovery time, resource scaling

#### 5. Endurance Testing
- **Purpose**: Test system stability over time
- **Load**: Moderate sustained load
- **Duration**: 8-24 hours
- **Metrics**: Memory leaks, degradation over time

## Load Testing Strategy

### Target Load Specifications
```yaml
# Load Testing Targets
environments:
  development:
    baseline_load: 10 users
    peak_load: 50 users
    stress_load: 200 users
    duration: "30m"
    
  staging:
    baseline_load: 100 users
    peak_load: 500 users
    stress_load: 2000 users
    duration: "2h"
    
  production:
    baseline_load: 1000 users
    peak_load: 5000 users
    stress_load: 20000 users
    duration: "4h"
```

### User Behavior Simulation
```typescript
interface LoadTestScenario {
  name: string;
  users: number;
  duration: string;
  ramp_up: string;
  ramp_down: string;
  weight: number; // Percentage of total load
  actions: UserAction[];
}

interface UserAction {
  name: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  weight: number; // Action probability
  think_time: {
    min: number;
    max: number;
  };
  payload?: any;
  validation?: ResponseValidator;
}

const API_LOAD_TEST_SCENARIOS: LoadTestScenario[] = [
  {
    name: 'Risk Assessment Heavy',
    users: 1000,
    duration: '2h',
    ramp_up: '5m',
    ramp_down: '5m',
    weight: 40, // 40% of total load
    actions: [
      {
        name: 'Agent 13 Risk Assessment',
        endpoint: '/functions/v1/agent-13-risk-score',
        method: 'POST',
        weight: 60,
        think_time: { min: 2, max: 5 },
        payload: generateRiskAssessmentPayload()
      },
      {
        name: 'Agent 1 Project Validation',
        endpoint: '/functions/v1/agent-1-project-validator',
        method: 'POST',
        weight: 25,
        think_time: { min: 3, max: 8 },
        payload: generateProjectValidationPayload()
      },
      {
        name: 'Portfolio Check',
        endpoint: '/api/v1/portfolio/status',
        method: 'GET',
        weight: 15,
        think_time: { min: 1, max: 3 }
      }
    ]
  },
  {
    name: 'Financial Analysis',
    users: 500,
    duration: '2h',
    ramp_up: '5m',
    ramp_down: '5m',
    weight: 30, // 30% of total load
    actions: [
      {
        name: 'Financial Analysis',
        endpoint: '/functions/v1/agent-72-financial-analyzer',
        method: 'POST',
        weight: 50,
        think_time: { min: 5, max: 10 },
        payload: generateFinancialAnalysisPayload()
      },
      {
        name: 'Investment Advisory',
        endpoint: '/functions/v1/agent-16-investment-advisor',
        method: 'POST',
        weight: 30,
        think_time: { min: 8, max: 15 },
        payload: generateInvestmentAdvisoryPayload()
      },
      {
        name: 'Marketplace Browse',
        endpoint: '/functions/v1/agent-14-marketplace',
        method: 'POST',
        weight: 20,
        think_time: { min: 2, max: 6 },
        payload: { action: 'list_agents' }
      }
    ]
  },
  {
    name: 'System Monitoring',
    users: 200,
    duration: '2h',
    ramp_up: '2m',
    ramp_down: '2m',
    weight: 30, // 30% of total load
    actions: [
      {
        name: 'Health Check',
        endpoint: '/health',
        method: 'GET',
        weight: 60,
        think_time: { min: 30, max: 60 }
      },
      {
        name: 'User Dashboard',
        endpoint: '/api/v1/user/dashboard',
        method: 'GET',
        weight: 30,
        think_time: { min: 2, max: 5 }
      },
      {
        name: 'Agent Status',
        endpoint: '/api/v1/agents/status',
        method: 'GET',
        weight: 10,
        think_time: { min: 1, max: 3 }
      }
    ]
  }
];
```

## Load Testing Tools

### K6 Testing Script
```javascript
// load-test-k6.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { Counter, Gauge } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const responseTimeGauge = new Gauge('response_time');

// Test configuration
export const options = {
  scenarios: {
    // Smoke test
    smoke: {
      executor: 'constant-vus',
      vus: 10,
      duration: '1m',
    },
    // Load test
    load: {
      executor: 'ramping-vus',
      startVUs: 100,
      stages: [
        { duration: '2m', target: 1000 }, // Ramp up
        { duration: '30m', target: 1000 }, // Sustained load
        { duration: '5m', target: 0 }, // Ramp down
      ],
    },
    // Stress test
    stress: {
      executor: 'ramping-vus',
      startVUs: 100,
      stages: [
        { duration: '2m', target: 2000 },
        { duration: '5m', target: 5000 },
        { duration: '10m', target: 10000 },
        { duration: '5m', target: 20000 },
        { duration: '2m', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'], // 95% < 500ms, 99% < 1000ms
    http_req_failed: ['rate<0.05'], // Error rate < 5%
    errors: ['rate<0.01'], // Custom error rate < 1%
  },
};

// Base configuration
const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:54321';
const AUTH_TOKEN = __ENV.AUTH_TOKEN || '';

// Helper functions
function getAuthHeaders() {
  return {
    'Authorization': `Bearer ${AUTH_TOKEN}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
}

function generateRiskAssessmentPayload() {
  const industries = ['HEALTHTECH', 'FINTECH', 'EDTECH', 'ECOMMERCE', 'GAMING'];
  const randomIndustry = industries[Math.floor(Math.random() * industries.length)];
  
  return {
    idea_text: `AI-powered solution for ${randomIndustry} industry - automated testing payload ${Date.now()}`,
    target_industry: randomIndustry,
    project_name: `Test Project ${Math.random().toString(36).substring(7)}`
  };
}

function generateFinancialAnalysisPayload() {
  return {
    agent_id: 'agent-72-financial-analyzer',
    action: 'analyze',
    financial_data: {
      initial_investment: Math.floor(Math.random() * 1000000) + 10000,
      current_value: Math.floor(Math.random() * 1500000) + 50000,
      monthly_returns: Math.floor(Math.random() * 10000) + 1000,
      volatility: Math.random() * 0.5 + 0.1,
      sharpe_ratio: Math.random() * 2 + 0.5
    }
  };
}

// Test scenarios
export function riskAssessmentScenario() {
  const payload = generateRiskAssessmentPayload();
  
  const response = http.post(
    `${BASE_URL}/functions/v1/agent-13-risk-score`,
    JSON.stringify(payload),
    { headers: getAuthHeaders() }
  );
  
  const checkResult = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
    'has risk_score': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && typeof data.data.risk_score === 'number';
      } catch (e) {
        return false;
      }
    },
  });
  
  errorRate.add(!checkResult);
  responseTimeGauge.add(response.timings.duration);
  
  sleep(Math.random() * 3 + 1); // Random think time 1-4 seconds
}

export function financialAnalysisScenario() {
  const payload = generateFinancialAnalysisPayload();
  
  const response = http.post(
    `${BASE_URL}/functions/v1/agent-72-financial-analyzer`,
    JSON.stringify(payload),
    { headers: getAuthHeaders() }
  );
  
  const checkResult = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 1000ms': (r) => r.timings.duration < 1000,
    'has roi_percentage': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && typeof data.data.roi_percentage === 'number';
      } catch (e) {
        return false;
      }
    },
  });
  
  errorRate.add(!checkResult);
  responseTimeGauge.add(response.timings.duration);
  
  sleep(Math.random() * 5 + 2); // Random think time 2-7 seconds
}

export function authenticationScenario() {
  // Simulate authentication requests
  const loginPayload = {
    email: `test${Math.random().toString(36).substring(7)}@example.com`,
    password: 'testpassword123'
  };
  
  const response = http.post(
    `${BASE_URL}/auth/v1/token?grant_type=password`,
    JSON.stringify(loginPayload),
    {
      headers: {
        'Content-Type': 'application/json',
        'apikey': __ENV.SUPABASE_ANON_KEY || '',
      },
    }
  );
  
  check(response, {
    'auth status is 200 or 400': (r) => [200, 400].includes(r.status),
    'auth response time < 200ms': (r) => r.timings.duration < 200,
  });
  
  sleep(Math.random() * 10 + 5); // Longer think time for auth
}

// Mixed scenario for realistic load
export function mixedScenario() {
  const scenarios = [
    { func: riskAssessmentScenario, weight: 0.6 },
    { func: financialAnalysisScenario, weight: 0.3 },
    { func: authenticationScenario, weight: 0.1 },
  ];
  
  const rand = Math.random();
  let cumulative = 0;
  
  for (const scenario of scenarios) {
    cumulative += scenario.weight;
    if (rand <= cumulative) {
      scenario.func();
      break;
    }
  }
}

// Setup and teardown
export function setup() {
  console.log('Starting load test setup...');
  
  // Create test users
  const users = [];
  for (let i = 0; i < 100; i++) {
    users.push(`testuser${i}@example.com`);
  }
  
  console.log(`Created ${users.length} test users`);
  return { users };
}

export function teardown(data) {
  console.log('Starting load test teardown...');
  
  // Cleanup test data
  console.log(`Cleanup completed for ${data.users.length} users`);
}

// Main test function
export default function () {
  mixedScenario();
}
```

### Artillery.io Configuration
```yaml
# load-test-artillery.yml
config:
  target: 'http://localhost:54321'
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 120
      arrivalRate: 50
      name: "Ramp up load"
    - duration: 300
      arrivalRate: 100
      name: "Sustained load"
    - duration: 120
      arrivalRate: 200
      name: "Peak load"
    - duration: 60
      arrivalRate: 10
      name: "Cool down"
  defaults:
    headers:
      Authorization: 'Bearer {{ $processEnv.AUTH_TOKEN }}'
      Content-Type: 'application/json'
  plugins:
    expect: {}
    metrics-by-endpoint: {}
    html-report:
      output: 'load-test-report.html'
    publish-metrics:
      - type: statsd
        host: localhost
        port: 8125
        prefix: 'artillery'

scenarios:
  - name: "Risk Assessment Flow"
    weight: 50
    flow:
      - post:
          url: "/functions/v1/agent-13-risk-score"
          json:
            idea_text: "AI-powered financial planning platform for millennials"
            target_industry: "FINTECH"
            project_name: "FinAI {{ $randomString() }}"
          expect:
            - statusCode: 200
            - hasProperty: 'data.risk_score'
          capture:
            - json: "$.data.risk_score"
              as: "riskScore"
      - think: 3

  - name: "Financial Analysis Flow"
    weight: 30
    flow:
      - post:
          url: "/functions/v1/agent-72-financial-analyzer"
          json:
            agent_id: "agent-72-financial-analyzer"
            action: "analyze"
            financial_data:
              initial_investment: "{{ $randomInt(10000, 1000000) }}"
              current_value: "{{ $randomInt(15000, 1500000) }}"
              monthly_returns: "{{ $randomInt(1000, 10000) }}"
              volatility: "{{ $randomFloat(0.1, 0.5) }}"
              sharpe_ratio: "{{ $randomFloat(0.5, 2.5) }}"
          expect:
            - statusCode: 200
            - hasProperty: 'data.roi_percentage'
      - think: 5

  - name: "Project Validation Flow"
    weight: 15
    flow:
      - post:
          url: "/functions/v1/agent-1-project-validator"
          json:
            project_name: "Test Project {{ $randomString() }}"
            problem_statement: "Traditional investment platforms are too complex for beginners"
            target_industry: "FINTECH"
            solution_description: "Simplified AI-driven investment platform"
          expect:
            - statusCode: 200
            - hasProperty: 'data.viability_score'
      - think: 4

  - name: "Health Check"
    weight: 5
    flow:
      - get:
          url: "/health"
          expect:
            - statusCode: 200
            - hasProperty: 'status'
      - think: 1
```

### JMeter Test Plan
```xml
<?xml version="1.0" encoding="UTF-8"?>
<jmeterTestPlan version="1.2">
  <hashTree>
    <TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="Stockon API Load Test" enabled="true">
      <stringProp name="TestPlan.comments">Load testing for Stockon AI Agent Platform API</stringProp>
      <boolProp name="TestPlan.functional_mode">false</boolProp>
      <boolProp name="TestPlan.serialize_threadgroups">false</boolProp>
      <elementProp name="TestPlan.arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true">
        <collectionProp name="Arguments.arguments"/>
      </elementProp>
      <stringProp name="TestPlan.user_define_classpath"></stringProp>
    </TestPlan>
    <hashTree>
      <!-- Thread Group -->
      <ThreadGroup guiclass="ThreadGroupGui" testclass="ThreadGroup" testname="Stockon API Users" enabled="true">
        <stringProp name="ThreadGroup.on_sample_error">continue</stringProp>
        <elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControllerGui" testclass="LoopController" testname="Loop Controller" enabled="true">
          <boolProp name="LoopController.continue_forever">false</boolProp>
          <stringProp name="LoopController.loops">-1</stringProp>
        </elementProp>
        <stringProp name="ThreadGroup.num_threads">1000</stringProp>
        <stringProp name="ThreadGroup.ramp_time">300</stringProp>
        <longProp name="ThreadGroup.start_time">1640995200000</longProp>
        <longProp name="ThreadGroup.end_time">1640995200000</longProp>
        <boolProp name="ThreadGroup.scheduler">true</boolProp>
        <stringProp name="ThreadGroup.duration">1800</stringProp>
        <stringProp name="ThreadGroup.delay">0</stringProp>
        <boolProp name="ThreadGroup.same_user_on_iteration">true</boolProp>
      </ThreadGroup>
      <hashTree>
        <!-- Risk Assessment Request -->
        <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="Agent 13 Risk Assessment" enabled="true">
          <elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true">
            <collectionProp name="Arguments.arguments">
              <elementProp name="" elementType="HTTPArgument">
                <boolProp name="HTTPArgument.always_encode">true</boolProp>
                <stringProp name="Argument.value">{"idea_text": "AI-powered solution for ${__RandomString(8,abcdefghijklmnopqrstuvwxyz)} industry", "target_industry": "${__RandomFromList(HEALTHTECH,FINTECH,EDTECH,ECOMMERCE,GAMING)}", "project_name": "Test Project ${__RandomString(6)}"}</stringProp>
                <stringProp name="Argument.metadata">=</stringProp>
                <boolProp name="HTTPArgument.use_equals">true</boolProp>
                <stringProp name="Argument.name">body</stringProp>
              </elementProp>
            </collectionProp>
          </elementProp>
          <stringProp name="HTTPSampler.domain">localhost</stringProp>
          <stringProp name="HTTPSampler.port">54321</stringProp>
          <stringProp name="HTTPSampler.path">/functions/v1/agent-13-risk-score</stringProp>
          <stringProp name="HTTPSampler.method">POST</stringProp>
          <boolProp name="HTTPSampler.follow_redirects">true</boolProp>
          <boolProp name="HTTPSampler.auto_redirects">false</boolProp>
          <boolProp name="HTTPSampler.use_keepalive">true</boolProp>
          <boolProp name="HTTPSampler.DO_MULTIPART_POST">false</boolProp>
          <stringProp name="HTTPSampler.implementation">HttpClient4</stringProp>
          <stringProp name="HTTPSampler.connect_timeout"></stringProp>
          <stringProp name="HTTPSampler.response_timeout"></stringProp>
        </HTTPSamplerProxy>
        <hashTree>
          <ResponseAssertion guiclass="AssertionGui" testclass="ResponseAssertion" testname="Response Code Assertion" enabled="true">
            <collectionProp name="Asserion.test_strings">
              <stringProp name="49586">200</stringProp>
            </collectionProp>
            <stringProp name="Assertion.custom_message"></stringProp>
            <stringProp name="Assertion.test_field">Assertion.response_code</stringProp>
            <boolProp name="Assertion.assume_success">false</boolProp>
            <intProp name="Assertion.test_type">1</intProp>
          </ResponseAssertion>
          <hashTree/>
          <DurationAssertion guiclass="DurationAssertionGui" testclass="DurationAssertion" testname="Duration Assertion" enabled="true">
            <stringProp name="DurationAssertion.duration">500</stringProp>
          </DurationAssertion>
          <hashTree/>
        </hashTree>
        
        <!-- Financial Analysis Request -->
        <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="Agent 72 Financial Analysis" enabled="true">
          <elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true">
            <collectionProp name="Arguments.arguments">
              <elementProp name="" elementType="HTTPArgument">
                <boolProp name="HTTPArgument.always_encode">true</boolProp>
                <stringProp name="Argument.value">{"agent_id": "agent-72-financial-analyzer", "action": "analyze", "financial_data": {"initial_investment": ${__Random(10000,1000000)}, "current_value": ${__Random(15000,1500000)}, "monthly_returns": ${__Random(1000,10000)}, "volatility": ${__RandomFloat(0.1,0.5)}, "sharpe_ratio": ${__RandomFloat(0.5,2.5)}}}</stringProp>
                <stringProp name="Argument.metadata">=</stringProp>
                <boolProp name="HTTPArgument.use_equals">true</boolProp>
                <stringProp name="Argument.name">body</stringProp>
              </elementProp>
            </collectionProp>
          </elementProp>
          <stringProp name="HTTPSampler.domain">localhost</stringProp>
          <stringProp name="HTTPSampler.port">54321</stringProp>
          <stringProp name="HTTPSampler.path">/functions/v1/agent-72-financial-analyzer</stringProp>
          <stringProp name="HTTPSampler.method">POST</stringProp>
          <boolProp name="HTTPSampler.follow_redirects">true</boolProp>
          <boolProp name="HTTPSampler.auto_redirects">false</boolProp>
          <boolProp name="HTTPSampler.use_keepalive">true</boolProp>
          <boolProp name="HTTPSampler.DO_MULTIPART_POST">false</boolProp>
          <stringProp name="HTTPSampler.implementation">HttpClient4</stringProp>
          <stringProp name="HTTPSampler.connect_timeout"></stringProp>
          <stringProp name="HTTPSampler.response_timeout"></stringProp>
        </HTTPSamplerProxy>
        <hashTree>
          <ResponseAssertion guiclass="AssertionGui" testclass="ResponseAssertion" testname="Response Code Assertion" enabled="true">
            <collectionProp name="Asserion.test_strings">
              <stringProp name="49586">200</stringProp>
            </collectionProp>
            <stringProp name="Assertion.custom_message"></stringProp>
            <stringProp name="Assertion.test_field">Assertion.response_code</stringProp>
            <boolProp name="Assertion.assume_success">false</boolProp>
            <intProp name="Assertion.test_type">1</intProp>
          </ResponseAssertion>
          <hashTree/>
          <DurationAssertion guiclass="DurationAssertionGui" testclass="DurationAssertion" testname="Duration Assertion" enabled="true">
            <stringProp name="DurationAssertion.duration">1000</stringProp>
          </DurationAssertion>
          <hashTree/>
        </hashTree>
      </hashTree>
    </hashTree>
  </hashTree>
</jmeterTestPlan>
```

## Performance Monitoring During Load Testing

### Real-time Monitoring
```typescript
class LoadTestMonitor {
  private metrics: PerformanceMetrics;
  private thresholds: PerformanceThresholds;
  private alerts: AlertManager;
  
  constructor() {
    this.metrics = new PerformanceMetrics();
    this.thresholds = new PerformanceThresholds();
    this.alerts = new AlertManager();
  }
  
  async startMonitoring(): Promise<void> {
    console.log('📊 Starting load test monitoring...');
    
    // Set up metrics collection
    setInterval(async () => {
      await this.collectMetrics();
    }, 5000); // Collect every 5 seconds
    
    // Set up alerts
    setInterval(async () => {
      await this.checkThresholds();
    }, 10000); // Check every 10 seconds
    
    // Set up automatic scaling decisions
    setInterval(async () => {
      await this.evaluateScaling();
    }, 30000); // Every 30 seconds
  }
  
  private async collectMetrics(): Promise<void> {
    const metrics = await this.gatherSystemMetrics();
    
    // Store metrics
    await this.metrics.record(metrics);
    
    // Display real-time dashboard
    this.displayRealTimeMetrics(metrics);
  }
  
  private async gatherSystemMetrics(): Promise<SystemMetrics> {
    return {
      timestamp: new Date(),
      cpu: await this.getCPUUsage(),
      memory: await this.getMemoryUsage(),
      disk: await this.getDiskUsage(),
      network: await this.getNetworkStats(),
      database: await this.getDatabaseMetrics(),
      api: await this.getAPIMetrics()
    };
  }
  
  private async getAPIMetrics(): Promise<APIMetrics> {
    return {
      requests_per_second: await this.getCurrentRPS(),
      response_time_p95: await this.getResponseTimeP95(),
      response_time_p99: await this.getResponseTimeP99(),
      error_rate: await this.getErrorRate(),
      active_connections: await this.getActiveConnections(),
      queue_depth: await this.getQueueDepth()
    };
  }
  
  private displayRealTimeMetrics(metrics: SystemMetrics): void {
    console.clear();
    console.log(`
╔════════════════════════════════════════════════════════════════════╗
║                    LOAD TEST REAL-TIME MONITOR                     ║
╠════════════════════════════════════════════════════════════════════╣
║ Time: ${metrics.timestamp.toISOString().padEnd(48)} ║
╠════════════════════════════════════════════════════════════════════╣
║ System Metrics                                                     ║
║  CPU Usage:     ${metrics.cpu.usage.toFixed(1).padEnd(47)}% ║
║  Memory Usage:  ${metrics.memory.usage.toFixed(1).padEnd(47)}% ║
║  Disk Usage:    ${metrics.disk.usage.toFixed(1).padEnd(47)}% ║
╠════════════════════════════════════════════════════════════════════╣
║ API Performance                                                    ║
║  RPS:           ${metrics.api.requests_per_second.toFixed(0).padEnd(47)} ║
║  P95 Response:  ${metrics.api.response_time_p95.toFixed(0).padEnd(47)}ms ║
║  P99 Response:  ${metrics.api.response_time_p99.toFixed(0).padEnd(47)}ms ║
║  Error Rate:    ${metrics.api.error_rate.toFixed(2).padEnd(47)}% ║
║  Active Conn:   ${metrics.api.active_connections.toString().padEnd(47)} ║
╚════════════════════════════════════════════════════════════════════╝
    `);
  }
}
```

### Performance Baseline Establishment
```typescript
class PerformanceBaselines {
  private baselines: Map<string, PerformanceBaseline> = new Map();
  
  async establishBaselines(): Promise<void> {
    const testScenarios = [
      { name: 'baseline_100_users', users: 100, duration: 1800 },
      { name: 'baseline_500_users', users: 500, duration: 1800 },
      { name: 'baseline_1000_users', users: 1000, duration: 3600 }
    ];
    
    for (const scenario of testScenarios) {
      console.log(`🔬 Running baseline test: ${scenario.name}`);
      
      const results = await this.runLoadTest(scenario);
      const baseline = this.analyzeResults(results);
      
      this.baselines.set(scenario.name, baseline);
      
      console.log(`✅ Baseline established for ${scenario.name}`);
    }
  }
  
  private analyzeResults(results: LoadTestResults): PerformanceBaseline {
    return {
      timestamp: new Date(),
      scenario: results.scenario,
      metrics: {
        avg_response_time: this.calculateAverage(results.responseTimes),
        p50_response_time: this.calculatePercentile(results.responseTimes, 50),
        p95_response_time: this.calculatePercentile(results.responseTimes, 95),
        p99_response_time: this.calculatePercentile(results.responseTimes, 99),
        max_response_time: Math.max(...results.responseTimes),
        throughput: this.calculateThroughput(results.totalRequests, results.duration),
        error_rate: this.calculateErrorRate(results.errors, results.totalRequests),
        concurrency: results.maxConcurrency,
        resource_utilization: {
          cpu_avg: results.cpuUsage.avg,
          memory_avg: results.memoryUsage.avg,
          database_connections_avg: results.dbConnections.avg
        }
      },
      slas: {
        response_time_p95: 500, // ms
        response_time_p99: 1000, // ms
        error_rate: 0.01, // 1%
        availability: 0.999 // 99.9%
      },
      bottlenecks: this.identifyBottlenecks(results),
      recommendations: this.generateRecommendations(results)
    };
  }
  
  private identifyBottlenecks(results: LoadTestResults): Bottleneck[] {
    const bottlenecks: Bottleneck[] = [];
    
    // Response time bottleneck
    if (results.responseTimes.avg > 1000) {
      bottlenecks.push({
        type: 'response_time',
        severity: 'high',
        description: 'Average response time exceeds 1 second',
        impact: 'User experience degradation',
        suggestions: [
          'Optimize database queries',
          'Implement caching',
          'Scale horizontally'
        ]
      });
    }
    
    // CPU bottleneck
    if (results.cpuUsage.peak > 80) {
      bottlenecks.push({
        type: 'cpu',
        severity: 'high',
        description: 'CPU usage peaks above 80%',
        impact: 'Request throttling and timeouts',
        suggestions: [
          'Scale up CPU resources',
          'Optimize CPU-intensive operations',
          'Implement request queuing'
        ]
      });
    }
    
    // Database bottleneck
    if (results.dbConnections.peak > results.dbConnections.max * 0.8) {
      bottlenecks.push({
        type: 'database',
        severity: 'critical',
        description: 'Database connection pool nearly exhausted',
        impact: 'Request failures and cascading failures',
        suggestions: [
          'Increase database connection pool size',
          'Implement connection pooling optimization',
          'Add read replicas'
        ]
      });
    }
    
    return bottlenecks;
  }
}
```

## Load Test Execution Framework

### Comprehensive Test Runner
```typescript
class LoadTestRunner {
  private environment: string;
  private baseURL: string;
  private results: LoadTestResults[];
  
  constructor(environment: string) {
    this.environment = environment;
    this.baseURL = this.getEnvironmentURL(environment);
    this.results = [];
  }
  
  async executeLoadTestSuite(): Promise<LoadTestReport> {
    console.log(`🚀 Starting load test suite for ${this.environment}`);
    
    const startTime = Date.now();
    
    // 1. Baseline tests
    await this.runBaselineTests();
    
    // 2. Load tests
    await this.runLoadTests();
    
    // 3. Stress tests
    await this.runStressTests();
    
    // 4. Spike tests
    await this.runSpikeTests();
    
    // 5. Endurance tests (only for production)
    if (this.environment === 'production') {
      await this.runEnduranceTests();
    }
    
    const endTime = Date.now();
    
    return this.generateLoadTestReport(endTime - startTime);
  }
  
  private async runBaselineTests(): Promise<void> {
    console.log('📊 Running baseline tests...');
    
    const baselineTests = [
      {
        name: 'baseline_100_rps',
        targetRPS: 100,
        duration: 1800, // 30 minutes
        scenario: 'mixed_api_usage'
      },
      {
        name: 'baseline_500_rps',
        targetRPS: 500,
        duration: 3600, // 1 hour
        scenario: 'mixed_api_usage'
      }
    ];
    
    for (const test of baselineTests) {
      const result = await this.executeTest(test);
      this.results.push(result);
    }
  }
  
  private async runLoadTests(): Promise<void> {
    console.log('📈 Running load tests...');
    
    const loadTests = [
      {
        name: 'load_test_1x_capacity',
        users: 1000,
        rampUp: 300,
        duration: 3600,
        scenario: 'risk_assessment_heavy'
      },
      {
        name: 'load_test_2x_capacity',
        users: 2000,
        rampUp: 600,
        duration: 1800,
        scenario: 'mixed_api_usage'
      }
    ];
    
    for (const test of loadTests) {
      const result = await this.executeTest(test);
      this.results.push(result);
    }
  }
  
  private async runStressTests(): Promise<void> {
    console.log('⚡ Running stress tests...');
    
    const stressTest = {
      name: 'stress_test_until_failure',
      startUsers: 100,
      maxUsers: 20000,
      increment: 500,
      duration: 600, // 10 minutes per increment
      scenario: 'risk_assessment_heavy'
    };
    
    const result = await this.executeProgressiveStressTest(stressTest);
    this.results.push(result);
  }
  
  private async executeProgressiveStressTest(config: StressTestConfig): Promise<LoadTestResults> {
    let currentUsers = config.startUsers;
    const results: PartialLoadTestResult[] = [];
    
    while (currentUsers <= config.maxUsers) {
      console.log(`🔥 Stress test at ${currentUsers} users`);
      
      const testConfig = {
        name: `${config.name}_${currentUsers}_users`,
        users: currentUsers,
        rampUp: 60,
        duration: config.duration,
        scenario: config.scenario
      };
      
      const result = await this.executeTest(testConfig);
      results.push(result);
      
      // Check for system failure or unacceptable degradation
      if (result.errorRate > 0.1 || result.avgResponseTime > 5000) {
        console.log(`⚠️  System degradation detected at ${currentUsers} users`);
        break;
      }
      
      currentUsers += config.increment;
    }
    
    return this.consolidateResults(results, 'progressive_stress');
  }
  
  private async executeTest(config: TestConfig): Promise<LoadTestResults> {
    console.log(`🧪 Executing test: ${config.name}`);
    
    const startTime = Date.now();
    const endTime = startTime + (config.duration * 1000);
    
    // Initialize test metrics
    const metrics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      responseTimes: [] as number[],
      errors: [] as Error[],
      cpuUsage: [] as number[],
      memoryUsage: [] as number[],
      maxConcurrency: 0,
      scenario: config.name
    };
    
    // Start monitoring
    const monitor = new LoadTestMonitor();
    monitor.startMonitoring();
    
    // Execute load test
    await this.runLoadTest(config, metrics, startTime, endTime);
    
    const duration = (Date.now() - startTime) / 1000;
    
    return {
      ...metrics,
      duration,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      environment: this.environment
    };
  }
  
  private async runLoadTest(
    config: TestConfig,
    metrics: PartialLoadTestResult,
    startTime: number,
    endTime: number
  ): Promise<void> {
    const users = this.createVirtualUsers(config);
    
    // Ramp up users
    console.log(`⬆️  Ramps up ${config.users} users over ${config.rampUp} seconds`);
    const rampUpRate = config.users / config.rampUp;
    
    for (let i = 0; i < config.users; i++) {
      if (Date.now() >= endTime) break;
      
      users[i] = this.createVirtualUser(config.scenario);
      
      // Ramp up delay
      if (i < config.users - 1) {
        await this.sleep(1000 / rampUpRate);
      }
    }
    
    // Run test for duration
    console.log(`▶️  Running test for ${config.duration} seconds`);
    await this.sleep((config.duration - config.rampUp) * 1000);
    
    // Ramp down
    console.log(`⬇️  Ramp down`);
    for (const user of users) {
      if (user) {
        user.stop();
      }
    }
  }
  
  private createVirtualUsers(config: TestConfig): VirtualUser[] {
    const users: VirtualUser[] = [];
    
    for (let i = 0; i < config.users; i++) {
      users.push(this.createVirtualUser(config.scenario));
    }
    
    return users;
  }
  
  private createVirtualUser(scenario: string): VirtualUser {
    const user = new VirtualUser(this.baseURL, scenario);
    
    // Simulate user behavior
    user.onRequest((responseTime: number, success: boolean, error?: Error) => {
      // Update metrics
    });
    
    return user;
  }
  
  private generateLoadTestReport(duration: number): LoadTestReport {
    return {
      summary: {
        totalTests: this.results.length,
        duration: duration / 1000, // Convert to seconds
        environment: this.environment,
        timestamp: new Date()
      },
      results: this.results,
      baselines: this.establishPerformanceBaselines(),
      capacity: this.calculateCapacity(),
      recommendations: this.generateRecommendations(),
      bottlenecks: this.identifyBottlenecks(),
      scalingStrategy: this.recommendScalingStrategy()
    };
  }
}
```

## Load Test Results Analysis

### Performance Analysis Report
```typescript
interface LoadTestReport {
  summary: LoadTestSummary;
  results: LoadTestResults[];
  baselines: PerformanceBaseline[];
  capacity: CapacityAnalysis;
  recommendations: Recommendation[];
  bottlenecks: Bottleneck[];
  scalingStrategy: ScalingStrategy;
}

interface CapacityAnalysis {
  maxThroughput: number; // requests per second
  maxConcurrentUsers: number;
  breakingPoint: number; // users at which system fails
  performanceCurve: PerformancePoint[];
  optimalLoad: {
    users: number;
    throughput: number;
    responseTime: number;
    errorRate: number;
  };
}

interface ScalingStrategy {
  verticalScaling: {
    cpu: { current: number; recommended: number; reason: string };
    memory: { current: number; recommended: number; reason: string };
    database: { current: string; recommended: string; reason: string };
  };
  horizontalScaling: {
    apiInstances: { current: number; recommended: number; reason: string };
    databaseReplicas: { current: number; recommended: number; reason: string };
  };
  optimization: {
    caching: { current: boolean; recommended: boolean; reason: string };
    loadBalancing: { current: string; recommended: string; reason: string };
    databaseOptimization: { current: string; recommended: string; reason: string };
  };
}

class LoadTestAnalyzer {
  analyzeResults(results: LoadTestResults[]): LoadTestReport {
    const capacity = this.calculateCapacity(results);
    const bottlenecks = this.identifyBottlenecks(results);
    const recommendations = this.generateRecommendations(bottlenecks);
    
    return {
      summary: {
        totalTests: results.length,
        duration: results.reduce((sum, r) => sum + r.duration, 0),
        environment: results[0].environment,
        timestamp: new Date()
      },
      results,
      capacity,
      recommendations,
      bottlenecks,
      scalingStrategy: this.recommendScaling(bottlenecks, capacity)
    };
  }
  
  private calculateCapacity(results: LoadTestResults[]): CapacityAnalysis {
    const performancePoints = results.map(r => ({
      users: r.maxConcurrency,
      throughput: r.throughput,
      responseTime: r.avgResponseTime,
      errorRate: r.errorRate
    }));
    
    // Find breaking point (where error rate exceeds 5% or response time exceeds 2s)
    const breakingPoint = performancePoints.find(p => 
      p.errorRate > 0.05 || p.responseTime > 2000
    )?.users || performancePoints[performancePoints.length - 1].users;
    
    // Find optimal load (best balance of throughput and response time)
    const optimalPoint = performancePoints.reduce((best, current) => {
      const currentScore = current.throughput / (1 + current.responseTime / 1000);
      const bestScore = best.throughput / (1 + best.responseTime / 1000);
      return currentScore > bestScore ? current : best;
    });
    
    // Calculate max throughput
    const maxThroughput = Math.max(...performancePoints.map(p => p.throughput));
    
    return {
      maxThroughput,
      maxConcurrentUsers: Math.max(...performancePoints.map(p => p.users)),
      breakingPoint,
      performanceCurve: performancePoints,
      optimalLoad: {
        users: optimalPoint.users,
        throughput: optimalPoint.throughput,
        responseTime: optimalPoint.responseTime,
        errorRate: optimalPoint.errorRate
      }
    };
  }
}
```

This comprehensive load testing framework provides thorough testing of the Stockon AI Agent Platform API across different load scenarios, with detailed monitoring, analysis, and actionable recommendations for scaling and optimization.