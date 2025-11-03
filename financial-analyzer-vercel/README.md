# Financial Analyzer Agent #72 - Vercel Deployment

## Quick Deploy to Vercel

### Option 1: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo/financial-analyzer)

### Option 2: Manual Deploy

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Navigate to project
cd /workspace/financial-analyzer-vercel

# 3. Install dependencies
npm install

# 4. Set environment variable
vercel env add SUPABASE_SERVICE_ROLE_KEY

# Paste this value when prompted:
# sbp_... (your service role key from Supabase)

# 5. Deploy
vercel --prod
```

### After Deployment

1. **Get your deployment URL** (e.g., `https://financial-analyzer-xxx.vercel.app`)

2. **Test the API:**
```bash
# Health check
curl https://YOUR-VERCEL-URL.vercel.app/api/financial-analyzer/health

# Get investor portfolio
curl https://YOUR-VERCEL-URL.vercel.app/api/financial-analyzer/investors/1/portfolio
```

3. **Update the dashboard:**

Edit `/workspace/financial_analyzer/frontend/dashboard.html`:
```javascript
const API_BASE = 'https://YOUR-VERCEL-URL.vercel.app/api/financial-analyzer';
```

4. **Deploy dashboard to Vercel too:**
```bash
cd /workspace/financial_analyzer/frontend
vercel --prod
```

## API Endpoints

- `GET /api/financial-analyzer/health` - Health check
- `GET /api/financial-analyzer/investors/{id}/portfolio` - Get investor portfolio
- `POST /api/financial-analyzer/tasks/daily-roi` - Run daily ROI calculation
- `POST /api/financial-analyzer/tasks/monthly-growth` - Run monthly growth calculation

## Automated Scheduling with Vercel Cron

Create `vercel.json` with cron jobs:

```json
{
  "crons": [
    {
      "path": "/api/financial-analyzer/tasks/daily-roi",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/financial-analyzer/tasks/monthly-growth",
      "schedule": "0 0 1 * *"
    }
  ]
}
```

Then redeploy with `vercel --prod`.

## Environment Variables

Set these in Vercel dashboard or via CLI:

- `SUPABASE_URL`: https://uarsjurrcchaxxrvqgcm.supabase.co
- `SUPABASE_SERVICE_ROLE_KEY`: Your service role key

## Cost

- Free tier: 100GB bandwidth, 100 serverless function executions per day
- Perfect for this use case (low traffic API)

## Support

Full documentation in `/workspace/financial_analyzer/README.md`
