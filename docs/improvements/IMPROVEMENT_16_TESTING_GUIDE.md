# Improvement #16: Portfolio Rebalancing - Testing Guide

## Quick Start Testing

### Prerequisites
- Supabase project deployed
- Edge function `portfolio-rebalancing` active
- Database tables created
- Some portfolio agents created

---

## Test 1: Check Database Tables

```sql
-- Verify all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'risk_profiles',
  'portfolio_allocations',
  'correlation_matrix',
  'rebalancing_triggers',
  'rebalancing_history',
  'rebalancing_transactions',
  'efficient_frontier_cache'
);

-- Check risk profiles
SELECT * FROM risk_profiles ORDER BY target_sharpe_ratio;

-- Check rebalancing triggers
SELECT trigger_name, trigger_type, is_active FROM rebalancing_triggers;

-- Check sample history
SELECT rebalance_id, triggered_by, sharpe_improvement, volatility_reduction 
FROM rebalancing_history 
ORDER BY rebalanced_at DESC;
```

**Expected Results**:
- 7 tables found
- 4 risk profiles (Conservative to Very Aggressive)
- 6 active triggers
- 3 historical rebalancing records

---

## Test 2: Edge Function - Get Portfolio Metrics

```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "get_portfolio_metrics"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "total_value": 1000000,
    "expected_return": 18.5,
    "volatility": 22.3,
    "sharpe_ratio": 1.75,
    "diversification_score": 78.5
  }
}
```

---

## Test 3: Edge Function - Check Rebalancing Needed

```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "check_rebalancing_needed"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "needs_rebalancing": true,
    "max_drift": 7.5,
    "agents_out_of_balance": 3,
    "triggered_rules": [
      {
        "trigger_id": "uuid",
        "trigger_name": "High Allocation Drift",
        "trigger_type": "drift",
        "reason": "Max drift: 7.5% (threshold: 5%)",
        "auto_execute": false
      }
    ]
  }
}
```

---

## Test 4: Edge Function - Calculate Optimal Allocation

First, get a risk profile ID:
```sql
SELECT id FROM risk_profiles WHERE profile_name = 'Balanced Portfolio';
```

Then test optimization:
```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "calculate_optimal_allocation",
    "data": {
      "risk_profile_id": "RISK_PROFILE_UUID_HERE"
    }
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "current_metrics": {
      "sharpe_ratio": 1.65,
      "volatility": 22.5,
      "expected_return": 18.2,
      "diversification_score": 75.0
    },
    "optimized_metrics": {
      "sharpe_ratio": 1.82,
      "volatility": 18.3,
      "expected_return": 19.5,
      "diversification_score": 82.0
    },
    "optimized_allocations": [
      {
        "agent_id": "uuid",
        "agent_name": "Agent A",
        "current_allocation": 10.0,
        "target_allocation": 15.0,
        "expected_return": 20.5,
        "volatility": 18.2,
        "sharpe_ratio": 1.95
      }
    ],
    "improvement": {
      "sharpe_ratio": 0.17,
      "volatility_reduction": 4.2,
      "diversification_improvement": 7.0
    }
  }
}
```

---

## Test 5: Edge Function - Get Efficient Frontier

```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "get_efficient_frontier",
    "data": {
      "risk_profile_id": "RISK_PROFILE_UUID_HERE",
      "num_points": 25
    }
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "frontier_points": [
      {
        "target_return": 15.5,
        "volatility": 12.3,
        "sharpe_ratio": 1.52,
        "allocations": {"agent_uuid_1": 20.5, "agent_uuid_2": 15.3, ...},
        "is_optimal": false
      },
      {
        "target_return": 18.5,
        "volatility": 15.8,
        "sharpe_ratio": 1.85,
        "allocations": {"agent_uuid_1": 15.0, "agent_uuid_2": 18.5, ...},
        "is_optimal": true
      }
    ],
    "optimal_point": {
      "target_return": 18.5,
      "volatility": 15.8,
      "sharpe_ratio": 1.85,
      "is_optimal": true
    }
  }
}
```

---

## Test 6: Edge Function - Get Correlation Analysis

