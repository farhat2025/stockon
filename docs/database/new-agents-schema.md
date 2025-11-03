# New Agents Database Schema

## Overview

This document defines the database schema for all agents in the STOCKON AI Platform. The schema is designed to support scalable agent operations, data integrity, and efficient querying across the agent ecosystem.

## Database Architecture

The platform uses PostgreSQL through Supabase with the following architecture:
- **Row Level Security (RLS)**: All tables implement RLS for multi-tenant security
- **UUID Primary Keys**: All tables use UUIDs for global uniqueness
- **JSONB Fields**: Flexible metadata and configuration storage
- **Timestamp Tracking**: All records include creation and update timestamps
- **Soft Deletes**: Records are marked as deleted rather than physically removed

## Core Tables

### 1. Agent Registry

```sql
-- Master agent registry
CREATE TABLE agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_name TEXT UNIQUE NOT NULL,
    agent_type TEXT NOT NULL, -- project-validator, smart-contract, risk-score, etc.
    version TEXT NOT NULL DEFAULT '1.0.0',
    status TEXT NOT NULL DEFAULT 'active', -- active, inactive, maintenance, deprecated
    description TEXT,
    category TEXT, -- development, financial, legal, communication, etc.
    loop_assignment TEXT, -- development, communication, legal
    owner_id UUID REFERENCES profiles(id),
    configuration JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    performance_metrics JSONB DEFAULT '{}',
    deployment_info JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP
);

-- Enable RLS
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Agents are viewable by authenticated users" ON agents
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Agents can be managed by owners" ON agents
    FOR ALL USING (auth.uid() = owner_id);
```

### 2. Agent Dependencies

```sql
-- Agent dependency relationships
CREATE TABLE agent_dependencies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
    dependent_agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
    dependency_type TEXT NOT NULL, -- requires, optional, conflicts-with
    configuration JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(parent_agent_id, dependent_agent_id)
);

CREATE INDEX idx_agent_dependencies_parent ON agent_dependencies(parent_agent_id);
CREATE INDEX idx_agent_dependencies_dependent ON agent_dependencies(dependent_agent_id);

ALTER TABLE agent_dependencies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Dependencies viewable by authenticated users" ON agent_dependencies
    FOR SELECT USING (auth.role() = 'authenticated');
```

## Agent-Specific Tables

### Project Validation (Agent-1)

```sql
CREATE TABLE project_validations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL,
    idea_text TEXT NOT NULL,
    target_industry TEXT NOT NULL,
    project_name TEXT,
    validation_score INTEGER CHECK (validation_score >= 0 AND validation_score <= 100),
    validation_level TEXT CHECK (validation_level IN ('HIGH', 'MEDIUM', 'LOW')),
    feasibility_factors TEXT[],
    market_alignment TEXT,
    recommendations TEXT[],
    validator_agent_id UUID REFERENCES agents(id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_project_validations_project ON project_validations(project_id);
CREATE INDEX idx_project_validations_industry ON project_validations(target_industry);

ALTER TABLE project_validations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Validations viewable by project owners" ON project_validations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM projects 
            WHERE projects.id = project_validations.project_id 
            AND projects.owner_id = auth.uid()
        )
    );
```

### Smart Contract Management (Agent-2, Agent-12)

```sql
CREATE TABLE smart_contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_name TEXT NOT NULL,
    contract_code TEXT NOT NULL,
    contract_address TEXT,
    deployment_hash TEXT,
    network TEXT NOT NULL, -- mainnet, testnet, sepolia, etc.
    compiler_version TEXT,
    optimization_enabled BOOLEAN DEFAULT false,
    verification_status TEXT DEFAULT 'pending',
    verification_url TEXT,
    deployed_by UUID REFERENCES profiles(id),
    agent_id UUID REFERENCES agents(id),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    verified_at TIMESTAMP
);

CREATE INDEX idx_smart_contracts_address ON smart_contracts(contract_address);
CREATE INDEX idx_smart_contracts_network ON smart_contracts(network);
CREATE INDEX idx_smart_contracts_deployer ON smart_contracts(deployed_by);

ALTER TABLE smart_contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Contracts viewable by deployer" ON smart_contracts
    FOR SELECT USING (auth.uid() = deployed_by);

CREATE POLICY "Users can deploy contracts" ON smart_contracts
    FOR INSERT WITH CHECK (auth.uid() = deployed_by);
```

