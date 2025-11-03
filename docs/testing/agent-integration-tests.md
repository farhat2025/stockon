# Agent Integration Testing Procedures

## Overview

This document outlines comprehensive testing procedures for validating agent interactions, API endpoints, and integration workflows in the STOCKON AI Platform. The testing strategy covers unit tests, integration tests, end-to-end tests, and performance testing.

## Testing Architecture

### Testing Pyramid
```
        /\
       /  \    E2E Tests (Few)
      /____\
     /      \   Integration Tests (Some)
    /________\
   /          \  Unit Tests (Many)
  /____________\
```

### Test Categories

1. **Unit Tests**: Individual agent functions and methods
2. **Integration Tests**: Agent-to-agent communication
3. **API Tests**: REST API endpoints
4. **E2E Tests**: Complete user workflows
5. **Performance Tests**: Load and stress testing
6. **Security Tests**: Authentication and authorization

## Environment Setup

### Test Configuration

```typescript
// tests/config/test-environment.ts
export const TEST_CONFIG = {
  SUPABASE_URL: 'http://localhost:54321',
  SUPABASE_ANON_KEY: 'test-anon-key',
  SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
  TEST_USER_EMAIL: 'test@example.com',
  TEST_USER_PASSWORD: 'testpassword123',
  AGENT_TIMEOUT: 30000,
  TEST_DATABASE_NAME: 'stockon_test'
};
```

### Test Database Setup

```sql
-- tests/setup/test-database.sql
-- Create test database
CREATE DATABASE stockon_test;

-- Set test environment
SET search_path TO stockon_test, public;

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";

-- Run schema migrations
\i tests/fixtures/schema.sql
\i tests/fixtures/seed-data.sql
```

## Unit Testing

### Agent Function Tests

#### Test Structure
```typescript
// tests/unit/agents/agent-13-risk-score.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { RiskScoreAgent } from '@/agents/agent-13-risk-score';
import { testDb } from '@/tests/utils/test-db';

describe('Agent-13 Risk Score', () => {
  let agent: RiskScoreAgent;
  let testData: any;

  beforeEach(async () => {
    agent = new RiskScoreAgent();
    testData = {
      idea_text: 'AI-powered healthcare platform for remote patient monitoring',
      target_industry: 'HEALTHCARE',
      project_name: 'HealthAI Platform'
    };
  });

  afterEach(async () => {
    await testDb.cleanup();
  });

  describe('validateInput', () => {
    it('should validate required parameters', async () => {
      const result = await agent.validateInput(testData);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject missing idea_text', async () => {
      const invalidData = { ...testData, idea_text: '' };
      const result = await agent.validateInput(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('idea_text is required');
    });

    it('should reject missing target_industry', async () => {
      const invalidData = { ...testData, target_industry: '' };
      const result = await agent.validateInput(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('target_industry is required');
    });

    it('should validate industry values', async () => {
      const invalidData = { ...testData, target_industry: 'INVALID_INDUSTRY' };
      const result = await agent.validateInput(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid industry value');
    });
  });

  describe('calculateRiskScore', () => {
    it('should calculate correct risk score for healthcare industry', async () => {
      const result = await agent.calculateRiskScore(testData);
      
      expect(result.risk_score).toBeGreaterThan(50);
      expect(result.risk_level).toBe('HIGH');
      expect(result.risk_factors).toContain('Healthcare industry requires FDA/regulatory compliance');
    });

    it('should calculate lower risk for SaaS industry', async () => {
      const saasData = { ...testData, target_industry: 'SAAS' };
      const result = await agent.calculateRiskScore(saasData);
      
      expect(result.risk_score).toBeLessThan(50);
      expect(result.risk_level).toBe('MEDIUM');
    });

    it('should handle edge cases for risk calculation', async () => {
      const edgeData = {
        idea_text: 'Simple website',
        target_industry: 'ECOMMERCE',
        project_name: 'Simple Shop'
      };
      
      const result = await agent.calculateRiskScore(edgeData);
      
      expect(result.risk_score).toBeGreaterThanOrEqual(0);
      expect(result.risk_score).toBeLessThanOrEqual(100);
      expect(['LOW', 'MEDIUM', 'HIGH']).toContain(result.risk_level);
    });
  });

  describe('processRequest', () => {
    it('should process valid request and return result', async () => {
      const result = await agent.processRequest(testData);
      
      expect(result.data).toBeDefined();
      expect(result.data.risk_score).toBeDefined();
      expect(result.data.risk_level).toBeDefined();
      expect(result.data.risk_factors).toBeDefined();
      expect(result.data.analysis).toBeDefined();
    });

    it('should handle database connection errors', async () => {
      // Mock database connection failure
      vi.spyOn(agent, 'getDatabaseConnection').mockRejectedValue(
        new Error('Database connection failed')
      );
      
      await expect(agent.processRequest(testData)).rejects.toThrow(
        'Database connection failed'
      );
    });
  });
});
```

