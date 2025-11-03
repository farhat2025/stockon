# Financial Analyzer Agent #72 - Deployment Guide

## Quick Start Summary

### ✅ What's Complete
1. **Database Schema** - All 4 tables created and seeded with realistic data
2. **Sample Data** - 3 investors with 15 diverse investments
3. **Edge Function Code** - Complete unified API with all calculations
4. **Arabic Dashboard** - Beautiful RTL interface ready to use
5. **Documentation** - Comprehensive README and test queries

### ⚠️ What's Pending
1. **Edge Function Deployment** - Blocked by Supabase function limit
2. **End-to-End Testing** - Needs deployed function URL
3. **Automated Scheduling** - Requires cron setup

---

## Option 1: Deploy to Alternative Platform (RECOMMENDED)

Since Supabase has reached the function limit, deploy to Vercel, Cloudflare, or AWS:

### Vercel Edge Functions
```bash
# Install Vercel CLI
npm i -g vercel

# Create project structure
mkdir -p api/financial-analyzer
cp financial_analyzer/supabase/functions/financial-analyzer-72/index.ts api/financial-analyzer/index.ts

# Deploy
vercel deploy
```

### Cloudflare Workers
```bash
# Install Wrangler
npm i -g wrangler

# Initialize
wrangler init financial-analyzer

# Copy function
cp financial_analyzer/supabase/functions/financial-analyzer-72/index.ts src/index.ts

# Deploy
wrangler publish
```

---

## Option 2: Use Supabase Client Directly

Modify the dashboard to use Supabase client instead of edge functions:

```html
<!-- Add to dashboard.html -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
  const supabase = createClient(
    'https://uarsjurrcchaxxrvqgcm.supabase.co',
    'YOUR_ANON_KEY'
  );
  
  async function loadPortfolio() {
    const investorId = document.getElementById('investorSelect').value;
    
    // Get investor
    const { data: investor } = await supabase
      .from('fin_investors')
      .select('*')
      .eq('id', investorId)
      .single();
    
    // Get investments
    const { data: investments } = await supabase
      .from('fin_investments')
      .select('*')
      .eq('investor_id', investorId);
    
    // Calculate metrics (use the Financial Calculator logic)
    // ...
  }
</script>
```

---

## Option 3: Replace Existing Function

If you can identify an unused function in the Supabase project:

```bash
# Get list of functions
curl -X GET "https://api.supabase.com/v1/projects/uarsjurrcchaxxrvqgcm/functions" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Choose a function to replace (e.g., "ai-risk-assessment")
# Deploy with same slug to replace it
```

---

## Testing the Database

Run these queries to verify everything works:

```sql
-- Check all data
SELECT 'Agents' as table_name, COUNT(*) FROM fin_agents
UNION ALL
SELECT 'Investors', COUNT(*) FROM fin_investors
UNION ALL
SELECT 'Investments', COUNT(*) FROM fin_investments;

-- View investor portfolios
SELECT 
    i.name,
    i.total_investment,
    i.current_portfolio_value,
    ROUND((i.current_portfolio_value - i.total_investment) / i.total_investment * 100, 2) as roi_pct,
    COUNT(inv.id) as investments
FROM fin_investors i
LEFT JOIN fin_investments inv ON inv.investor_id = i.id
GROUP BY i.id, i.name, i.total_investment, i.current_portfolio_value;

-- Performance by asset type
SELECT 
    asset_type,
    COUNT(*) as count,
    ROUND(SUM(initial_amount), 2) as invested,
    ROUND(SUM(current_value), 2) as current_value,
    ROUND((SUM(current_value) - SUM(initial_amount)) / SUM(initial_amount) * 100, 2) as roi_pct
FROM fin_investments
GROUP BY asset_type
ORDER BY roi_pct DESC;
```

---

## Using the Dashboard

### 1. Serve the HTML File
```bash
cd /workspace/financial_analyzer/frontend
python3 -m http.server 8080
```

### 2. Open in Browser
```
http://localhost:8080/dashboard.html
```

### 3. Update API URLs
Edit dashboard.html and replace:
```javascript
const API_BASE = 'YOUR_DEPLOYED_FUNCTION_URL';
```

### 4. Test Features
- Select investor from dropdown
- Click "تحليل المحفظة" (Analyze Portfolio)
- View metrics, investments, insights
- Test manual task execution

---

## Production Deployment Checklist