### DAO Governance (Agent-4)

```sql
CREATE TABLE dao_proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    proposal_title TEXT NOT NULL,
    proposal_description TEXT NOT NULL,
    proposal_type TEXT NOT NULL, -- governance, funding, parameter-change, etc.
    proposer_id UUID REFERENCES profiles(id),
    voting_start TIMESTAMP NOT NULL,
    voting_end TIMESTAMP NOT NULL,
    status TEXT DEFAULT 'active', -- active, passed, failed, cancelled, executed
    for_votes INTEGER DEFAULT 0,
    against_votes INTEGER DEFAULT 0,
    abstain_votes INTEGER DEFAULT 0,
    total_votes INTEGER DEFAULT 0,
    quorum_required INTEGER,
    execution_data JSONB,
    governance_agent_id UUID REFERENCES agents(id),
    created_at TIMESTAMP DEFAULT NOW(),
    executed_at TIMESTAMP
);

CREATE TABLE proposal_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    proposal_id UUID REFERENCES dao_proposals(id) ON DELETE CASCADE,
    voter_id UUID REFERENCES profiles(id),
    vote_choice BOOLEAN NOT NULL, -- true = for, false = against
    voting_power DECIMAL NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(proposal_id, voter_id)
);

CREATE INDEX idx_dao_proposals_status ON dao_proposals(status);
CREATE INDEX idx_dao_proposals_voting_period ON dao_proposals(voting_start, voting_end);
CREATE INDEX idx_proposal_votes_proposal ON proposal_votes(proposal_id);
CREATE INDEX idx_proposal_votes_voter ON proposal_votes(voter_id);

ALTER TABLE dao_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Proposals viewable by all" ON dao_proposals
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can vote on proposals" ON proposal_votes
    FOR INSERT WITH CHECK (auth.uid() = voter_id);
```

### Market Making (Agent-5)

```sql
CREATE TABLE market_maker_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_type TEXT NOT NULL, -- buy, sell
    token_a TEXT NOT NULL,
    token_b TEXT NOT NULL,
    amount DECIMAL NOT NULL,
    price DECIMAL NOT NULL,
    filled_amount DECIMAL DEFAULT 0,
    remaining_amount DECIMAL,
    order_status TEXT DEFAULT 'open', -- open, partially-filled, filled, cancelled
    trader_id UUID REFERENCES profiles(id),
    agent_id UUID REFERENCES agents(id),
    created_at TIMESTAMP DEFAULT NOW(),
    filled_at TIMESTAMP
);

CREATE TABLE market_maker_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES market_maker_orders(id),
    transaction_hash TEXT,
    from_address TEXT,
    to_address TEXT,
    amount DECIMAL,
    price DECIMAL,
    fee DECIMAL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW(),
    confirmed_at TIMESTAMP
);

CREATE INDEX idx_market_orders_trader ON market_maker_orders(trader_id);
CREATE INDEX idx_market_orders_status ON market_maker_orders(order_status);
CREATE INDEX idx_market_transactions_order ON market_maker_transactions(order_id);

ALTER TABLE market_maker_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_maker_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Orders viewable by traders" ON market_maker_orders
    FOR SELECT USING (auth.uid() = trader_id);

CREATE POLICY "Users can create orders" ON market_maker_orders
    FOR INSERT WITH CHECK (auth.uid() = trader_id);
```

### Notification System (Agent-5 Notification)

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    notification_type TEXT NOT NULL, -- system, alert, update, etc.
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT DEFAULT 'medium', -- low, medium, high, critical
    status TEXT DEFAULT 'unread', -- unread, read, archived
    action_required BOOLEAN DEFAULT false,
    action_url TEXT,
    metadata JSONB DEFAULT '{}',
    sent_at TIMESTAMP,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE notification_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    channel_type TEXT NOT NULL, -- email, sms, push, in-app
    endpoint TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_notifications_priority ON notifications(priority);