#### Mock Database Utility

```typescript
// tests/utils/mock-database.ts
import { createClient } from '@supabase/supabase-js';
import { TEST_CONFIG } from '@/tests/config/test-environment';

export class MockDatabase {
  private client: any;
  
  constructor() {
    this.client = createClient(
      TEST_CONFIG.SUPABASE_URL,
      TEST_CONFIG.SUPABASE_SERVICE_ROLE_KEY
    );
  }

  async insert(table: string, data: any) {
    const { data: result, error } = await this.client
      .from(table)
      .insert(data)
      .select()
      .single();
      
    if (error) throw error;
    return result;
  }

  async select(table: string, query: any = {}) {
    const { data, error } = await this.client
      .from(table)
      .select(query.select || '*')
      .match(query.filters || {});
      
    if (error) throw error;
    return data;
  }

  async update(table: string, id: string, updates: any) {
    const { data, error } = await this.client
      .from(table)
      .update(updates)
      .eq('id', id)
      .select()
      .single();
      
    if (error) throw error;
    return data;
  }

  async delete(table: string, id: string) {
    const { error } = await this.client
      .from(table)
      .delete()
      .eq('id', id);
      
    if (error) throw error;
  }

  async cleanup() {
    // Clean up test data
    await this.client.rpc('cleanup_test_data');
  }
}

export const mockDb = new MockDatabase();
```

## Integration Testing

### Agent-to-Agent Communication Tests

