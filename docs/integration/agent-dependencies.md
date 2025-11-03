# Agent Dependencies Integration Guide

## Overview

This document outlines the dependencies and integration patterns between agents in the STOCKON AI Platform. Understanding these relationships is crucial for successful deployment and operation of the agent ecosystem.

## Architecture Overview

The STOCKON platform uses a hub-and-spoke architecture where core agents provide services to specialized agents, creating a network of interdependencies.

```
Core Layer (Database, Auth, Storage)
├── Service Layer (Risk, Analytics, Compliance)
├── Business Layer (Marketplace, Investment, Legal)
└── Interface Layer (Frontend, API Gateway)
```

## Dependency Map

### Primary Dependencies

#### 1. Database Layer (Foundation)
All agents depend on the Supabase database layer for:
- Persistent data storage
- Real-time subscriptions
- Row Level Security (RLS)
- Authentication and authorization

**Key Tables**:
- `profiles` - User management
- `agents` - Agent registry
- `transactions` - Transaction records
- `notifications` - Message queue

#### 2. Authentication & Security
Agents that require user authentication:
- **Agent-6 (KYC/AML)**: User verification
- **Agent-8 (Legal Compliance)**: Access control
- **Agent-18 (Security Monitoring)**: Security enforcement
- **Agent-14 (Marketplace)**: Trading permissions

**Integration Pattern**:
```typescript
const authHeaders = {
    'Authorization': `Bearer ${userToken}`,
    'apikey': supabaseKey
};
```

### Inter-Agent Dependencies

#### Risk Assessment Flow
```
Agent-1 (Validation) → Agent-13 (Risk Score) → Agent-16 (Investment Advisor)
```

**Integration Code**:
```typescript
// Step 1: Project Validation
const validationResult = await callAgent('agent-1-project-validator', {
    idea_text: project.idea,
    target_industry: project.industry
});

// Step 2: Risk Assessment
const riskResult = await callAgent('agent-13-risk-score', {
    idea_text: project.idea,
    target_industry: project.industry,
    project_name: project.name
});

// Step 3: Investment Advice
const investmentAdvice = await callAgent('agent-16-investment-advisor', {
    action: 'analyze_investment',
    investment_data: {
        risk_score: riskResult.data.risk_score,
        project_type: project.type,
        investment_amount: project.funding_goal
    }
});
```

#### Marketplace Trading Flow
```
Agent-14 (Marketplace) → Agent-5 (Market Maker) → Agent-6 (KYC) → Agent-8 (Legal)
```

**Integration Code**:
```typescript
// Pre-trade compliance check
const kycStatus = await callAgent('agent-6-kyc-aml', {
    action: 'verify_identity',
    user_data: {
        user_id: trader.id,
        verification_level: 'standard'
    }
});

if (kycStatus.data.verification_status !== 'approved') {
    throw new Error('KYC verification required');
}

// Execute trade
const tradeResult = await callAgent('agent-14-marketplace', {
    action: 'execute_trade',
    trade_data: {
        agent_id: selectedAgent.id,
        buyer_id: trader.id,
        trade_amount: amount,
        payment_method: 'token'
    }
});
```

#### DAO Governance Integration
```
Agent-4 (DAO Governance) ↔ Agent-8 (Legal Compliance) ↔ Agent-18 (Security)
```

**Integration Pattern**:
```typescript
// Create proposal with legal review
const legalReview = await callAgent('agent-8-legal-compliance', {
    action: 'check_compliance',
    compliance_data: {
        proposal_content: proposal.text,
        jurisdiction: 'global',
        regulation_type: 'governance'
    }
});

if (legalReview.data.compliance_status === 'compliant') {
    const proposalResult = await callAgent('agent-4-dao-governance-engine', {
        action: 'create_proposal',
        proposal_data: {
            title: proposal.title,
            description: proposal.description,
            legal_review_passed: true
        }
    });
}
```

## Cross-Agent Communication Patterns

### 1. Direct Agent Calls
For sequential operations between agents:

```typescript
async function executeAgentChain(agentSequence: string[], data: any) {
    let currentData = data;
    
    for (const agentName of agentSequence) {
        const result = await callAgent(agentName, currentData);
        currentData = { ...currentData, ...result.data };
    }
    
    return currentData;
}
```

### 2. Event-Driven Communication
For asynchronous operations:

```typescript
// Subscribe to agent events
const subscription = supabase
    .channel('agent-events')
    .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'agent_events'
    }, (payload) => {
        handleAgentEvent(payload.new);
    })
    .subscribe();

// Emit event from agent
async function emitAgentEvent(eventType: string, data: any) {
    await supabase
        .from('agent_events')
        .insert({
            event_type: eventType,
            agent_id: currentAgent.id,
            event_data: data,
            timestamp: new Date().toISOString()
        });
}
```