CREATE INDEX idx_notification_channels_user ON notification_channels(user_id);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_channels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own channels" ON notification_channels
    FOR ALL USING (auth.uid() = user_id);
```

### KYC/AML (Agent-6)

```sql
CREATE TABLE kyc_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    verification_type TEXT NOT NULL, -- basic, enhanced, premium
    status TEXT DEFAULT 'pending', -- pending, approved, rejected, expired
    risk_score INTEGER CHECK (risk_score >= 0 AND risk_score <= 100),
    verification_data JSONB DEFAULT '{}',
    documents JSONB DEFAULT '{}',
    aml_check_result JSONB DEFAULT '{}',
    provider_reference TEXT,
    verified_at TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE aml_screening_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id),
    screening_type TEXT NOT NULL, -- initial, periodic, triggered
    risk_level TEXT NOT NULL, -- low, medium, high, critical
    risk_factors JSONB DEFAULT '{}',
    sanctions_check BOOLEAN DEFAULT false,
    pep_check BOOLEAN DEFAULT false,
    adverse_media BOOLEAN DEFAULT false,
    screening_data JSONB DEFAULT '{}',
    next_screening_due TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_kyc_verifications_user ON kyc_verifications(user_id);
CREATE INDEX idx_kyc_verifications_status ON kyc_verifications(status);
CREATE INDEX idx_aml_screening_user ON aml_screening_results(user_id);
CREATE INDEX idx_aml_screening_due ON aml_screening_results(next_screening_due);

ALTER TABLE kyc_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE aml_screening_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own KYC" ON kyc_verifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own AML" ON aml_screening_results
    FOR SELECT USING (auth.uid() = user_id);
```

### Analytics (Agent-7)

```sql
CREATE TABLE analytics_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_type TEXT NOT NULL, -- performance, usage, financial, custom
    report_name TEXT NOT NULL,
    generated_by UUID REFERENCES profiles(id),
    agent_id UUID REFERENCES agents(id),
    report_data JSONB NOT NULL,
    metrics JSONB DEFAULT '{}',
    insights TEXT[],
    recommendations TEXT[],
    time_period_start TIMESTAMP,
    time_period_end TIMESTAMP,
    generated_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP
);

CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL,
    event_data JSONB NOT NULL,
    user_id UUID REFERENCES profiles(id),
    agent_id UUID REFERENCES agents(id),
    session_id TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_analytics_reports_type ON analytics_reports(report_type);
CREATE INDEX idx_analytics_reports_period ON analytics_reports(time_period_start, time_period_end);
CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_agent ON analytics_events(agent_id);

ALTER TABLE analytics_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reports" ON analytics_reports
    FOR SELECT USING (auth.uid() = generated_by);

CREATE POLICY "Events viewable by authenticated users" ON analytics_events
    FOR SELECT USING (auth.role() = 'authenticated');
```

### Legal Compliance (Agent-8)

```sql
CREATE TABLE legal_compliance_checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type TEXT NOT NULL, -- platform, agent, user, transaction
    entity_id UUID NOT NULL,
    jurisdiction TEXT NOT NULL,
    regulation_type TEXT NOT NULL,
    compliance_status TEXT DEFAULT 'pending', -- compliant, non-compliant, pending, review-required
    risk_assessment JSONB DEFAULT '{}',
    required_actions TEXT[],
    regulations_applicable TEXT[],
    checked_by_agent_id UUID REFERENCES agents(id),
    reviewed_by UUID REFERENCES profiles(id),
    next_review_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    reviewed_at TIMESTAMP
);

