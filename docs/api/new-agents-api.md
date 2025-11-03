# New Agents API Documentation

## Overview

This document provides comprehensive API documentation for all 21 agents in the STOCKON AI Platform. Each agent is implemented as a Supabase Edge Function and follows standardized patterns for request/response handling, authentication, and error management.

## Base Configuration

All agents share the following base configuration:

```typescript
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'false'
};
```

## Authentication

All agents require the following environment variables:
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key for database operations

## Agent Catalog

### 1. Agent-1: Project Validator

**Endpoint**: `/functions/v1/agent-1-project-validator`

**Description**: Validates project ideas against market criteria and feasibility.

**Request**:
```typescript
{
    "idea_text": "string",
    "target_industry": "string",
    "project_name": "string?"
}
```

**Response**:
```typescript
{
    "data": {
        "validation_score": "number",
        "validation_level": "string", // HIGH, MEDIUM, LOW
        "feasibility_factors": "string[]",
        "market_alignment": "string",
        "recommendations": "string[]"
    }
}
```

**Error Codes**:
- `VALIDATION_FAILED`: Project validation failed
- `MISSING_PARAMETERS`: Required parameters not provided

---

### 2. Agent-2: Smart Contract

**Endpoint**: `/functions/v1/agent-2-smart-contract`

**Description**: Handles smart contract development, deployment, and interaction.

**Request**:
```typescript
{
    "action": "string", // deploy, verify, interact
    "contract_code": "string?",
    "contract_name": "string?",
    "parameters": "object?"
}
```

**Response**:
```typescript
{
    "data": {
        "contract_address": "string",
        "transaction_hash": "string",
        "deployment_status": "string",
        "verification_url": "string?"
    }
}
```

**Error Codes**:
- `CONTRACT_DEPLOYMENT_FAILED`: Contract deployment failed
- `VERIFICATION_ERROR`: Contract verification failed

---

### 4. Agent-4: DAO Governance Engine

**Endpoint**: `/functions/v1/agent-4-dao-governance-engine`

**Description**: Manages DAO governance, voting, and proposal handling.

**Request**:
```typescript
{
    "action": "string", // create_proposal, vote, get_proposals
    "proposal_data": "object?",
    "voter_id": "string?",
    "vote_choice": "boolean?"
}
```

**Response**:
```typescript
{
    "data": {
        "proposal_id": "string",
        "vote_count": {
            "for": "number",
            "against": "number",
            "abstain": "number"
        },
        "proposal_status": "string",
        "execution_details": "object?"
    }
}
```

**Error Codes**:
- `PROPOSAL_CREATION_FAILED`: Failed to create proposal
- `VOTING_ERROR`: Voting operation failed
- `INVALID_VOTER`: Voter not authorized

---

### 5. Agent-5: Market Maker

**Endpoint**: `/functions/v1/agent-5-market-maker`

**Description**: Provides liquidity and market-making services.

**Request**:
```typescript
{
    "action": "string", // place_order, get_orders, cancel_order
    "order_data": {
        "token_a": "string",
        "token_b": "string",
        "amount": "number",
        "price": "number",
        "order_type": "string" // buy, sell
    }
}
```

**Response**:
```typescript
{
    "data": {
        "order_id": "string",
        "execution_price": "number",
        "filled_amount": "number",
        "remaining_amount": "number",
        "status": "string"
    }
}
```

**Error Codes**:
- `ORDER_PLACEMENT_FAILED`: Failed to place order
- `INSUFFICIENT_LIQUIDITY`: Not enough liquidity
- `INVALID_PRICE`: Invalid price parameters

---

### 5. Agent-5: Notification System

**Endpoint**: `/functions/v1/agent-5-notification-system`

**Description**: Manages notifications, alerts, and communication systems.

**Request**:
```typescript
{
    "action": "string", // send_notification, get_notifications, mark_read
    "notification_data": {
        "user_id": "string",
        "type": "string",
        "title": "string",
        "message": "string",
        "priority": "string" // low, medium, high
    }
}
```

**Response**:
```typescript
{
    "data": {
        "notification_id": "string",
        "delivery_status": "string",
        "delivery_timestamp": "string",
        "channels": "string[]"
    }
}
```

**Error Codes**:
- `NOTIFICATION_FAILED`: Failed to send notification
- `INVALID_USER`: User not found
- `RATE_LIMIT_EXCEEDED`: Too many notifications

---

### 6. Agent-6: KYC/AML

**Endpoint**: `/functions/v1/agent-6-kyc-aml`

**Description**: Handles Know Your Customer and Anti-Money Laundering verification.

**Request**:
```typescript
{
    "action": "string", // verify_identity, check_aml, get_status
    "user_data": {
        "user_id": "string",
        "document_type": "string",
        "document_data": "object?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "verification_id": "string",
        "verification_status": "string", // pending, approved, rejected
        "risk_score": "number",
        "aml_check_result": "object",
        "next_steps": "string[]"
    }
}
```

