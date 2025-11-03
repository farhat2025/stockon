# 🔧 Supabase "Requested Path is Invalid" - Fix Guide

## 🚨 **Common Causes & Solutions**

### 1. **Incorrect Edge Function URL**
**Error:** `"requested path is invalid"`

**✅ CORRECT URL Format:**
```
https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/FUNCTION_NAME
```

**❌ INCORRECT Examples:**
```
https://uarsjurrcchaxxrvqgcm.supabase.co/rest/v1/functions/v1/FUNCTION_NAME
https://uarsjurrcchaxxrvqgcm.supabase.co/api/FUNCTION_NAME
```

### 2. **Available Edge Functions**

Your deployed functions:

**Main Functions:**
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-builder-studio`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/ai-idea-validator`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-marketplace`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/performance-analytics`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/update-portfolio-metrics`

**Utility Functions:**
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/community-validation`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/data-monetization`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/investment-pods`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/market-intelligence`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/orchestrator`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/portfolio-rebalancing`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/premium-intelligence`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/real-market-research`
- `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/validate-agent-idea`

### 3. **Correct Request Format**

**✅ Frontend API Call:**
```javascript
// CORRECT FORMAT
const response = await fetch('https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/ai-idea-validator', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${VITE_SUPABASE_ANON_KEY}`,
    'apikey': VITE_SUPABASE_ANON_KEY
  },
  body: JSON.stringify({
    action: 'validate_idea',
    agent_idea: {
      concept: 'AI trading bot for crypto',
      target_market: 'cryptocurrency traders',
      pricing_model: 'subscription'
    }
  })
});
```

### 4. **Check Your Environment Variables**

**Required in `.env.local`:**
```bash
VITE_SUPABASE_URL=https://uarsjurrcchaxxrvqgcm.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI
```

### 5. **Test Backend Connection**

**Test with curl:**
```bash
# Test basic connectivity
curl -X POST https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/update-portfolio-metrics \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI" \
  -H "Content-Type: application/json" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI" \
  -d '{"action": "get_portfolio_overview"}'
```

### 6. **Frontend Implementation Examples**

**✅ CORRECT Usage:**
```javascript
// Import Supabase client
import { createClient } from '@supabase/supabase-js'

// Initialize client
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
)

// Call edge function
const { data, error } = await supabase.functions.invoke('ai-idea-validator', {
  body: {
    action: 'validate_idea',
    agent_idea: {
      concept: 'AI trading bot',
      target_market: 'crypto traders'
    }
  }
})
```

### 7. **Debug Steps**

**Step 1: Check Network Tab**
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to call the backend
4. Look for the exact URL being requested
5. Check response status and error message

**Step 2: Verify URL Format**
Ensure you're using:
```
https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/FUNCTION_NAME
```

**Step 3: Check Authentication**
- Verify ANON_KEY is correct
- Ensure Authorization header is set
- Check apikey header is included

### 8. **Common Fixes**

**If you see "requested path is invalid":**

1. **Fix URL:** Add `/functions/v1/` in the path
2. **Fix Method:** Use POST for most functions
3. **Fix Headers:** Include both Authorization and apikey
4. **Fix Body:** Use JSON.stringify() for request body

### 9. **Environment Check Commands**

```bash
# Check your .env files
cat stockon-unified/apps/stockon-ecosystem/.env.local
cat stockon-unified/apps/stockon-agent/.env.local

# Verify URLs
echo "Supabase URL should be: https://uarsjurrcchaxxrvqgcm.supabase.co"
```

### 10. **Get Support**

If issues persist:

1. **Check Supabase Dashboard:**
   - Go to https://supabase.com/dashboard
   - Select your project
   - Check Edge Functions section

2. **Check Logs:**
   - Go to Logs section
   - Look for recent errors

3. **Verify Project Status:**
   - Project: uarsjurrcchaxxrvqgcm
   - Should show "Active" status

---

**✅ Your backend IS working** - the issue is just the request format. Follow the correct URL structure above and it will work!