# New Agents Deployment Guide

## Overview

This document provides comprehensive deployment procedures for all 21 agents in the STOCKON AI Platform. The deployment strategy ensures reliable, scalable, and secure agent operations across different environments.

## Deployment Architecture

### Infrastructure Overview
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Load Balancer │    │   API Gateway    │    │  Supabase Edge  │
│     (Nginx)     │────│   (Rate Limiting)│────│    Functions    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │   Database       │
                       │  (PostgreSQL)    │
                       └──────────────────┘
```

### Deployment Environments
- **Development**: Local development and testing
- **Staging**: Pre-production testing environment
- **Production**: Live production environment

## Prerequisites

### Required Tools
```bash
# Install required CLI tools
npm install -g @supabase/cli
npm install -g docker
npm install -g artillery  # for performance testing

# Install Supabase CLI
npm install -g supabase

# Verify installations
supabase --version
docker --version
artillery --version
```

### Environment Variables
```bash
# Core environment variables required for all agents
SUPABASE_URL=your-project-url
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key

# Agent-specific environment variables
AGENT_6_KYC_API_KEY=your-kyc-provider-key
AGENT_17_ORACLE_API_KEYS={"ethereum":"key1","coingecko":"key2"}
AGENT_18_SECURITY_SCAN_KEY=your-security-api-key
OPENAI_API_KEY=your-openai-key

# Database configuration
DATABASE_URL=postgresql://user:pass@host:port/database
DB_POOL_SIZE=20
DB_TIMEOUT=30000

# Security
JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-encryption-key
```

## Deployment Procedures

### 1. Pre-Deployment Checklist

#### Code Quality Checks
```bash
# Run linting
npm run lint

# Run type checking
npm run type-check

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Security audit
npm audit
npm audit --audit-level high
```

#### Database Migrations
```bash
# Verify database schema is up to date
supabase db diff

# Create migration for agent changes
supabase migration new add_agent_tables

# Apply migrations
supabase db push
```

### 2. Agent Deployment Steps

#### Step 1: Environment Setup
```bash
# Login to Supabase
supabase login

# Link to project
supabase link --project-ref your-project-ref

# Set environment variables
supabase secrets set AGENT_6_KYC_API_KEY=your-key
supabase secrets set AGENT_17_ORACLE_API_KEYS='{"ethereum":"key1"}'
```

#### Step 2: Deploy Individual Agents

##### Agent-1: Project Validator
```bash
# Deploy the agent
supabase functions deploy agent-1-project-validator \
  --project-ref your-project-ref \
  --verify-jwt false

# Verify deployment
curl -X POST "https://your-project.supabase.co/functions/v1/agent-1-project-validator" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"idea_text":"test","target_industry":"TECHNOLOGY"}'
```

##### Agent-2: Smart Contract
```bash
supabase functions deploy agent-2-smart-contract \
  --project-ref your-project-ref \
  --verify-jwt false

# Test deployment
curl -X POST "https://your-project.supabase.co/functions/v1/agent-2-smart-contract" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"health_check"}'
```

##### Agent-4: DAO Governance Engine
```bash
supabase functions deploy agent-4-dao-governance-engine \
  --project-ref your-project-ref \
  --verify-jwt false

# Test with DAO operations
curl -X POST "https://your-project.supabase.co/functions/v1/agent-4-dao-governance-engine" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"get_proposals"}'
```

##### Agent-5: Market Maker
```bash
supabase functions deploy agent-5-market-maker \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-5: Notification System
```bash
supabase functions deploy agent-5-notification-system \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-6: KYC/AML
```bash
supabase functions deploy agent-6-kyc-aml \
  --project-ref your-project-ref \
  --verify-jwt false