CREATE TABLE regulatory_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jurisdiction TEXT NOT NULL,
    regulation_code TEXT NOT NULL,
    update_type TEXT NOT NULL, -- new-regulation, amendment, repeal, guidance
    title TEXT NOT NULL,
    description TEXT,
    effective_date DATE NOT NULL,
    impact_assessment TEXT,
    compliance_deadline DATE,
    affected_entities TEXT[],
    status TEXT DEFAULT 'active', -- active, superseded, withdrawn
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_compliance_entity ON legal_compliance_checks(entity_type, entity_id);
CREATE INDEX idx_compliance_status ON legal_compliance_checks(compliance_status);
CREATE INDEX idx_regulatory_updates_jurisdiction ON regulatory_updates(jurisdiction);
CREATE INDEX idx_regulatory_updates_effective ON regulatory_updates(effective_date);

ALTER TABLE legal_compliance_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulatory_updates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Compliance checks viewable by owners" ON legal_compliance_checks
    FOR SELECT USING (
        entity_type = 'user' AND entity_id = auth.uid()
        OR entity_type = 'agent' AND EXISTS (
            SELECT 1 FROM agents WHERE agents.id = entity_id AND agents.owner_id = auth.uid()
        )
    );

CREATE POLICY "Regulatory updates viewable by all" ON regulatory_updates
    FOR SELECT USING (auth.role() = 'authenticated');
```

### Token Economics (Agent-9)

```sql
CREATE TABLE token_economics_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token_symbol TEXT UNIQUE NOT NULL,
    token_name TEXT NOT NULL,
    total_supply DECIMAL NOT NULL,
    circulating_supply DECIMAL DEFAULT 0,
    distribution_config JSONB NOT NULL,
    vesting_schedules JSONB DEFAULT '{}',
    utility_functions JSONB DEFAULT '{}',
    economic_model JSONB NOT NULL,
    governance_weight DECIMAL DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE token_distributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token_economics_id UUID REFERENCES token_economics_config(id),
    recipient_id UUID REFERENCES profiles(id),
    amount DECIMAL NOT NULL,
    distribution_type TEXT NOT NULL, -- initial, vesting, reward, airdrop
    vesting_schedule JSONB,
    claimed_amount DECIMAL DEFAULT 0,
    status TEXT DEFAULT 'pending', -- pending, vested, claimed, cancelled
    transaction_hash TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    vested_at TIMESTAMP,
    claimed_at TIMESTAMP
);

CREATE INDEX idx_token_economics_symbol ON token_economics_config(token_symbol);
CREATE INDEX idx_token_distributions_recipient ON token_distributions(recipient_id);
CREATE INDEX idx_token_distributions_status ON token_distributions(status);

ALTER TABLE token_economics_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE token_distributions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Token config viewable by authenticated users" ON token_economics_config
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can view own distributions" ON token_distributions
    FOR SELECT USING (auth.uid() = recipient_id);
```

### Risk Assessment (Agent-13)

```sql
CREATE TABLE risk_benchmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    industry TEXT NOT NULL,
    risk_type TEXT NOT NULL, -- high-risk, low-risk, medium-risk
    keywords TEXT[] NOT NULL,
    weight DECIMAL DEFAULT 1.0,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE industry_market_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    industry TEXT NOT NULL,
    data_point TEXT NOT NULL,
    value DECIMAL NOT NULL,
    data_source TEXT,
    collected_at TIMESTAMP DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

CREATE TABLE risk_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_type TEXT NOT NULL, -- project, investment, platform
    subject_id UUID NOT NULL, -- project_id, investment_id, etc.
    subject_type TEXT NOT NULL,
    risk_score INTEGER CHECK (risk_score >= 0 AND risk_score <= 100),
    risk_level TEXT CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH')),
    risk_factors TEXT[],
    assessment_data JSONB DEFAULT '{}',
    assessed_by_agent_id UUID REFERENCES agents(id),
    assessed_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP
);

CREATE INDEX idx_risk_benchmarks_industry ON risk_benchmarks(industry);
CREATE INDEX idx_risk_assessments_subject ON risk_assessments(subject_type, subject_id);
CREATE INDEX idx_risk_assessments_score ON risk_assessments(risk_score);