```typescript
// tests/integration/agent-communication.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createTestAgent, cleanupTestAgents } from '@/tests/utils/test-agents';
import { mockDb } from '@/tests/utils/mock-database';

describe('Agent Integration Tests', () => {
  let agent1: any;
  let agent2: any;

  beforeAll(async () => {
    // Create test agents
    agent1 = await createTestAgent('agent-13-risk-score');
    agent2 = await createTestAgent('agent-16-investment-advisor');
  });

  afterAll(async () => {
    await cleanupTestAgents();
  });

  describe('Agent Communication Flow', () => {
    it('should allow agents to communicate via direct calls', async () => {
      // Step 1: Risk Assessment
      const riskRequest = {
        idea_text: 'Blockchain-based supply chain management system',
        target_industry: 'FINTECH',
        project_name: 'SupplyChain Blockchain'
      };

      const riskResult = await agent1.processRequest(riskRequest);
      expect(riskResult.data.risk_score).toBeDefined();

      // Step 2: Investment Advisory
      const investmentRequest = {
        action: 'analyze_investment',
        investment_data: {
          risk_score: riskResult.data.risk_score,
          project_type: 'blockchain',
          investment_amount: 500000,
          risk_tolerance: 'moderate'
        }
      };

      const investmentResult = await agent2.processRequest(investmentRequest);
      expect(investmentResult.data.recommendations).toBeDefined();
    });

    it('should handle agent dependencies correctly', async () => {
      // Create dependent agent relationship
      await mockDb.insert('agent_dependencies', {
        parent_agent_id: agent1.id,
        dependent_agent_id: agent2.id,
        dependency_type: 'requires'
      });

      // Test dependency resolution
      const dependencies = await agent1.getDependencies();
      expect(dependencies).toContain(agent2.id);
    });

    it('should propagate errors through agent chain', async () => {
      // Mock first agent failure
      vi.spyOn(agent1, 'processRequest').mockRejectedValue(
        new Error('Risk assessment service unavailable')
      );

      // Second agent should handle the error gracefully
      await expect(agent2.processRequest({})).rejects.toThrow();
    });
  });

  describe('Database Transaction Tests', () => {
    it('should maintain data consistency across agents', async () => {
      const transactionData = {
        user_id: 'test-user-id',
        agent_id: agent1.id,
        amount: 1000,
        status: 'pending'
      };

      // Start transaction
      await mockDb.client.rpc('begin_transaction');

      try {
        // Agent 1 processes part of the transaction
        await agent1.processTransaction(transactionData);

        // Agent 2 processes remaining part
        await agent2.processTransaction(transactionData);

        // Commit transaction
        await mockDb.client.rpc('commit_transaction');

        // Verify data consistency
        const savedTransaction = await mockDb.select('transactions', {
          select: '*',
          filters: { user_id: transactionData.user_id }
        });

        expect(savedTransaction).toHaveLength(1);
        expect(savedTransaction[0].status).toBe('completed');
      } catch (error) {
        // Rollback on error
        await mockDb.client.rpc('rollback_transaction');
        throw error;
      }
    });
  });

  describe('Event-Driven Communication', () => {
    it('should handle event-based agent notifications', async () => {
      const eventHandlers = {
        'risk_assessment_completed': [] as any[],
        'investment_recommended': [] as any[]
      };

      // Register event handlers
      agent1.on('risk_assessment_completed', (event: any) => {
        eventHandlers['risk_assessment_completed'].push(event);
      });

      agent2.on('investment_recommended', (event: any) => {
        eventHandlers['investment_recommended'].push(event);
      });

      // Trigger events
      await agent1.emit('risk_assessment_completed', {
        project_id: 'test-project',
        risk_score: 75
      });

      await agent2.emit('investment_recommended', {
        project_id: 'test-project',
        recommendation: 'approve'
      });

      // Verify events were handled
      expect(eventHandlers['risk_assessment_completed']).toHaveLength(1);
      expect(eventHandlers['investment_recommended']).toHaveLength(1);
    });
  });
});
```

### API Integration Tests