# Set KYC provider credentials
supabase secrets set KYC_PROVIDER_URL=https://api.kyc-provider.com
supabase secrets set KYC_API_KEY=your-kyc-key
```

##### Agent-7: Analytics
```bash
supabase functions deploy agent-7-analytics \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-8: Legal Compliance
```bash
supabase functions deploy agent-8-legal-compliance \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-9: Token Economics
```bash
supabase functions deploy agent-9-token-economics \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-10: Project Onboarding
```bash
supabase functions deploy agent-10-project-onboarding \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-11: Community Manager
```bash
supabase functions deploy agent-11-community-manager \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-12: Smart Contract Deployer
```bash
supabase functions deploy agent-12-smart-contract-deployer \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-13: Risk Score
```bash
supabase functions deploy agent-13-risk-score \
  --project-ref your-project-ref \
  --verify-jwt false

# Test risk assessment
curl -X POST "https://your-project.supabase.co/functions/v1/agent-13-risk-score" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"idea_text":"AI healthcare platform","target_industry":"HEALTHCARE"}'
```

##### Agent-14: Marketplace
```bash
supabase functions deploy agent-14-marketplace \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-15: Marketing Growth
```bash
supabase functions deploy agent-15-marketing-growth \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-16: Investment Advisor
```bash
supabase functions deploy agent-16-investment-advisor \
  --project-ref your-project-ref \
  --verify-jwt false

# Test investment analysis
curl -X POST "https://your-project.supabase.co/functions/v1/agent-16-investment-advisor" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "action":"analyze_investment",
    "investment_data":{
      "risk_score":75,
      "investment_amount":100000
    }
  }'
```

##### Agent-17: Oracle
```bash
supabase functions deploy agent-17-oracle \
  --project-ref your-project-ref \
  --verify-jwt false

# Set oracle provider credentials
supabase secrets set ORACLE_ETHEREUM_API_KEY=your-eth-key
supabase secrets set ORACLE_COINGECKO_API_KEY=your-coingecko-key
```

##### Agent-18: Security Monitoring
```bash
supabase functions deploy agent-18-security-monitoring \
  --project-ref your-project-ref \
  --verify-jwt false

# Set security service credentials
supabase secrets set SECURITY_SCAN_API_KEY=your-security-key
supabase secrets set SECURITY_MONITORING_ENDPOINT=https://security.service.com
```

##### Agent-19: Education
```bash
supabase functions deploy agent-19-education \
  --project-ref your-project-ref \
  --verify-jwt false
```

##### Agent-20: AI Assistant
```bash
supabase functions deploy agent-20-ai-assistant \
  --project-ref your-project-ref \
  --verify-jwt false

# Set AI service credentials
supabase secrets set OPENAI_API_KEY=your-openai-key
supabase secrets set AI_MODEL_VERSION=gpt-4
```

##### Agent-72: Financial Analyzer
```bash
supabase functions deploy agent-72-financial-analyzer \
  --project-ref your-project-ref \
  --verify-jwt false

# Test financial analysis
curl -X POST "https://your-project.supabase.co/functions/v1/agent-72-financial-analyzer" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id":"test-agent",
    "action":"analyze",
    "financial_data":{
      "initial_investment":100000,
      "current_value":120000,
      "total_returns":20000
    }
  }'
```

#### Step 3: Batch Deployment Script
```bash
#!/bin/bash
# deploy-all-agents.sh

AGENTS=(
  "agent-1-project-validator"
  "agent-2-smart-contract"
  "agent-4-dao-governance-engine"
  "agent-5-market-maker"
  "agent-5-notification-system"
  "agent-6-kyc-aml"
  "agent-7-analytics"
  "agent-8-legal-compliance"
  "agent-9-token-economics"
  "agent-10-project-onboarding"
  "agent-11-community-manager"
  "agent-12-smart-contract-deployer"
  "agent-13-risk-score"
  "agent-14-marketplace"
  "agent-15-marketing-growth"
  "agent-16-investment-advisor"
  "agent-17-oracle"
  "agent-18-security-monitoring"
  "agent-19-education"
  "agent-20-ai-assistant"
  "agent-72-financial-analyzer"
)

PROJECT_REF=${1:-your-project-ref}

echo "Deploying agents to project: $PROJECT_REF"

