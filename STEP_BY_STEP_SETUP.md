# 🚀 StockOn Platform - Complete Setup Guide

## Step 1: Extract Your Platform Package

### Windows Users:
1. Right-click on `stockon-complete-platform.tar.gz`
2. Choose "Extract All..."
3. Select destination folder (e.g., `C:\Projects\`)
4. Click "Extract"

### Mac/Linux Users:
```bash
# Navigate to your download folder
cd ~/Downloads

# Extract the platform
tar -xzf stockon-complete-platform.tar.gz

# Move to your projects directory (optional)
mv stockon-unified ~/Projects/
cd ~/Projects/stockon-unified
```

## Step 2: Verify Your Platform Structure

Run the verification script:
```bash
# Make script executable (Mac/Linux)
chmod +x verify-platform.sh

# Run verification
bash verify-platform.sh
```

**Expected Output:**
- ✅ 9 Frontend Applications
- ✅ 14 Backend Edge Functions  
- ✅ 172 Database Tables
- ✅ Complete documentation

## Step 3: Install Node.js and Dependencies

### Install Node.js (if not already installed):
- Download from: https://nodejs.org/ (LTS version recommended)
- Verify installation: `node --version` and `npm --version`

### Install project dependencies:
```bash
# Navigate to main project
cd stockon-unified

# Install root dependencies
npm install

# Install dependencies for main apps
cd apps/stockon-ecosystem
npm install

cd ../stockon-agent  
npm install
```

## Step 4: Configure Environment (Optional)

Your Supabase credentials are already configured, but you can add more:

### Create additional .env files:
```bash
# In apps/stockon-ecosystem/.env.local
VITE_OPENAI_API_KEY=your_openai_key_here
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key_here

# In apps/stockon-agent/.env.local  
VITE_OPENAI_API_KEY=your_openai_key_here
```

## Step 5: Start Development Servers

### Option A: Start Individual Apps
```bash
# Terminal 1: Main Ecosystem Platform
cd apps/stockon-ecosystem
npm run dev
# Opens at: http://localhost:5173

# Terminal 2: Agent Builder Platform  
cd apps/stockon-agent
npm run dev
# Opens at: http://localhost:5174
```

### Option B: Start All Apps at Once
```bash
# From root directory
npm run dev --workspace=apps/stockon-ecosystem &
npm run dev --workspace=apps/stockon-agent &
```

## Step 6: Access Your Platform

### Main Applications:
1. **StockOn Ecosystem:** http://localhost:5173
   - Main dashboard and features
   - Portfolio management
   - Market intelligence

2. **Agent Builder:** http://localhost:5174  
   - Create AI agents
   - Agent marketplace
   - Agent validation

3. **Other Apps** (when needed):
   - Admin Panel: http://localhost:5175
   - Analytics: http://localhost:5176
   - Security Dashboard: http://localhost:5177

## Step 7: Test Your Backend Connection

### Check Backend Status:
1. Open browser console (F12)
2. Navigate to any app
3. Check for errors in console
4. Look for successful API calls

### Test Edge Functions:
Your backend is already live! Test endpoints:
- AI Validator: `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/ai-idea-validator`
- Portfolio: `https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/update-portfolio-metrics`

## Step 8: Build for Production

### Build Frontend Apps:
```bash
# Build all apps
npm run build

# Build specific app
npm run build --workspace=apps/stockon-ecosystem
npm run build --workspace=apps/stockon-agent
```

### Deploy Built Files:
Built files will be in:
- `apps/stockon-ecosystem/dist/`
- `apps/stockon-agent/dist/`

Upload these folders to any static hosting service (Vercel, Netlify, etc.)

## Step 9: Explore Your Platform Features

### ✅ Available Features:
1. **AI Agent Builder Studio** - Create agents without code
2. **Agent Marketplace** - Trade and monetize agents
3. **Real-time Analytics** - Monitor performance
4. **Market Intelligence** - AI-powered research
5. **Investment Pods** - Collaborative investing
6. **Portfolio Management** - Track and optimize
7. **Community Validation** - Get feedback
8. **Data Monetization** - Monetize data

### Test Each Feature:
1. Go to Ecosystem app
2. Try creating an agent
3. Check analytics dashboard
4. Test portfolio features
5. Explore market intelligence

## Step 10: Customize Your Platform

### Add Your Branding:
```bash
# Edit logo files
apps/stockon-ecosystem/public/logo.png
apps/stockon-agent/public/logo.png

# Update app names in package.json
# Update colors in src/theme/ files
```

### Add Your Features:
```bash
# Create new components in src/components/
# Add new pages in src/pages/
# Create new backend functions in supabase/functions/
```

## Step 11: Monitor and Maintain

### Check Logs:
- Browser console for frontend errors
- Supabase dashboard for backend logs
- Network tab for API debugging

### Database Management:
- Access your Supabase dashboard
- View tables and data
- Run custom queries

## Step 12: Next Level Features

### Add API Integrations:
1. **OpenAI:** Enhanced AI features
2. **Stripe:** Payment processing
3. **Yahoo Finance:** Real market data
4. **Twitter:** Social sentiment

### Add More Edge Functions:
```bash
# Create new function
mkdir supabase/functions/your-new-function
# Edit supabase/functions/your-new-function/index.ts
# Deploy using Supabase CLI
```

## 🎉 You're All Set!

### Quick Reference Commands:
```bash
# Start development
npm run dev --workspace=apps/stockon-ecosystem

# Build for production  
npm run build

# Check project status
bash verify-platform.sh

# View project structure
tree stockon-unified -L 2
```

### Your Live Environment:
- **Supabase URL:** https://uarsjurrcchaxxrvqgcm.supabase.co
- **Database:** 172 tables operational
- **Functions:** 14 edge functions deployed
- **Status:** 100% Ready for Production

---

**Need Help?** Your platform includes comprehensive documentation in the `docs/` folder and multiple guide files throughout the project.