### 3. Shared Service Pattern
For common functionality:

```typescript
// Shared risk calculation service
class RiskCalculationService {
    static async calculateProjectRisk(projectData: any) {
        // Agent-13 handles core risk calculation
        const baseRisk = await callAgent('agent-13-risk-score', {
            idea_text: projectData.idea,
            target_industry: projectData.industry
        });
        
        // Agent-7 provides additional analytics
        const marketAnalysis = await callAgent('agent-7-analytics', {
            action: 'analyze_market',
            market_data: {
                industry: projectData.industry,
                competitors: projectData.competitors,
                trends: projectData.trends
            }
        });
        
        return {
            ...baseRisk.data,
            market_context: marketAnalysis.data
        };
    }
}
```

## Dependency Configuration

### Environment Variables
Each agent requires specific environment variables:

```bash
# Core (Required by all agents)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Agent-6 (KYC/AML)
THIRD_PARTY_KYC_API_KEY=your-kyc-api-key
KYC_PROVIDER_URL=https://api.kyc-provider.com

# Agent-17 (Oracle)
ORACLE_API_KEYS={"ethereum":"key1","coinbase":"key2","coingecko":"key3"}
ORACLE_UPDATE_INTERVAL=300000

# Agent-18 (Security)
SECURITY_SCAN_API_KEY=your-security-api-key
SECURITY_MONITORING_ENDPOINT=https://security.service.com

# Agent-20 (AI Assistant)
OPENAI_API_KEY=your-openai-key
AI_MODEL_VERSION=gpt-4
```

### Database Dependencies

#### Core Tables (Used by all agents)
```sql
-- User profiles
CREATE TABLE profiles (
    id UUID REFERENCES auth.users PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'user',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Agent registry
CREATE TABLE agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_name TEXT UNIQUE NOT NULL,
    agent_type TEXT NOT NULL,
    status TEXT DEFAULT 'active',
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Transaction records
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID REFERENCES agents(id),
    user_id UUID REFERENCES profiles(id),
    transaction_type TEXT NOT NULL,
    amount DECIMAL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW()
);
```

#### Agent-Specific Dependencies

**Agent-6 (KYC/AML)**:
```sql
CREATE TABLE kyc_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id),
    verification_status TEXT NOT NULL,
    risk_score INTEGER,
    documents JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);
```

**Agent-13 (Risk Score)**:
```sql
CREATE TABLE risk_benchmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    industry TEXT NOT NULL,
    risk_type TEXT NOT NULL,
    keywords TEXT[] NOT NULL,
    weight DECIMAL DEFAULT 1.0
);
```

**Agent-16 (Investment Advisor)**:
```sql
CREATE TABLE investment_portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id),
    total_value DECIMAL DEFAULT 0,
    risk_profile TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE portfolio_holdings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id UUID REFERENCES investment_portfolios(id),
    agent_id UUID REFERENCES agents(id),
    quantity DECIMAL,
    purchase_price DECIMAL
);
```

## Integration Testing

### Mock Agent Service
For testing inter-agent dependencies:

```typescript
class MockAgentService {
    private agents: Map<string, Function> = new Map();
    
    registerAgent(name: string, handler: Function) {
        this.agents.set(name, handler);
    }
    
    async callAgent(name: string, data: any) {
        const handler = this.agents.get(name);
        if (!handler) {
            throw new Error(`Agent ${name} not found`);
        }
        return await handler(data);
    }
}

// Test setup
const mockAgents = new MockAgentService();
mockAgents.registerAgent('agent-13-risk-score', (data: any) => {
    return {
        data: {
            risk_score: Math.floor(Math.random() * 100),
            risk_level: data.industry === 'HEALTHCARE' ? 'HIGH' : 'MEDIUM'
        }
    };
});
```

### Integration Test Suite
```typescript
describe('Agent Integration Tests', () => {
    test('Project validation to investment flow', async () => {
        // 1. Validate project
        const validation = await callAgent('agent-1-project-validator', {
            idea_text: 'AI-powered healthcare platform',
            target_industry: 'HEALTHCARE'
        });
        
        expect(validation.data.validation_level).toBe('HIGH');
        
        // 2. Calculate risk
        const risk = await callAgent('agent-13-risk-score', {
            idea_text: 'AI-powered healthcare platform',
            target_industry: 'HEALTHCARE'
        });
        
        expect(risk.data.risk_level).toBe('HIGH');
        
        // 3. Get investment advice
        const advice = await callAgent('agent-16-investment-advisor', {
            action: 'analyze_investment',
            investment_data: {
                risk_score: risk.data.risk_score,
                project_type: 'startup',
                investment_amount: 100000
            }
        });
        
        expect(advice.data.recommendations).toBeDefined();
    });
});
```