**Error Codes**:
- `VERIFICATION_FAILED`: KYC verification failed
- `AML_FLAGGED`: AML checks triggered
- `INVALID_DOCUMENT`: Document verification failed

---

### 7. Agent-7: Analytics

**Endpoint**: `/functions/v1/agent-7-analytics`

**Description**: Provides comprehensive analytics and reporting services.

**Request**:
```typescript
{
    "action": "string", // generate_report, get_metrics, analyze_trends
    "report_config": {
        "report_type": "string",
        "time_period": "string",
        "metrics": "string[]",
        "filters": "object?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "report_id": "string",
        "metrics": "object",
        "insights": "string[]",
        "trends": "object[]",
        "recommendations": "string[]"
    }
}
```

**Error Codes**:
- `REPORT_GENERATION_FAILED`: Failed to generate report
- `INVALID_METRICS`: Invalid metrics requested
- `DATA_UNAVAILABLE`: Required data not available

---

### 8. Agent-8: Legal Compliance

**Endpoint**: `/functions/v1/agent-8-legal-compliance`

**Description**: Monitors and ensures legal compliance across the platform.

**Request**:
```typescript
{
    "action": "string", // check_compliance, get_regulations, update_terms
    "compliance_data": {
        "entity_type": "string",
        "jurisdiction": "string",
        "activity_type": "string",
        "content": "object?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "compliance_status": "string", // compliant, non_compliant, pending
        "risk_assessment": "object",
        "required_actions": "string[]",
        "regulations_applicable": "string[]",
        "next_review_date": "string"
    }
}
```

**Error Codes**:
- `COMPLIANCE_CHECK_FAILED`: Compliance check failed
- `REGULATORY_UPDATE_REQUIRED`: Terms need updating
- `JURISDICTION_UNSUPPORTED`: Jurisdiction not supported

---

### 9. Agent-9: Token Economics

**Endpoint**: `/functions/v1/agent-9-token-economics`

**Description**: Manages token economics, distribution, and utility.

**Request**:
```typescript
{
    "action": "string", // calculate_distribution, get_economics, update_parameters
    "token_data": {
        "token_symbol": "string",
        "circulating_supply": "number",
        "total_supply": "number",
        "distribution_data": "object?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "tokenomics_config": "object",
        "distribution_analysis": "object",
        "economic_indicators": "object",
        "stability_metrics": "object",
        "recommendations": "string[]"
    }
}
```

**Error Codes**:
- `ECONOMIC_CALCULATION_FAILED`: Token economics calculation failed
- `INVALID_SUPPLY_DATA`: Invalid supply parameters
- `DISTRIBUTION_ERROR`: Distribution calculation error

---

### 10. Agent-10: Project Onboarding

**Endpoint**: `/functions/v1/agent-10-project-onboarding`

**Description**: Manages project onboarding and initialization processes.

**Request**:
```typescript
{
    "action": "string", // initiate_onboarding, check_status, complete_setup
    "project_data": {
        "project_name": "string",
        "project_type": "string",
        "founder_info": "object",
        "requirements": "string[]"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "onboarding_id": "string",
        "status": "string", // initiated, in_progress, completed
        "next_steps": "string[]",
        "completion_percentage": "number",
        "assigned_resources": "object[]"
    }
}
```

**Error Codes**:
- `ONBOARDING_FAILED`: Project onboarding failed
- `INCOMPLETE_DATA`: Required project data missing
- `RESOURCE_UNAVAILABLE`: Required resources not available

---

### 11. Agent-11: Community Manager

**Endpoint**: `/functions/v1/agent-11-community-manager`

**Description**: Manages community engagement and moderation.

**Request**:
```typescript
{
    "action": "string", // engage_user, moderate_content, get_insights
    "community_data": {
        "user_id": "string",
        "content_id": "string?",
        "engagement_type": "string",
        "content_data": "object?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "engagement_id": "string",
        "response_action": "string",
        "moderation_result": "object",
        "community_impact": "object",
        "follow_up_actions": "string[]"
    }
}
```

**Error Codes**:
- `ENGAGEMENT_FAILED`: User engagement failed
- `MODERATION_ERROR`: Content moderation failed
- `USER_NOT_FOUND`: User not in community

---

### 12. Agent-12: Smart Contract Deployer

**Endpoint**: `/functions/v1/agent-12-smart-contract-deployer`

**Description**: Specializes in smart contract deployment and verification.

**Request**:
```typescript
{
    "action": "string", // deploy, verify, test
    "contract_data": {
        "contract_code": "string",
        "contract_name": "string",
        "compiler_version": "string",
        "optimization": "boolean",
        "constructor_args": "any[]"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "deployment_id": "string",
        "contract_address": "string",
        "transaction_hash": "string",
        "verification_status": "string",
        "block_explorer_url": "string"
    }
}
```