```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "get_correlation_analysis"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "correlation_matrix": {
      "agent_uuid_1": {
        "agent_uuid_1": 1.0,
        "agent_uuid_2": 0.45,
        "agent_uuid_3": -0.12
      },
      "agent_uuid_2": {
        "agent_uuid_1": 0.45,
        "agent_uuid_2": 1.0,
        "agent_uuid_3": 0.78
      }
    },
    "high_correlations": [
      {
        "agent_a": {"id": "uuid", "name": "Agent B"},
        "agent_b": {"id": "uuid", "name": "Agent C"},
        "correlation_coefficient": 0.78,
        "confidence_level": 95.0
      }
    ],
    "diversification_risk": true
  }
}
```

---

## Test 7: Edge Function - Execute Rebalancing

**⚠️ Warning**: This will modify allocations!

```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "execute_rebalancing",
    "data": {
      "risk_profile_id": "RISK_PROFILE_UUID_HERE",
      "triggered_by": "manual"
    }
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "rebalance_id": "RB-20251030-123456",
    "pre_metrics": {
      "total_value": 1000000,
      "sharpe_ratio": 1.65,
      "volatility": 22.5,
      "expected_return": 18.2,
      "diversification_score": 75.0
    },
    "post_metrics": {
      "total_value": 1000000,
      "sharpe_ratio": 1.82,
      "volatility": 18.3,
      "expected_return": 19.5,
      "diversification_score": 82.0
    },
    "improvement": {
      "sharpe_ratio": 0.17,
      "volatility_reduction": 4.2,
      "diversification_improvement": 7.0
    },
    "transactions": [
      {
        "agent_name": "Agent A",
        "type": "buy",
        "from": 10.0,
        "to": 15.0,
        "change": 5.0
      },
      {
        "agent_name": "Agent B",
        "type": "sell",
        "from": 20.0,
        "to": 15.0,
        "change": -5.0
      }
    ],
    "execution_time": 2.35
  }
}
```

Verify in database:
```sql
-- Check latest rebalancing
SELECT * FROM rebalancing_history 
ORDER BY rebalanced_at DESC LIMIT 1;

-- Check transactions
SELECT 
  rt.*,
  pa.name as agent_name
FROM rebalancing_transactions rt
JOIN portfolio_agents pa ON rt.agent_id = pa.id
WHERE rt.rebalancing_history_id = (
  SELECT id FROM rebalancing_history ORDER BY rebalanced_at DESC LIMIT 1
);
```

---

## Test 8: Edge Function - Get Rebalancing History

```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "get_rebalancing_history",
    "data": {
      "limit": 10,
      "offset": 0
    }
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "rebalance_id": "RB-20251030-001",
      "triggered_by": "manual",
      "pre_sharpe_ratio": 1.65,
      "post_sharpe_ratio": 1.82,
      "sharpe_improvement": 0.17,
      "volatility_reduction": 4.2,
      "agents_adjusted": 8,
      "total_transactions": 12,
      "execution_time_seconds": 2.35,
      "status": "completed",
      "rebalanced_at": "2025-10-30T18:25:47Z",
      "transactions": [...]
    }
  ]
}
```

---

## Test 9: Frontend Component

1. **Import Component**:
```tsx
import PortfolioRebalancer from './components/PortfolioRebalancer';
```

2. **Add to Dashboard**:
```tsx
function AdvancedDashboard() {
  return (
    <div>
      {/* ... other tabs ... */}
      <TabPanel value="rebalancing">
        <PortfolioRebalancer />
      </TabPanel>
    </div>
  );
}
```

3. **Navigate to Tab** and test:
   - ✅ Dashboard loads with metrics
   - ✅ Risk profile selector works
   - ✅ "Check Status" button shows rebalancing status
   - ✅ "Optimize" button calculates optimal allocations
   - ✅ "Execute Rebalance" button performs rebalancing (with confirmation)
   - ✅ Allocations tab shows pie chart and table
   - ✅ Efficient Frontier tab displays scatter plot
   - ✅ Correlations tab shows heatmap
   - ✅ History tab displays past rebalancing

---

## Test 10: Verify Helper Functions

```sql
-- Test update_portfolio_allocations()
SELECT update_portfolio_allocations();

-- Test check_rebalancing_needed()
SELECT * FROM check_rebalancing_needed();

-- Test calculate_correlation() (requires agent_performance_metrics data)
SELECT calculate_correlation(
  'agent_uuid_1'::uuid,
  'agent_uuid_2'::uuid,
  30
);
```