## Error Handling

### Cascade Failure Prevention
```typescript
async function executeWithFallback(agentName: string, data: any, fallbackData: any) {
    try {
        return await callAgent(agentName, data);
    } catch (error) {
        console.warn(`Agent ${agentName} failed, using fallback`);
        return { data: fallbackData, fallback: true };
    }
}
```

### Dependency Health Checks
```typescript
async function checkAgentHealth(agentName: string): Promise<boolean> {
    try {
        const response = await fetch(`/functions/v1/${agentName}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'health_check' })
        });
        return response.ok;
    } catch (error) {
        return false;
    }
}
```

## Performance Optimization

### Connection Pooling
```typescript
// Shared database connection
const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    {
        global: {
            headers: { 'x-application-name': 'stockon-agents' }
        }
    }
);
```

### Caching Strategy
```typescript
class AgentCache {
    private cache = new Map();
    private ttl = 5 * 60 * 1000; // 5 minutes
    
    get(key: string) {
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.timestamp < this.ttl) {
            return cached.data;
        }
        return null;
    }
    
    set(key: string, data: any) {
        this.cache.set(key, { data, timestamp: Date.now() });
    }
}
```

### Parallel Execution
```typescript
async function executeParallel(agentCalls: Array<{agent: string, data: any}>) {
    const promises = agentCalls.map(({agent, data}) => 
        callAgent(agent, data).catch(err => ({ error: err.message }))
    );
    
    return await Promise.allSettled(promises);
}
```

## Deployment Considerations

### Agent Start Order
1. **Database layer** (always first)
2. **Authentication & security** (Agent-6, Agent-18)
3. **Core services** (Agent-13, Agent-7, Agent-8)
4. **Business logic** (Agent-14, Agent-16, Agent-4)
5. **Interface agents** (Agent-20, Agent-19)

### Resource Allocation
- **High-priority**: Agent-18 (Security), Agent-6 (KYC)
- **Medium-priority**: Agent-14 (Marketplace), Agent-16 (Investment)
- **Low-priority**: Agent-19 (Education), Agent-20 (AI Assistant)

### Monitoring Dependencies
```typescript
// Monitor agent dependencies
setInterval(async () => {
    const criticalAgents = ['agent-6-kyc-aml', 'agent-18-security-monitoring'];
    
    for (const agent of criticalAgents) {
        const healthy = await checkAgentHealth(agent);
        if (!healthy) {
            // Alert system
            await sendAlert(`Critical agent ${agent} is down`);
        }
    }
}, 60000); // Check every minute
```

## Security Considerations

### Inter-Agent Authentication
```typescript
// Agent-to-agent authentication
const AGENT_SERVICE_TOKEN = Deno.env.get('AGENT_SERVICE_TOKEN');

async function callAuthenticatedAgent(agentName: string, data: any) {
    return await callAgent(agentName, {
        ...data,
        _auth_token: AGENT_SERVICE_TOKEN,
        _timestamp: Date.now()
    });
}
```

### Data Validation
```typescript
// Validate data between agents
function validateAgentData(data: any, schema: any): boolean {
    // Use Zod or similar for schema validation
    return schema.safeParse(data).success;
}
```

## Troubleshooting

### Common Issues

1. **Circular Dependencies**
   - Solution: Implement event-driven communication
   - Use shared services instead of direct calls

2. **Race Conditions**
   - Solution: Use database transactions and locking
   - Implement proper error handling and retries

3. **Performance Bottlenecks**
   - Solution: Use connection pooling and caching
   - Implement parallel execution where possible

4. **Authentication Failures**
   - Solution: Check environment variables and tokens
   - Verify agent service accounts have proper permissions

### Debug Tools

```typescript
// Agent dependency graph visualization
class DependencyDebugger {
    static async visualizeDependencies() {
        const agents = await supabase
            .from('agents')
            .select('agent_name, dependencies');
            
        // Generate Mermaid diagram
        return agents.data.map(agent => 
            `${agent.agent_name} --> ${agent.dependencies?.join(', ')}`
        ).join('\n');
    }
}
```

---

**Last Updated**: November 3, 2025  
**Version**: 1.0.0  
**Authors**: STOCKON Development Team