### Backend
- [ ] Deploy edge function to chosen platform
- [ ] Update CORS headers for your domain
- [ ] Set environment variables (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
- [ ] Test all API endpoints
- [ ] Setup monitoring/logging

### Frontend
- [ ] Update API URLs in dashboard.html
- [ ] Deploy to web hosting (Netlify, Vercel, S3, etc.)
- [ ] Configure custom domain
- [ ] Enable HTTPS
- [ ] Test on mobile devices

### Automation
- [ ] Setup cron jobs (pg_cron, GitHub Actions, or cron service)
- [ ] Schedule daily task (0 0 * * *)
- [ ] Schedule monthly task (0 0 1 * *)
- [ ] Test automated execution
- [ ] Setup alerts for failures

### Security
- [ ] Implement authentication if needed
- [ ] Review RLS policies
- [ ] Enable rate limiting
- [ ] Setup API key management
- [ ] Regular security audits

---

## Automated Scheduling Setup

### Option A: Supabase pg_cron

```sql
-- Enable extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Daily ROI calculation
SELECT cron.schedule(
  'daily-roi-calculation',
  '0 0 * * *',  -- Midnight daily
  $$SELECT net.http_post(
    url := 'YOUR_FUNCTION_URL/tasks/daily-roi',
    headers := '{"Content-Type": "application/json"}'::jsonb
  )$$
);

-- Monthly growth calculation
SELECT cron.schedule(
  'monthly-growth-calculation',
  '0 0 1 * *',  -- 1st of each month
  $$SELECT net.http_post(
    url := 'YOUR_FUNCTION_URL/tasks/monthly-growth',
    headers := '{"Content-Type": "application/json"}'::jsonb
  )$$
);

-- View scheduled jobs
SELECT * FROM cron.job;

-- Check job run history
SELECT * FROM cron.job_run_details ORDER BY start_time DESC LIMIT 10;
```

### Option B: GitHub Actions

Create `.github/workflows/financial-tasks.yml`:

```yaml
name: Financial Analysis Tasks

on:
  schedule:
    - cron: '0 0 * * *'    # Daily at midnight UTC
    - cron: '0 0 1 * *'    # Monthly on 1st

jobs:
  run-financial-tasks:
    runs-on: ubuntu-latest
    steps:
      - name: Run Daily ROI Calculation
        run: |
          curl -X POST "${{ secrets.FUNCTION_URL }}/tasks/daily-roi"
      
      - name: Run Monthly Growth (on 1st only)
        if: github.event.schedule == '0 0 1 * *'
        run: |
          curl -X POST "${{ secrets.FUNCTION_URL }}/tasks/monthly-growth"
```

### Option C: External Cron Service

Use services like:
- **EasyCron** (https://www.easycron.com/)
- **cron-job.org** (https://cron-job.org/)
- **Zapier** (scheduled webhooks)

Setup:
1. Create account
2. Add scheduled task
3. Set URL: `YOUR_FUNCTION_URL/tasks/daily-roi`
4. Set schedule: Daily at midnight
5. Repeat for monthly task

---

## Monitoring & Maintenance

### Performance Monitoring
```sql
-- Recent performance history
SELECT 
    metric_type,
    COUNT(*) as records,
    MIN(recorded_at) as first_record,
    MAX(recorded_at) as last_record
FROM fin_performance_history
GROUP BY metric_type;

-- Daily ROI trends
SELECT 
    DATE(recorded_at) as date,
    COUNT(*) as calculations,
    ROUND(AVG(metric_value), 2) as avg_roi
FROM fin_performance_history
WHERE metric_type = 'roi'
GROUP BY DATE(recorded_at)
ORDER BY date DESC
LIMIT 30;
```

### Health Checks
```bash
# API health check
curl YOUR_FUNCTION_URL/health

# Database connection
psql YOUR_DATABASE_URL -c "SELECT COUNT(*) FROM fin_investors;"
```

---

## Troubleshooting

### Edge Function Not Deploying
**Error**: `Max number of functions reached`
**Solution**: Use one of the alternative deployment options above

### Dashboard Not Loading Data
**Check**:
1. API URL is correct
2. CORS headers are set
3. Network tab in browser console
4. Function logs for errors

### Calculations Seem Wrong
**Verify**:
```sql
-- Test manual calculation vs stored
SELECT 
    asset_name,
    initial_amount,
    current_value,
    roi as stored_roi,
    ROUND((current_value - initial_amount), 2) as calculated_roi,
    CASE 
        WHEN ABS(roi - (current_value - initial_amount)) < 0.01 THEN 'OK'
        ELSE 'ERROR'
    END as status
FROM fin_investments;
```

---

## Support

For issues or questions:
1. Check README.md for detailed documentation
2. Review test_queries.sql for database examples
3. Inspect edge function logs in deployment platform
4. Verify database data with SQL queries

---

## Summary

**Database**: ✅ Fully deployed and populated
**Edge Function**: ✅ Code complete, ready to deploy
**Dashboard**: ✅ Complete and functional
**Deployment**: ⚠️ Choose Option 1, 2, or 3 above

Once deployed, the system will provide:
- Real-time portfolio analysis
- Deterministic financial calculations
- Arabic RTL dashboard
- Automated daily/monthly tasks
- Complete investment tracking