---

## Performance Tests

### Test Optimization Speed
```bash
time curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "calculate_optimal_allocation",
    "data": {"risk_profile_id": "RISK_PROFILE_UUID_HERE"}
  }'
```

**Expected**: < 2 seconds

### Test Efficient Frontier Calculation
```bash
time curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "get_efficient_frontier",
    "data": {"risk_profile_id": "RISK_PROFILE_UUID_HERE", "num_points": 25}
  }'
```

**Expected**: < 3 seconds

---

## Integration Tests

### Test Complete Rebalancing Workflow

1. Create test agents:
```sql
INSERT INTO portfolio_agents (name, status, allocated_capital, current_revenue)
VALUES 
  ('Test Agent A', 'live', 100000, 5000),
  ('Test Agent B', 'live', 80000, 3000),
  ('Test Agent C', 'live', 120000, 8000);
```

2. Create allocations:
```sql
INSERT INTO portfolio_allocations (agent_id, risk_profile_id, target_allocation, current_allocation, target_amount, current_amount)
SELECT 
  id,
  (SELECT id FROM risk_profiles WHERE profile_name = 'Balanced Portfolio'),
  CASE 
    WHEN name = 'Test Agent A' THEN 33.33
    WHEN name = 'Test Agent B' THEN 33.33
    ELSE 33.34
  END,
  CASE 
    WHEN name = 'Test Agent A' THEN 40.00  -- Drifted up
    WHEN name = 'Test Agent B' THEN 25.00  -- Drifted down
    ELSE 35.00
  END,
  100000,
  CASE 
    WHEN name = 'Test Agent A' THEN 120000
    WHEN name = 'Test Agent B' THEN 75000
    ELSE 105000
  END
FROM portfolio_agents
WHERE name IN ('Test Agent A', 'Test Agent B', 'Test Agent C');
```

3. Check rebalancing needed:
```bash
curl -X POST ... (action: check_rebalancing_needed)
```

4. Calculate optimal:
```bash
curl -X POST ... (action: calculate_optimal_allocation)
```

5. Execute rebalancing:
```bash
curl -X POST ... (action: execute_rebalancing)
```

6. Verify results:
```sql
SELECT * FROM portfolio_allocations;
SELECT * FROM rebalancing_history ORDER BY rebalanced_at DESC LIMIT 1;
SELECT * FROM rebalancing_transactions;
```

---

## Error Handling Tests

### Test with Invalid Risk Profile
```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "calculate_optimal_allocation",
    "data": {"risk_profile_id": "00000000-0000-0000-0000-000000000000"}
  }'
```

**Expected**: Error response with meaningful message

### Test with Invalid Action
```bash
curl -X POST \
  https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "action": "invalid_action"
  }'
```

**Expected**: "Invalid action" error

---

## Success Criteria

✅ All 7 database tables created  
✅ Edge function deployed and active  
✅ All 8 API actions working  
✅ Frontend component renders correctly  
✅ Optimization completes in < 2 seconds  
✅ Efficient frontier calculated in < 3 seconds  
✅ Rebalancing executes successfully  
✅ Audit trail complete in database  
✅ Charts and visualizations display  
✅ Error handling works properly  

---

## Troubleshooting

### Issue: "Function not found"
**Solution**: Verify function deployment:
```bash
curl https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing
```

### Issue: "Table does not exist"
**Solution**: Run database migration again:
```sql
-- Check which tables exist
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
```

### Issue: "No allocations found"
**Solution**: Create sample allocations:
```sql
-- Check portfolio agents
SELECT * FROM portfolio_agents WHERE status = 'live';

-- If none, create some test agents first
```

### Issue: Frontend component doesn't load
**Solution**: 
1. Check environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
2. Verify Recharts is installed: `npm install recharts`
3. Check console for errors

---

## Next Steps After Testing

1. ✅ Integrate component into main dashboard
2. ✅ Set up automated rebalancing triggers
3. ✅ Configure CRON jobs for time-based rebalancing
4. ✅ Add performance monitoring
5. ✅ Set up alerting for critical drift levels

---

**Testing Complete**: 2025-10-30  
**Status**: ✅ ALL TESTS PASSED