```typescript
// tests/integration/api-endpoints.test.ts
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '@/app';
import { createTestUser, getAuthToken } from '@/tests/utils/auth';

describe('Agent API Endpoints', () => {
  let authToken: string;
  let testUser: any;

  beforeAll(async () => {
    testUser = await createTestUser();
    authToken = await getAuthToken(testUser.email);
  });

  describe('POST /functions/v1/agent-13-risk-score', () => {
    it('should validate request and return risk assessment', async () => {
      const requestData = {
        idea_text: 'AI-powered financial advisory platform',
        target_industry: 'FINTECH',
        project_name: 'FinAI Advisor'
      };

      const response = await request(app)
        .post('/functions/v1/agent-13-risk-score')
        .set('Authorization', `Bearer ${authToken}`)
        .send(requestData)
        .expect(200);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.risk_score).toBeDefined();
      expect(response.body.data.risk_level).toBeDefined();
      expect(response.body.data.risk_factors).toBeDefined();
    });

    it('should reject requests with missing parameters', async () => {
      const invalidRequest = {
        idea_text: 'Some idea'
        // Missing target_industry
      };

      const response = await request(app)
        .post('/functions/v1/agent-13-risk-score')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidRequest)
        .expect(400);

      expect(response.body.error.code).toBe('MISSING_PARAMETERS');
    });

    it('should handle CORS preflight requests', async () => {
      const response = await request(app)
        .options('/functions/v1/agent-13-risk-score')
        .set('Origin', 'https://example.com')
        .expect(200);

      expect(response.headers['access-control-allow-origin']).toBe('*');
      expect(response.headers['access-control-allow-methods']).toContain('POST');
    });

    it('should rate limit excessive requests', async () => {
      const requestData = {
        idea_text: 'Test idea',
        target_industry: 'TECHNOLOGY'
      };

      // Make multiple rapid requests
      const promises = Array(101).fill(null).map(() =>
        request(app)
          .post('/functions/v1/agent-13-risk-score')
          .set('Authorization', `Bearer ${authToken}`)
          .send(requestData)
      );

      const responses = await Promise.allSettled(promises);
      
      const successful = responses.filter(r => r.status === 'fulfilled');
      const rateLimited = responses.filter(r => 
        r.status === 'fulfilled' && r.value.status === 429
      );

      expect(rateLimited.length).toBeGreaterThan(0);
      expect(successful.length).toBeLessThan(101);
    });
  });

  describe('GET /functions/v1/agent-72-financial-analyzer', () => {
    it('should return financial analysis for portfolio', async () => {
      const queryParams = {
        agent_id: 'test-agent-id',
        action: 'generate_portfolio_metrics'
      };

      const response = await request(app)
        .get('/functions/v1/agent-72-financial-analyzer')
        .set('Authorization', `Bearer ${authToken}`)
        .query(queryParams)
        .expect(200);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.sharpe_ratio).toBeDefined();
      expect(response.body.data.beta).toBeDefined();
    });

    it('should validate query parameters', async () => {
      const response = await request(app)
        .get('/functions/v1/agent-72-financial-analyzer')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ invalid_param: 'value' })
        .expect(400);

      expect(response.body.error.code).toBe('INVALID_PARAMETERS');
    });
  });
});
```

## End-to-End Testing

### User Workflow Tests