for agent in "${AGENTS[@]}"; do
  echo "Deploying $agent..."
  
  # Deploy agent
  if supabase functions deploy "$agent" --project-ref "$PROJECT_REF" --verify-jwt false; then
    echo "✓ $agent deployed successfully"
    
    # Run basic health check
    sleep 2
    curl -s -X POST "https://$PROJECT_REF.supabase.co/functions/v1/$agent" \
      -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
      -H "Content-Type: application/json" \
      -d '{"action":"health_check"}' > /dev/null
    
    if [ $? -eq 0 ]; then
      echo "✓ $agent health check passed"
    else
      echo "⚠ $agent health check failed"
    fi
  else
    echo "✗ $agent deployment failed"
    exit 1
  fi
  
  echo "---"
done

echo "All agents deployed successfully!"
```

### 3. Database Setup

#### Schema Deployment
```bash
# Apply all migrations
supabase db push

# Verify tables are created
supabase db diff --schema public

# Check specific agent tables
psql "$DATABASE_URL" -c "\dt" | grep -E "(agents|risk_|investment_|financial_)"
```

#### Seed Data
```bash
# Run seed scripts
psql "$DATABASE_URL" -f supabase/seed/agents.sql
psql "$DATABASE_URL" -f supabase/seed/risk_benchmarks.sql
psql "$DATABASE_URL" -f supabase/seed/test_data.sql
```

#### Security Policies
```bash
# Apply RLS policies
psql "$DATABASE_URL" -f supabase/policies/agents_policies.sql
psql "$DATABASE_URL" -f supabase/policies/risk_assessment_policies.sql
```

### 4. Post-Deployment Validation

#### Health Check Script
```bash
#!/bin/bash
# validate-deployment.sh

AGENTS=(
  "agent-1-project-validator"
  "agent-13-risk-score"
  "agent-16-investment-advisor"
  "agent-72-financial-analyzer"
)

PROJECT_URL="https://your-project.supabase.co"
ANON_KEY="your-anon-key"

echo "Running post-deployment validation..."

for agent in "${AGENTS[@]}"; do
  echo "Testing $agent..."
  
  # Test basic functionality
  response=$(curl -s -w "%{http_code}" -X POST "$PROJECT_URL/functions/v1/$agent" \
    -H "Authorization: Bearer $ANON_KEY" \
    -H "Content-Type: application/json" \
    -d '{"action":"health_check"}')
  
  status_code=${response: -3}
  
  if [ "$status_code" = "200" ]; then
    echo "✓ $agent is responding"
  else
    echo "✗ $agent is not responding (HTTP $status_code)"
  fi
done

echo "Validation complete!"
```

#### Performance Validation
```typescript
// scripts/performance-test.ts
import { loadTest } from 'artillery';

const config = {
  target: 'https://your-project.supabase.co',
  phases: [
    {
      duration: 60,
      arrivalRate: 10,
      name: 'Warm-up'
    },
    {
      duration: 120,
      arrivalRate: 50,
      name: 'Ramp up load'
    }
  ],
  payload: {
    path: './test-data/agent-requests.csv',
    fields: ['agent', 'payload']
  },
  processors: ['./scripts/agent-processor.js']
};