ALTER TABLE risk_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE industry_market_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Risk data viewable by authenticated users" ON risk_benchmarks
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Assessments viewable by subject owners" ON risk_assessments
    FOR SELECT USING (
        subject_type = 'user' AND subject_id = auth.uid()
        OR subject_type = 'project' AND EXISTS (
            SELECT 1 FROM projects WHERE projects.id = subject_id AND projects.owner_id = auth.uid()
        )
    );
```

### Investment Advisor (Agent-16)

```sql
CREATE TABLE investment_portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    portfolio_name TEXT NOT NULL,
    total_value DECIMAL DEFAULT 0,
    risk_profile TEXT NOT NULL, -- conservative, moderate, aggressive
    investment_goals JSONB DEFAULT '{}',
    rebalancing_settings JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE portfolio_holdings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id UUID REFERENCES investment_portfolios(id) ON DELETE CASCADE,
    asset_id UUID NOT NULL,
    asset_type TEXT NOT NULL, -- agent, token, stock, crypto
    quantity DECIMAL NOT NULL,
    purchase_price DECIMAL NOT NULL,
    current_price DECIMAL,
    purchase_date TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE investment_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id UUID REFERENCES investment_portfolios(id),
    user_id UUID REFERENCES profiles(id),
    recommendation_type TEXT NOT NULL, -- buy, sell, hold, rebalance
    asset_id UUID,
    recommended_action JSONB NOT NULL,
    reasoning TEXT NOT NULL,
    risk_level TEXT NOT NULL,
    expected_return DECIMAL,
    confidence_score DECIMAL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    status TEXT DEFAULT 'pending', -- pending, accepted, rejected, executed
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP
);

CREATE INDEX idx_portfolios_user ON investment_portfolios(user_id);
CREATE INDEX idx_holdings_portfolio ON portfolio_holdings(portfolio_id);
CREATE INDEX idx_recommendations_user ON investment_recommendations(user_id);
CREATE INDEX idx_recommendations_status ON investment_recommendations(status);

ALTER TABLE investment_portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_holdings ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own portfolios" ON investment_portfolios
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own holdings" ON portfolio_holdings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM investment_portfolios 
            WHERE investment_portfolios.id = portfolio_holdings.portfolio_id 
            AND investment_portfolios.user_id = auth.uid()
        )
    );
```

### Financial Analyzer (Agent-72)

```sql
CREATE TABLE financial_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type TEXT NOT NULL, -- agent, portfolio, investment
    entity_id UUID NOT NULL,
    metric_type TEXT NOT NULL, -- roi, sharpe-ratio, volatility, alpha, beta
    metric_value DECIMAL NOT NULL,
    calculation_date DATE NOT NULL,
    time_period TEXT NOT NULL, -- daily, weekly, monthly, yearly
    additional_data JSONB DEFAULT '{}',
    calculated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE portfolio_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id UUID REFERENCES investment_portfolios(id),
    date DATE NOT NULL,
    total_value DECIMAL NOT NULL,
    daily_return DECIMAL DEFAULT 0,
    cumulative_return DECIMAL DEFAULT 0,
    volatility DECIMAL,
    sharpe_ratio DECIMAL,
    max_drawdown DECIMAL,
    win_rate DECIMAL,
    profit_factor DECIMAL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_financial_performance_entity ON financial_performance(entity_type, entity_id);
CREATE INDEX idx_financial_performance_metric ON financial_performance(metric_type);
CREATE INDEX idx_portfolio_performance_portfolio ON portfolio_performance(portfolio_id);
CREATE INDEX idx_portfolio_performance_date ON portfolio_performance(date);

ALTER TABLE financial_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_performance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Financial data viewable by owners" ON financial_performance
    FOR SELECT USING (
        entity_type = 'user' AND entity_id = auth.uid()
        OR entity_type = 'portfolio' AND EXISTS (
            SELECT 1 FROM investment_portfolios 
            WHERE investment_portfolios.id = entity_id AND investment_portfolios.user_id = auth.uid()
        )
    );