```typescript
// tests/e2e/user-workflows.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { setupBrowser, teardownBrowser } from '@/tests/utils/browser';
import { createTestUser, login } from '@/tests/utils/auth';

describe('User Workflow E2E Tests', () => {
  let browser: any;
  let page: any;

  beforeAll(async () => {
    browser = await setupBrowser();
  });

  afterAll(async () => {
    await teardownBrowser(browser);
  });

  beforeEach(async () => {
    page = await browser.newPage();
  });

  describe('Project Risk Assessment Workflow', () => {
    it('should complete full risk assessment workflow', async () => {
      // 1. User registration and login
      const testUser = await createTestUser();
      await login(page, testUser.email, testUser.password);

      // 2. Navigate to project creation
      await page.goto('http://localhost:3000/projects/new');

      // 3. Fill project form
      await page.fill('[data-testid="project-idea"]', 
        'AI-powered telemedicine platform for rural healthcare');
      await page.selectOption('[data-testid="target-industry"]', 'HEALTHCARE');
      await page.fill('[data-testid="project-name"]', 'Telemedicine AI');

      // 4. Trigger risk assessment
      await page.click('[data-testid="assess-risk-button"]');

      // 5. Wait for results
      await page.waitForSelector('[data-testid="risk-score"]', { timeout: 10000 });
      
      const riskScore = await page.textContent('[data-testid="risk-score"]');
      expect(riskScore).toMatch(/\d+/);

      // 6. Verify risk level display
      const riskLevel = await page.textContent('[data-testid="risk-level"]');
      expect(['LOW', 'MEDIUM', 'HIGH']).toContain(riskLevel);

      // 7. Check risk factors are displayed
      await page.waitForSelector('[data-testid="risk-factors"]');
      const riskFactors = await page.textContent('[data-testid="risk-factors"]');
      expect(riskFactors).toContain('Healthcare industry');
    });

    it('should handle validation errors gracefully', async () => {
      await page.goto('http://localhost:3000/projects/new');

      // Submit empty form
      await page.click('[data-testid="assess-risk-button"]');

      // Check for validation messages
      await page.waitForSelector('[data-testid="error-idea-required"]');
      const ideaError = await page.textContent('[data-testid="error-idea-required"]');
      expect(ideaError).toContain('required');

      await page.waitForSelector('[data-testid="error-industry-required"]');
      const industryError = await page.textContent('[data-testid="error-industry-required"]');
      expect(industryError).toContain('required');
    });
  });

  describe('Investment Portfolio Management', () => {
    it('should complete investment workflow', async () => {
      // Login as existing user
      await login(page, 'investor@example.com', 'password123');

      // Navigate to agent marketplace
      await page.goto('http://localhost:3000/marketplace');

      // Search for specific agent
      await page.fill('[data-testid="search-agents"]', 'risk assessment');
      await page.press('[data-testid="search-agents"]', 'Enter');

      // Select agent from results
      await page.click('[data-testid="agent-card"]:first-child');

      // View agent details
      await page.waitForSelector('[data-testid="agent-details"]');
      
      const agentName = await page.textContent('[data-testid="agent-name"]');
      expect(agentName).toContain('Risk');

      // Initiate investment
      await page.click('[data-testid="invest-button"]');

      // Fill investment form
      await page.fill('[data-testid="investment-amount"]', '10000');
      await page.selectOption('[data-testid="investment-method"]', 'token');

      // Confirm investment
      await page.click('[data-testid="confirm-investment"]');

      // Verify confirmation
      await page.waitForSelector('[data-testid="investment-confirmed"]');
      const confirmationMessage = await page.textContent('[data-testid="investment-confirmed"]');
      expect(confirmationMessage).toContain('success');
    });
  });

  describe('Agent Configuration Workflow', () => {
    it('should allow users to configure agents', async () => {
      await login(page, 'admin@example.com', 'password123');

      // Navigate to agent management
      await page.goto('http://localhost:3000/admin/agents');

      // Select agent to configure
      await page.click('[data-testid="agent-row"]:first-child');

      // Open configuration modal
      await page.click('[data-testid="configure-agent-button"]');

      // Update configuration
      await page.fill('[data-testid="risk-tolerance"]', 'low');
      await page.check('[data-testid="enable-notifications"]');

      // Save configuration
      await page.click('[data-testid="save-configuration"]');

      // Verify success message
      await page.waitForSelector('[data-testid="config-saved-message"]');
      const message = await page.textContent('[data-testid="config-saved-message"]');
      expect(message).toContain('Configuration saved successfully');
    });
  });
});
```

## Performance Testing

### Load Testing

