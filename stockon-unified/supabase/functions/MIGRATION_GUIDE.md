# Supabase Edge Functions Migration Guide

## Overview
This guide documents the consolidation of Supabase Edge Functions to eliminate duplicates and maintain a clean, efficient codebase.

**Migration Date:** October 31, 2025  
**Functions Consolidated:** 29 → 14 core functions  
**Functions Archived:** 15 deprecated functions moved to `_archived/`  

---

## Archived Functions

The following 15 functions have been moved to `_archived/` directory and should no longer be used:

### Performance & Analytics
- ❌ **`performance-tracker`** → ✅ Use `performance-analytics`
- ❌ **`portfolio-optimizer`** → ✅ Use `portfolio-rebalancing`

### Agent Building & Development
- ❌ **`agent-factory`** → ✅ Use `agent-builder-studio`
- ❌ **`smart-mvp-builder`** → ✅ Use `agent-builder-studio`
- ❌ **`check-kill-scale-rules`** → ✅ Use `orchestrator`

### Marketing & Automation
- ❌ **`ab-test-optimizer`** → ✅ Use `market-intelligence`
- ❌ **`bundling-engine`** → ✅ Use `agent-builder-studio`
- ❌ **`white-label-automator`** → ✅ Use `orchestrator`
- ❌ **`auto-marketing`** → ✅ Use `market-intelligence`

### Analytics & Intelligence
- ❌ **`competitor-intelligence`** → ✅ Use `market-intelligence`
- ❌ **`customer-analytics`** → ✅ Use `data-monetization`
- ❌ **`revenue-optimization`** → ✅ Use `premium-intelligence`

### Business Operations
- ❌ **`pivot-engine`** → ✅ Use `ai-idea-validator`
- ❌ **`ml-success-predictor`** → ✅ Use `performance-analytics`
- ❌ **`submit-marketplace-idea`** → ✅ Use `agent-marketplace`

---

## Retained Core Functions

The following 14 functions remain as the official, production-ready set:

### 🚀 **Agent & Builder Functions**
1. **`agent-builder-studio`** - Complete no-code agent creation platform
2. **`agent-marketplace`** - Agent marketplace and distribution
3. **`ai-idea-validator`** - AI-powered idea validation
4. **`community-validation`** - Community-driven idea validation

### 📊 **Analytics & Intelligence**
5. **`performance-analytics`** - Comprehensive performance tracking with leaderboards
6. **`portfolio-rebalancing`** - Advanced Modern Portfolio Theory implementation
7. **`market-intelligence`** - AI-powered market scanning and analysis
8. **`data-monetization`** - Data products and API access monetization

### 🎯 **Business & Operations**
9. **`orchestrator`** - Master system coordinator
10. **`premium-intelligence`** - Subscription tier management
11. **`real-market-research`** - SERP API integration for market research
12. **`update-portfolio-metrics`** - Real-time metrics with Stripe integration

### 💰 **Investment & Finance**
13. **`investment-pods`** - Investment pod management
14. **`validate-agent-idea`** - Agent idea validation and analysis

---

## Frontend Migration Steps

### 1. Update Function Calls

Replace any references to archived functions in your frontend code:

```javascript
// ❌ OLD - DO NOT USE
const response = await supabase.functions.invoke('performance-tracker', { ... });
const response = await supabase.functions.invoke('agent-factory', { ... });
const response = await supabase.functions.invoke('competitor-intelligence', { ... });

// ✅ NEW - USE THESE
const response = await supabase.functions.invoke('performance-analytics', { ... });
const response = await supabase.functions.invoke('agent-builder-studio', { ... });
const response = await supabase.functions.invoke('market-intelligence', { ... });
```

### 2. Function Migration Mapping

| Archived Function | Replacement Function | Notes |
|------------------|---------------------|-------|
| `performance-tracker` | `performance-analytics` | More comprehensive with leaderboards |
| `portfolio-optimizer` | `portfolio-rebalancing` | Advanced MPT implementation |
| `agent-factory` | `agent-builder-studio` | Full no-code platform |
| `smart-mvp-builder` | `agent-builder-studio` | Integrated into studio |
| `competitor-intelligence` | `market-intelligence` | AI-powered scanning |
| `customer-analytics` | `data-monetization` | Enhanced analytics |
| `revenue-optimization` | `premium-intelligence` | Better subscription management |
| `pivot-engine` | `ai-idea-validator` | Advanced validation |
| `ml-success-predictor` | `performance-analytics` | ML prediction integrated |
| `check-kill-scale-rules` | `orchestrator` | Centralized orchestration |
| `ab-test-optimizer` | `market-intelligence` | Test optimization integrated |
| `bundling-engine` | `agent-builder-studio` | Bundling in studio |
| `white-label-automator` | `orchestrator` | Automation centralized |
| `auto-marketing` | `market-intelligence` | Marketing AI integrated |
| `submit-marketplace-idea` | `agent-marketplace` | Direct marketplace integration |

### 3. Update API Endpoints

If you have direct HTTP endpoints, update them:

```typescript
// ❌ OLD API Endpoints
POST /api/performance-tracker
POST /api/agent-factory
POST /api/competitor-intelligence

// ✅ NEW API Endpoints
POST /api/performance-analytics
POST /api/agent-builder-studio
POST /api/market-intelligence
```

### 4. Environment Variables

No changes to environment variables are required. The retained functions use the same configuration as the archived ones.

---

## Function Capabilities Comparison

### Performance Functions
- **Archived:** `performance-tracker` (349 lines) - Basic tracking
- **Kept:** `performance-analytics` (787 lines) - **Comprehensive with leaderboards, ML predictions, portfolio optimization**

### Portfolio Functions
- **Archived:** `portfolio-optimizer` (64 lines) - Simple Sharpe ratio
- **Kept:** `portfolio-rebalancing` (917 lines) - **Advanced Modern Portfolio Theory implementation**

### Agent Building
- **Archived:** `agent-factory` (320 lines) - Basic code generation
- **Archived:** `smart-mvp-builder` (622 lines) - Template-based
- **Kept:** `agent-builder-studio` (680 lines) - **Complete no-code platform**

### Market Intelligence
- **Archived:** `competitor-intelligence` (122 lines) - Basic tracking
- **Kept:** `market-intelligence` (529 lines) - **AI-powered market scanning**

---

## Testing Recommendations

### 1. Function Verification
Test all updated function calls to ensure equivalent functionality:

```javascript
// Test performance analytics
await supabase.functions.invoke('performance-analytics', {
  body: { action: 'leaderboard', timeframe: '7d' }
});

// Test agent builder
await supabase.functions.invoke('agent-builder-studio', {
  body: { action: 'create_agent', template: 'trading_bot' }
});

// Test market intelligence
await supabase.functions.invoke('market-intelligence', {
  body: { action: 'scan_markets', sector: 'tech' }
});
```

### 2. Integration Testing
Verify end-to-end workflows with the consolidated functions:
- Agent creation and validation
- Performance tracking and analytics
- Portfolio optimization and rebalancing
- Market intelligence and research

---

## Rollback Plan

If issues arise, archived functions can be restored:

```bash
# Restore a specific function
mv _archived/performance-tracker ../performance-tracker

# Restore all functions
mv _archived/* ../
```

---

## Support

For questions about function consolidation:
1. Review the `functions_consolidation_report.md` for detailed analysis
2. Check function documentation in each core function's `index.ts`
3. Test functionality thoroughly before production deployment

---

**Last Updated:** October 31, 2025  
**Version:** 1.0  
**Status:** Complete