**Error Codes**:
- `DEPLOYMENT_FAILED`: Contract deployment failed
- `COMPILATION_ERROR`: Contract compilation failed
- `VERIFICATION_FAILED`: Contract verification failed

---

### 13. Agent-13: Risk Score

**Endpoint**: `/functions/v1/agent-13-risk-score`

**Description**: Calculates risk scores for projects and investments.

**Request**:
```typescript
{
    "idea_text": "string",
    "target_industry": "string",
    "project_name": "string?"
}
```

**Response**:
```typescript
{
    "data": {
        "risk_score": "number", // 0-100
        "risk_level": "string", // LOW, MEDIUM, HIGH
        "risk_factors": "string[]",
        "analysis": {
            "high_risk_matches": "number",
            "low_risk_matches": "number",
            "industry_adjustment": "number",
            "project_name": "string"
        }
    }
}
```

**Error Codes**:
- `RISK_ASSESSMENT_FAILED`: Risk assessment failed
- `MISSING_PARAMETERS`: Required parameters not provided

---

### 14. Agent-14: Marketplace

**Endpoint**: `/functions/v1/agent-14-marketplace`

**Description**: Manages the agent marketplace and trading.

**Request**:
```typescript
{
    "action": "string", // list_agent, buy_agent, get_listings
    "marketplace_data": {
        "agent_id": "string?",
        "buyer_id": "string?",
        "listing_data": "object?",
        "transaction_data": "object?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "listing_id": "string",
        "transaction_id": "string?",
        "agent_details": "object",
        "price": "number",
        "status": "string",
        "transaction_hash": "string?"
    }
}
```

**Error Codes**:
- `LISTING_FAILED`: Agent listing failed
- `PURCHASE_FAILED`: Agent purchase failed
- `AGENT_NOT_AVAILABLE`: Agent not available for trade

---

### 15. Agent-15: Marketing Growth

**Endpoint**: `/functions/v1/agent-15-marketing-growth`

**Description**: Handles marketing automation and growth strategies.

**Request**:
```typescript
{
    "action": "string", // create_campaign, analyze_performance, optimize
    "marketing_data": {
        "campaign_type": "string",
        "target_audience": "object",
        "content_data": "object",
        "budget": "number",
        "channels": "string[]"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "campaign_id": "string",
        "performance_metrics": "object",
        "growth_indicators": "object",
        "optimization_suggestions": "string[]",
        "roi_estimate": "number"
    }
}
```

**Error Codes**:
- `CAMPAIGN_CREATION_FAILED`: Marketing campaign creation failed
- `PERFORMANCE_ANALYSIS_ERROR`: Performance analysis failed
- `INVALID_TARGET_AUDIENCE`: Target audience data invalid

---

### 16. Agent-16: Investment Advisor

**Endpoint**: `/functions/v1/agent-16-investment-advisor`

**Description**: Provides investment advice and portfolio management.

**Request**:
```typescript
{
    "action": "string", // analyze_investment, get_recommendations, rebalance
    "investment_data": {
        "portfolio_id": "string",
        "risk_tolerance": "string",
        "investment_goals": "object",
        "current_holdings": "object[]",
        "investment_amount": "number"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "advisor_id": "string",
        "recommendations": "object[]",
        "risk_assessment": "object",
        "expected_returns": "object",
        "portfolio_suggestions": "object",
        "action_plan": "string[]"
    }
}
```

**Error Codes**:
- `ANALYSIS_FAILED`: Investment analysis failed
- `INSUFFICIENT_DATA`: Insufficient data for analysis
- `INVALID_RISK_PROFILE`: Risk tolerance profile invalid

---

### 17. Agent-17: Oracle

**Endpoint**: `/functions/v1/agent-17-oracle`

**Description**: Provides external data feeds and oracle services.

**Request**:
```typescript
{
    "action": "string", // get_price, get_data, subscribe
    "oracle_request": {
        "data_type": "string", // price, weather, news, etc.
        "source": "string",
        "parameters": "object",
        "subscription_data": "object?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "oracle_id": "string",
        "data_value": "any",
        "timestamp": "string",
        "source": "string",
        "confidence_score": "number",
        "next_update": "string"
    }
}
```

**Error Codes**:
- `DATA_FETCH_FAILED`: Failed to fetch data from source
- `SOURCE_UNAVAILABLE`: Data source unavailable
- `INVALID_DATA_TYPE`: Requested data type not supported

---

### 18. Agent-18: Security Monitoring

**Endpoint**: `/functions/v1/agent-18-security-monitoring`

**Description**: Monitors platform security and detects threats.

