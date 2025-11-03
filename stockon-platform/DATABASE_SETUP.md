# 🗄️ STOCKON Agent Marketplace - Database Setup Guide

## Overview
Complete Supabase database schema for the Agent Marketplace with 5 core tables, RLS policies, triggers, and helper functions.

---

## 📋 Quick Start

### 1. **Prerequisites**
- Supabase project created
- Supabase CLI installed: `npm install -g supabase`
- Service role key from Supabase dashboard

### 2. **Environment Variables**
Create `.env.local` in project root:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# For seed script
SUPABASE_URL=https://your-project.supabase.co
```

### 3. **Run Migration**

**Option A: Via Supabase Dashboard**
1. Go to your Supabase project
2. Navigate to SQL Editor
3. Copy contents of `supabase/migrations/20251102042138_create_agent_marketplace.sql`
4. Paste and run

**Option B: Via Supabase CLI**
```bash
# Link to your project
supabase link --project-ref your-project-ref

# Run migration
supabase db push

# Or apply specific migration
psql -h db.your-project.supabase.co -U postgres -d postgres -f supabase/migrations/20251102042138_create_agent_marketplace.sql
```

### 4. **Seed Database**
```bash
# Install dependencies (if not already)
npm install @supabase/supabase-js

# Run seed script
npx tsx scripts/seedAgents.ts

# Or with ts-node
npx ts-node scripts/seedAgents.ts
```

---

## 🗂️ Database Schema

### **Tables Overview**

| Table | Purpose | Key Features |
|-------|---------|--------------|
| `agents` | All AI agents in marketplace | 140+ agents, 9 categories, financial metrics |
| `agent_investments` | Investor investments | Ownership tracking, profit calculations |
| `bounty_applications` | Developer bounty applications | Progress tracking, vesting schedules |
| `profit_distributions` | Profit sharing records | Automated distributions, payment tracking |
| `founder_projects` | Founder project management | Agent selection, ROI tracking |

### **Custom Types**

```sql
-- Agent Classification
agent_status: LIVE | BETA | Q1_2026 | Q2_2026 | NEEDED
agent_tier: CORE | ORCHESTRATOR | SPECIALIZED
risk_level: LOW | MEDIUM | HIGH

-- Application & Project Status
bounty_status: OPEN | IN_PROGRESS | UNDER_REVIEW | COMPLETED | CANCELLED
application_status: PENDING | APPROVED | REJECTED | WITHDRAWN
project_status: ACTIVE | PAUSED | COMPLETED | CANCELLED
transaction_type: INVESTMENT | PROFIT_DISTRIBUTION | BOUNTY_PAYMENT | REFUND
```

---

## 🔐 Row Level Security (RLS)

All tables have RLS enabled with secure policies:

### **Agents Table**
- ✅ Public can view LIVE/BETA agents
- ✅ Authenticated users can view all agents
- ✅ Users can create/update/delete their own agents

### **Agent Investments**
- ✅ Investors can view their own investments
- ✅ Agent creators can view investments in their agents
- ✅ Users can create and update their own investments

### **Bounty Applications**
- ✅ Developers can view/update their own applications
- ✅ Agent creators can view/approve applications for their agents

### **Profit Distributions**
- ✅ Investors can view their own distributions
- ✅ Agent creators can create distributions for their agents

### **Founder Projects**
- ✅ Founders have full CRUD access to their own projects

---

## 📊 Key Functions

### **1. Calculate Funding Progress**
```sql
SELECT get_funding_progress('agent-uuid-here');
-- Returns percentage of funding goal reached
```

### **2. Get Investor Portfolio Metrics**
```sql
SELECT * FROM get_investor_portfolio_metrics('user-uuid-here');
-- Returns: total_invested, total_profit, total_value, average_roi, active_investments
```

### **3. Distribute Agent Profits**
```sql
SELECT * FROM distribute_agent_profits(
  'agent-uuid-here',
  10000.00,  -- revenue amount
  '2025-10-01',  -- period start
  '2025-10-31'   -- period end
);
-- Creates profit distribution records for all investors
```

---

## 🔍 Useful Views

### **Active Agents with Progress**
```sql
SELECT * FROM active_agents_with_progress
WHERE funding_stage = 'SEEKING_FUNDING';
```

### **Top Performing Agents**
```sql
SELECT * FROM top_performing_agents
LIMIT 10;
```

---

## 📈 Sample Queries

### **Get agents by category**
```sql
SELECT category, COUNT(*) as count, AVG(roi_potential) as avg_roi
FROM agents
WHERE status = 'LIVE'
GROUP BY category
ORDER BY count DESC;
```

### **Get investor's portfolio**
```sql
SELECT 
  a.name,
  ai.amount as invested,
  ai.shares_percentage,
  ai.total_profit_received,
  ai.roi_percentage