CREATE POLICY "Portfolio performance viewable by owners" ON portfolio_performance
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM investment_portfolios 
            WHERE investment_portfolios.id = portfolio_performance.portfolio_id 
            AND investment_portfolios.user_id = auth.uid()
        )
    );
```

## Indexes for Performance

### Composite Indexes
```sql
-- Agent performance queries
CREATE INDEX idx_agents_category_status ON agents(category, status);

-- Transaction analytics
CREATE INDEX idx_transactions_agent_date ON transactions(agent_id, created_at);
CREATE INDEX idx_transactions_user_status ON transactions(user_id, status);

-- Risk assessment lookups
CREATE INDEX idx_risk_assessments_type_score ON risk_assessments(subject_type, risk_score);
```

### Partial Indexes
```sql
-- Active agents only
CREATE INDEX idx_agents_active ON agents(agent_name) WHERE status = 'active';

-- Recent transactions
CREATE INDEX idx_transactions_recent ON transactions(created_at, agent_id) 
WHERE created_at > NOW() - INTERVAL '30 days';

-- High-priority notifications
CREATE INDEX idx_notifications_high_priority ON notifications(user_id, priority, status) 
WHERE priority = 'high' AND status = 'unread';
```

## Data Retention Policies

### Automated Cleanup
```sql
-- Function to clean old analytics events
CREATE OR REPLACE FUNCTION cleanup_old_events()
RETURNS void AS $$
BEGIN
    DELETE FROM analytics_events 
    WHERE created_at < NOW() - INTERVAL '1 year';
    
    DELETE FROM notifications 
    WHERE status = 'read' AND read_at < NOW() - INTERVAL '6 months';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup (requires pg_cron extension)
SELECT cron.schedule('cleanup-events', '0 2 * * *', 'SELECT cleanup_old_events();');
```

### Archival Strategy
```sql
-- Archive old transaction records
CREATE TABLE transactions_archive (LIKE transactions INCLUDING ALL);

CREATE OR REPLACE FUNCTION archive_old_transactions()
RETURNS void AS $$
BEGIN
    INSERT INTO transactions_archive 
    SELECT * FROM transactions 
    WHERE created_at < NOW() - INTERVAL '2 years';
    
    DELETE FROM transactions 
    WHERE created_at < NOW() - INTERVAL '2 years';
END;
$$ LANGUAGE plpgsql;
```

## Security and Compliance

### Audit Logging
```sql
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name TEXT NOT NULL,
    operation TEXT NOT NULL, -- INSERT, UPDATE, DELETE
    record_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    changed_by UUID REFERENCES profiles(id),
    changed_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_audit_log_table ON audit_log(table_name, changed_at);
CREATE INDEX idx_audit_log_record ON audit_log(table_name, record_id);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Audit logs viewable by admins" ON audit_log
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role = 'admin'
        )
    );
```

### Row Level Security Examples
```sql
-- Users can only see their own data
CREATE POLICY "users_own_data" ON table_name
    FOR ALL USING (user_id = auth.uid());

-- Agents can access data based on ownership
CREATE POLICY "agents_own_data" ON table_name
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM agents 
            WHERE agents.id = agent_id 
            AND agents.owner_id = auth.uid()
        )
    );

-- Admins have full access
CREATE POLICY "admin_full_access" ON table_name
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role = 'admin'
        )
    );
```

## Migration Scripts

### Sample Migration
```sql
-- Migration: Add new agent table
BEGIN;

CREATE TABLE new_agent_table (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Add columns here
    created_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes
CREATE INDEX idx_new_agent_table_column ON new_agent_table(column_name);

-- Enable RLS
ALTER TABLE new_agent_table ENABLE ROW LEVEL SECURITY;

-- Add RLS policies
CREATE POLICY "policy_name" ON new_agent_table
    FOR SELECT USING (condition);

-- Insert initial data
INSERT INTO new_agent_table (column_name) VALUES ('value');

COMMIT;
```

---

**Last Updated**: November 3, 2025  
**Version**: 1.0.0  
**Authors**: STOCKON Development Team