**Request**:
```typescript
{
    "action": "string", // scan_system, detect_threats, get_status
    "monitoring_data": {
        "system_components": "string[]",
        "scan_type": "string", // full, partial, targeted
        "threat_indicators": "object?",
        "sensitivity_level": "string"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "scan_id": "string",
        "security_status": "string", // secure, warning, critical
        "threats_detected": "object[]",
        "vulnerabilities": "object[]",
        "recommendations": "string[]",
        "next_scan": "string"
    }
}
```

**Error Codes**:
- `SECURITY_SCAN_FAILED`: Security scan failed
- `CRITICAL_THREAT_DETECTED`: Critical security threat found
- `MONITORING_UNAVAILABLE`: Security monitoring unavailable

---

### 19. Agent-19: Education

**Endpoint**: `/functions/v1/agent-19-education`

**Description**: Provides educational content and training.

**Request**:
```typescript
{
    "action": "string", // get_course, track_progress, get_recommendations
    "education_data": {
        "user_id": "string",
        "course_type": "string",
        "difficulty_level": "string",
        "learning_goals": "string[]",
        "progress_data": "object?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "course_id": "string",
        "course_content": "object",
        "progress": "object",
        "recommendations": "object[]",
        "completion_estimate": "string",
        "achievements": "object[]"
    }
}
```

**Error Codes**:
- `COURSE_NOT_FOUND`: Requested course not found
- `PROGRESS_TRACKING_ERROR`: Progress tracking failed
- `INVALID_LEARNING_PATH`: Learning path invalid

---

### 20. Agent-20: AI Assistant

**Endpoint**: `/functions/v1/agent-20-ai-assistant`

**Description**: Provides AI-powered assistance and automation.

**Request**:
```typescript
{
    "action": "string", // chat, automate, analyze
    "assistant_request": {
        "query": "string",
        "context": "object",
        "assistant_type": "string", // general, specialized, technical
        "response_format": "string"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "response_id": "string",
        "ai_response": "string",
        "confidence_score": "number",
        "suggested_actions": "string[]",
        "related_topics": "string[]",
        "follow_up_questions": "string[]"
    }
}
```

**Error Codes**:
- `AI_PROCESSING_FAILED`: AI processing failed
- `INVALID_QUERY`: Query format invalid
- `ASSISTANT_UNAVAILABLE`: AI assistant unavailable

---

### 72. Agent-72: Financial Analyzer

**Endpoint**: `/functions/v1/agent-72-financial-analyzer`

**Description**: Analyzes financial performance and provides ROI calculations.

**Request**:
```typescript
{
    "agent_id": "string",
    "action": "string", // analyze, calculate_roi, assess_risk, generate_portfolio_metrics
    "financial_data": {
        "initial_investment": "number?",
        "current_value": "number?",
        "total_returns": "number?",
        "time_period_months": "number?",
        "market_volatility": "number?",
        "liquidity_ratio": "number?",
        "concentration_risk": "number?",
        "sector_risk": "number?"
    }
}
```

**Response**:
```typescript
{
    "data": {
        "analysis_timestamp": "string",
        "roi_percentage": "number",
        "performance_score": "number",
        "risk_assessment": {
            "risk_score": "number",
            "risk_level": "string",
            "risk_factors": "object",
            "mitigation_strategies": "string[]"
        },
        "recommendation": "string",
        "portfolio_metrics": {
            "sharpe_ratio": "number",
            "beta": "number",
            "alpha": "number",
            "volatility": "number",
            "max_drawdown": "number"
        }
    }
}
```

**Error Codes**:
- `FINANCIAL_ANALYSIS_ERROR`: Financial analysis failed
- `INVALID_DATA`: Financial data format invalid
- `CALCULATION_ERROR`: ROI calculation failed

---

## Error Response Format

All agents follow a standardized error response format:

```typescript
{
    "error": {
        "code": "ERROR_CODE",
        "message": "Human-readable error message",
        "details": "object?" // Additional error context
    }
}
```

## Rate Limiting

All agents implement rate limiting to prevent abuse:
- **Default limit**: 100 requests per minute per user
- **Burst limit**: 10 requests per second
- **Exceeding limits**: Returns HTTP 429 with `RATE_LIMIT_EXCEEDED` error

## Monitoring and Logging

All agents include:
- Structured logging with request/response tracking
- Error logging with stack traces
- Performance monitoring
- Security event logging

## Testing

Each agent includes:
- Unit tests for core functions
- Integration tests for database operations
- End-to-end tests for complete workflows
- Load testing for performance validation

## Support

For API support and questions:
- Check this documentation first
- Review error messages for specific guidance
- Contact the development team for complex issues
- File issues in the project repository

---

**Last Updated**: November 3, 2025  
**Version**: 1.0.0  
**Authors**: STOCKON Development Team