FROM agent_investments ai
JOIN agents a ON ai.agent_id = a.id
WHERE ai.investor_id = 'user-uuid-here'
  AND ai.is_active = TRUE
ORDER BY ai.roi_percentage DESC;
```

### **Get available bounties**
```sql
SELECT 
  name,
  bounty_title,
  bounty_reward,
  bounty_deadline,
  bounty_tech_stack
FROM agents
WHERE has_bounty = TRUE
  AND bounty_status = 'OPEN'
  AND bounty_deadline > NOW()
ORDER BY bounty_reward DESC;
```

### **Get developer's active work**
```sql
SELECT 
  a.name,
  ba.progress_percentage,
  ba.milestones_completed,
  ba.total_milestones,
  ba.estimated_completion_weeks
FROM bounty_applications ba
JOIN agents a ON ba.agent_id = a.id
WHERE ba.developer_id = 'user-uuid-here'
  AND ba.status IN ('APPROVED', 'IN_PROGRESS')
ORDER BY ba.applied_at DESC;
```

---

## 🚀 Integration with Frontend

### **1. Update API Client**
```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

### **2. Fetch Agents**
```typescript
// Example: Get all live agents
const { data: agents, error } = await supabase
  .from('agents')
  .select('*')
  .eq('status', 'LIVE')
  .order('created_at', { ascending: false });
```

### **3. Create Investment**
```typescript
// Example: Invest in an agent
const { data, error } = await supabase
  .from('agent_investments')
  .insert({
    agent_id: agentId,
    investor_id: userId,
    amount: investmentAmount,
    shares_percentage: calculatedSharePercentage
  })
  .select()
  .single();
```

### **4. Real-time Subscriptions**
```typescript
// Example: Subscribe to agent updates
const subscription = supabase
  .channel('agent-updates')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'agents'
    },
    (payload) => {
      console.log('Agent updated:', payload);
    }
  )
  .subscribe();
```

---

## 🔧 Maintenance

### **Backup Database**
```bash
# Via Supabase CLI
supabase db dump -f backup.sql

# Or via pg_dump
pg_dump -h db.your-project.supabase.co -U postgres -d postgres > backup.sql
```

### **Monitor Performance**
```sql
-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check slow queries
SELECT * FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```

---

## 🐛 Troubleshooting

### **Migration fails**
- Ensure you have proper permissions
- Check if tables already exist (drop them if needed)
- Verify Supabase version compatibility

### **Seed script fails**
- Verify environment variables are set
- Check Supabase service role key has proper permissions
- Ensure `agentsData.ts` file exists and is properly formatted

### **RLS blocks queries**
- Check if user is authenticated
- Verify RLS policies match your use case
- Use service role key for admin operations (bypasses RLS)

---

## 📝 Next Steps

1. ✅ Run migration to create tables
2. ✅ Run seed script to populate agents
3. ⏳ Update frontend components to use Supabase
4. ⏳ Implement authentication
5. ⏳ Add real-time subscriptions
6. ⏳ Create API endpoints for complex operations
7. ⏳ Add analytics and monitoring
8. ⏳ Deploy to production

---

## 📚 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Database Functions](https://supabase.com/docs/guides/database/functions)

---

**Questions or Issues?**
- Check Supabase logs in dashboard
- Review RLS policies if access denied
- Verify environment variables are correct