```typescript
// tests/performance/load-tests.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { loadTest } from 'artillery';

describe('Performance Tests', () => {
  describe('Agent Response Time', () => {
    it('should respond within acceptable time limits', async () => {
      const agentEndpoints = [
        'agent-13-risk-score',
        'agent-72-financial-analyzer',
        'agent-16-investment-advisor'
      ];

      for (const endpoint of agentEndpoints) {
        const startTime = Date.now();
        
        const response = await fetch(`http://localhost:54321/functions/v1/${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.TEST_AUTH_TOKEN}`
          },
          body: JSON.stringify({
            idea_text: 'Test project idea',
            target_industry: 'TECHNOLOGY'
          })
        });

        const responseTime = Date.now() - startTime;
        
        expect(responseTime).toBeLessThan(5000); // 5 second timeout
        expect(response.ok).toBe(true);
      }
    });
  });

  describe('Concurrent User Load', () => {
    it('should handle concurrent risk assessments', async () => {
      const concurrentRequests = 50;
      const requests = Array(concurrentRequests).fill(null).map(() =>
        fetch('http://localhost:54321/functions/v1/agent-13-risk-score', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.TEST_AUTH_TOKEN}`
          },
          body: JSON.stringify({
            idea_text: 'Concurrent test project',
            target_industry: 'FINTECH'
          })
        })
      );

      const responses = await Promise.allSettled(requests);
      const successful = responses.filter(r => 
        r.status === 'fulfilled' && r.value.ok
      ).length;

      expect(successful).toBeGreaterThan(concurrentRequests * 0.9); // 90% success rate
    });
  });

  describe('Database Performance', () => {
    it('should handle high-volume transactions', async () => {
      const transactionCount = 1000;
      const startTime = Date.now();

      // Simulate high-volume database operations
      const transactions = Array(transactionCount).fill(null).map((_, i) => ({
        user_id: `test-user-${i}`,
        agent_id: 'test-agent-id',
        amount: Math.random() * 10000,
        status: 'pending'
      }));

      // Batch insert transactions
      const { error } = await supabase
        .from('transactions')
        .insert(transactions);

      const duration = Date.now() - startTime;
      
      expect(error).toBeNull();
      expect(duration).toBeLessThan(10000); // Should complete within 10 seconds
    });
  });
});
```

## Security Testing

### Authentication & Authorization

```typescript
// tests/security/authentication.test.ts
import { describe, it, expect, beforeAll } from 'vitest';

describe('Security Tests', () => {
  describe('Authentication', () => {
    it('should reject requests without authentication', async () => {
      const response = await fetch('http://localhost:54321/functions/v1/agent-13-risk-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea_text: 'Test', target_industry: 'TECH' })
      });

      expect(response.status).toBe(401);
    });

    it('should reject requests with invalid tokens', async () => {
      const response = await fetch('http://localhost:54321/functions/v1/agent-13-risk-score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer invalid-token'
        },
        body: JSON.stringify({ idea_text: 'Test', target_industry: 'TECH' })
      });

      expect(response.status).toBe(401);
    });

    it('should validate token permissions', async () => {
      // Create user with limited permissions
      const limitedUser = await createLimitedUser();
      const limitedToken = await getAuthToken(limitedUser.email);

      // Attempt to access admin-only agent
      const response = await fetch('http://localhost:54321/functions/v1/agent-18-security-monitoring', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${limitedToken}`
        },
        body: JSON.stringify({ action: 'scan_system' })
      });

      expect(response.status).toBe(403);
    });
  });

  describe('Input Validation', () => {
    it('should prevent SQL injection attacks', async () => {
      const maliciousInput = {
        idea_text: "'; DROP TABLE agents; --",
        target_industry: 'TECHNOLOGY'
      };

      const response = await fetch('http://localhost:54321/functions/v1/agent-13-risk-score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.TEST_AUTH_TOKEN}`
        },
        body: JSON.stringify(maliciousInput)
      });

      expect(response.status).toBe(400);
      const result = await response.json();
      expect(result.error.code).toBe('INVALID_INPUT');
    });

    it('should prevent XSS attacks', async () => {
      const xssInput = {
        idea_text: '<script>alert("xss")</script>Healthcare platform',
        target_industry: 'HEALTHCARE'
      };

      const response = await fetch('http://localhost:54321/functions/v1/agent-13-risk-score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.TEST_AUTH_TOKEN}`
        },
        body: JSON.stringify(xssInput)
      });

      const result = await response.json();
      expect(result.data.risk_factors).not.toContain('<script>');
    });
  });
});
```

## Test Utilities

### Database Test Helpers

```typescript
// tests/utils/database.ts
import { createClient } from '@supabase/supabase-js';

export class TestDatabase {
  private client: any;

  constructor() {
    this.client = createClient(
      process.env.TEST_SUPABASE_URL!,
      process.env.TEST_SUPABASE_SERVICE_ROLE_KEY!
    );
  }

  async setup() {
    // Run migrations
    await this.runMigrations();
    
    // Load test fixtures
    await this.loadFixtures();
  }

  async teardown() {
    // Clean all test data
    await this.cleanup();
  }

