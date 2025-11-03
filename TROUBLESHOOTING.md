# 🔧 StockOn Platform - Troubleshooting Guide

## Common Issues & Solutions

### Issue: "Node.js not found"
**Solution:**
- Install Node.js from https://nodejs.org/ (LTS version)
- Restart terminal after installation
- Verify: `node --version` and `npm --version`

### Issue: "Permission denied" when running scripts
**Solution (Mac/Linux):**
```bash
chmod +x quick-setup.sh
chmod +x verify-platform.sh
```

### Issue: "Port already in use" when running dev server
**Solution:**
```bash
# Kill processes using the ports
lsof -ti:5173 | xargs kill -9  # For port 5173
lsof -ti:5174 | xargs kill -9  # For port 5174

# Or use different ports
npm run dev -- --port 3000
```

### Issue: "Module not found" errors
**Solution:**
```bash
# Clean install dependencies
rm -rf node_modules package-lock.json
npm install

# For specific apps
cd apps/stockon-ecosystem
rm -rf node_modules package-lock.json  
npm install
cd ../..
```

### Issue: "Supabase connection failed"
**Solution:**
1. Check your internet connection
2. Verify environment variables in `.env.local`:
   ```
   VITE_SUPABASE_URL=https://uarsjurrcchaxxrvqgcm.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...
   ```
3. Check Supabase dashboard for service status

### Issue: "Build failed" errors
**Solution:**
```bash
# Clear build cache
rm -rf dist .next
npm run build

# Check for TypeScript errors
npm run type-check
```

## Quick Diagnostic Commands

### Check Platform Health:
```bash
# Run verification
bash verify-platform.sh

# Check Node.js and npm
node --version
npm --version

# Check project structure
ls -la stockon-unified/
```

### Check Dependencies:
```bash
# Check if node_modules exists
ls -la stockon-unified/node_modules

# Check specific app dependencies
ls -la stockon-unified/apps/stockon-ecosystem/node_modules
```

### Check Backend Connection:
```bash
# Test Supabase connection
curl -I https://uarsjurrcchaxxrvqgcm.supabase.co/rest/v1/

# Test specific edge function
curl -X POST https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/update-portfolio-metrics \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json"
```

## Getting Help

### Check Logs:
```bash
# Browser Console (F12)
# Look for red error messages

# Terminal Output
# Look for npm install errors
# Look for TypeScript compilation errors
```

### Platform Status:
- **Frontend Apps:** Check http://localhost:5173 and http://localhost:5174
- **Backend:** Check Supabase dashboard
- **Database:** Check Supabase database section

### Environment Check:
```bash
# Verify your environment
cd stockon-unified
cat apps/stockon-ecosystem/.env.local
cat apps/stockon-agent/.env.local
```

---

**Still having issues?** Your platform includes comprehensive documentation in the `stockon-unified/docs/` folder!