export default config;
```

### 5. Monitoring Setup

#### Agent Health Monitoring
```typescript
// scripts/monitor-agents.ts
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function checkAgentHealth() {
  const agents = await supabase
    .from('agents')
    .select('id, agent_name, status');

  for (const agent of agents.data) {
    try {
      const response = await fetch(
        `${process.env.SUPABASE_URL}/functions/v1/${agent.agent_name}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ action: 'health_check' })
        }
      );

      if (!response.ok) {
        console.error(`Agent ${agent.agent_name} health check failed`);
        await sendAlert(`Agent ${agent.agent_name} is unhealthy`);
      }
    } catch (error) {
      console.error(`Error checking agent ${agent.agent_name}:`, error);
    }
  }
}

// Run health checks every 5 minutes
setInterval(checkAgentHealth, 5 * 60 * 1000);
```

#### Logging Configuration
```typescript
// src/utils/agent-logging.ts
import { createLogger, format, transports } from 'winston';

const agentLogger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  transports: [
    new transports.Console(),
    new transports.File({ filename: 'logs/agent-errors.log', level: 'error' }),
    new transports.File({ filename: 'logs/agent-combined.log' })
  ]
});

export function logAgentRequest(agentName: string, data: any) {
  agentLogger.info('Agent request', {
    agent: agentName,
    timestamp: new Date().toISOString(),
    data
  });
}

export function logAgentError(agentName: string, error: Error) {
  agentLogger.error('Agent error', {
    agent: agentName,
    timestamp: new Date().toISOString(),
    error: error.message,
    stack: error.stack
  });
}
```

## Environment-Specific Deployments

### Development Environment
```bash
# Deploy to development
./deploy-all-agents.sh development-project-ref

# Run development tests
npm run test:development

# Start local monitoring
npm run dev:monitor
```

### Staging Environment
```bash
# Deploy to staging
./deploy-all-agents.sh staging-project-ref

# Run staging validation
npm run test:staging

# Performance testing
npm run test:performance:staging
```

### Production Environment
```bash
# Production deployment with extra validation
./deploy-all-agents.sh production-project-ref

# Run full production tests
npm run test:production

# Enable monitoring alerts
npm run monitoring:enable

# Performance baseline
npm run performance:baseline
```

## Rollback Procedures

### Quick Rollback
```bash
# Rollback to previous deployment
supabase functions deploy agent-13-risk-score \
  --project-ref your-project-ref \
  --verify-jwt false \
  --import-map ./previous-deployment.zip

# Verify rollback
curl -X POST "https://your-project.supabase.co/functions/v1/agent-13-risk-score" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"health_check"}'
```

### Database Rollback
```bash
# Rollback database changes
supabase db reset --to 20231101

# Verify data integrity
npm run db:verify
```

## Security Considerations

### Access Control
```typescript
// Configure JWT verification
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH'
};

// Validate user permissions
function validateUserPermissions(userId: string, agentName: string): boolean {
  // Implementation for permission validation
  return checkUserRole(userId, getRequiredRole(agentName));
}
```

### Environment Variable Security
```bash
# Use Supabase secrets for sensitive data
supabase secrets set DATABASE_ENCRYPTION_KEY=your-encrypted-key
supabase secrets set THIRD_PARTY_API_KEYS=your-encrypted-keys

# Never commit secrets to version control
echo ".env*" >> .gitignore
```

## Troubleshooting

### Common Deployment Issues

#### 1. Function Timeout
```typescript
// Increase function timeout in deno.json
{
  "compilerOptions": {
    "allowImportingTsExtensions": true,
    "isolatedModules": true
  },
  "functions": {
    "agent-13-risk-score": {
      "timeout": 30
    }
  }
}
```

#### 2. Memory Issues
```typescript
// Optimize memory usage in agent code
Deno.memoryUsage(); // Check memory usage
// Implement memory cleanup
const cleanup = () => {
  // Clear caches and close connections
};
```

#### 3. Rate Limiting
```typescript
// Implement rate limiting
const RATE_LIMIT = 100; // requests per minute
let requestCount = 0;

setInterval(() => {
  requestCount = 0;
}, 60000);
```

### Debugging Tools
```bash
# View function logs
supabase functions logs agent-13-risk-score

# View real-time logs
supabase functions logs --follow

# Test locally
supabase functions serve agent-13-risk-score
```

## Maintenance

### Regular Updates
```bash
# Update dependencies
npm update

# Security updates
npm audit fix

# Database migrations
supabase migration new update_agent_schema
```

### Performance Monitoring
```bash
# Monitor agent performance
npm run monitor:agents

# Generate performance reports
npm run performance:report

# Database optimization
npm run db:optimize
```

---

**Last Updated**: November 3, 2025  
**Version**: 1.0.0  
**Authors**: STOCKON Development Team