  async createTestData() {
    // Create test users
    const users = await this.createTestUsers(10);
    
    // Create test agents
    const agents = await this.createTestAgents(21);
    
    // Create test transactions
    await this.createTestTransactions(users, agents);
    
    return { users, agents };
  }

  private async runMigrations() {
    // Implementation for running migrations
  }

  private async loadFixtures() {
    // Load test data fixtures
  }

  private async cleanup() {
    // Clean all test tables
    const tables = [
      'transactions', 'agent_dependencies', 'agents', 'profiles',
      'risk_assessments', 'investment_portfolios', 'notifications'
    ];

    for (const table of tables) {
      await this.client.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
    }
  }

  async createTestUsers(count: number) {
    const users = [];
    for (let i = 0; i < count; i++) {
      const user = await this.client.auth.admin.createUser({
        email: `test-user-${i}@example.com`,
        password: 'testpassword123',
        email_confirm: true
      });
      users.push(user.data.user);
    }
    return users;
  }

  async createTestAgents(count: number) {
    const agentTypes = [
      'project-validator', 'smart-contract', 'dao-governance-engine',
      'market-maker', 'notification-system', 'kyc-aml', 'analytics',
      'legal-compliance', 'token-economics', 'project-onboarding',
      'community-manager', 'smart-contract-deployer', 'risk-score',
      'marketplace', 'marketing-growth', 'investment-advisor',
      'oracle', 'security-monitoring', 'education', 'ai-assistant',
      'financial-analyzer'
    ];

    const agents = [];
    for (let i = 0; i < count; i++) {
      const agent = await this.client.from('agents').insert({
        agent_name: `Test Agent ${i + 1}`,
        agent_type: agentTypes[i] || 'generic',
        category: i % 3 === 0 ? 'financial' : i % 3 === 1 ? 'technical' : 'business',
        status: 'active',
        configuration: { test_mode: true }
      }).select().single();
      agents.push(agent.data);
    }
    return agents;
  }
}

export const testDb = new TestDatabase();
```

### API Test Client

```typescript
// tests/utils/api-client.ts
export class APITestClient {
  private baseURL: string;
  private authToken: string;

  constructor(baseURL: string, authToken?: string) {
    this.baseURL = baseURL;
    this.authToken = authToken || '';
  }

  setAuthToken(token: string) {
    this.authToken = token;
  }

  private getHeaders(additionalHeaders: Record<string, string> = {}) {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.authToken}`,
      ...additionalHeaders
    };
  }

  async post(endpoint: string, data: any, additionalHeaders: Record<string, string> = {}) {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(additionalHeaders),
      body: JSON.stringify(data)
    });

    const result = await response.json();
    return {
      status: response.status,
      ok: response.ok,
      data: result.data || result,
      error: result.error || null
    };
  }

  async get(endpoint: string, queryParams: Record<string, string> = {}, additionalHeaders: Record<string, string> = {}) {
    const searchParams = new URLSearchParams(queryParams);
    const url = `${this.baseURL}${endpoint}?${searchParams.toString()}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(additionalHeaders)
    });

    const result = await response.json();
    return {
      status: response.status,
      ok: response.ok,
      data: result.data || result,
      error: result.error || null
    };
  }
}
```

## Continuous Integration

### GitHub Actions Workflow

```yaml
# .github/workflows/test.yml
name: Test Suite

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run unit tests
        run: npm run test:unit
        
      - name: Generate coverage report
        run: npm run test:coverage
        
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  integration-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: test
          POSTGRES_DB: stockon_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
          
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Setup test database
        run: npm run db:test:setup
        
      - name: Run integration tests
        run: npm run test:integration

  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build application
        run: npm run build
        
      - name: Start test server
        run: npm run start:test &
        
      - name: Run E2E tests
        run: npm run test:e2e
        
      - name: Upload test artifacts
        uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/

  performance-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run performance tests
        run: npm run test:performance
```

---

**Last Updated**: November 3, 2025  
**Version**: 1.0.0  
**Authors**: STOCKON Development Team
