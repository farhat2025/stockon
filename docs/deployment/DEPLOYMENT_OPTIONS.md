# STOCKON Platform - Local Deployment Options

## 🚀 One-Command Deployments

Choose the deployment method that works best for your setup:

### Option 1: Full Setup (Recommended)
```bash
bash deploy-local.sh
```
**What it does:**
- ✅ Checks all prerequisites
- ✅ Creates environment configuration
- ✅ Sets up frontend application
- ✅ Prepares database schema files
- ✅ Creates startup scripts
- ✅ Generates complete documentation

### Option 2: Minimal Setup (For existing projects)
```bash
cd stockon-agent-platform && npm install && npm run dev
```
**What it does:**
- ✅ Installs dependencies
- ✅ Starts development server
- ✅ Requires existing project structure

### Option 3: Ultra-Simple (One line)
```bash
curl -fsSL https://raw.githubusercontent.com/yourrepo/stockon-platform/main/deploy-local.sh | bash
```
**What it does:**
- ✅ Downloads and runs the full deployment script
- ✅ Same as Option 1 but without local files

## 📋 Step-by-Step Manual Setup

If you prefer manual control:

### 1. Prerequisites Check
```bash
# Check Node.js (should be 16+)
node --version

# Check npm
npm --version

# Check Git
git --version
```

### 2. Environment Setup
```bash
# Create environment file
cat > .env.local << 'EOF'
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
EOF
```

### 3. Frontend Setup
```bash
cd stockon-agent-platform
npm install
npm run dev
```

### 4. Database Setup
```bash
# Copy SQL files to your Supabase project
# Run setup_database.sql in Supabase SQL Editor
```

### 5. Edge Functions (Optional)
```bash
# Install Supabase CLI
npm install -g supabase

# Deploy functions
supabase functions deploy
```

## 🎯 Quick Start Commands

After deployment, use these commands:

### Development
```bash
# Start development server
bash start-development.sh

# Or manually
cd stockon-agent-platform && npm run dev
```

### Production Build
```bash
# Build for production
bash build-platform.sh

# Or manually
cd stockon-agent-platform && npm run build
```

## 🔧 Configuration

### Required API Keys
Edit `.env.local`:
```bash
# Supabase (Required)
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Optional APIs
VITE_OPENAI_API_KEY=your_openai_key
VITE_ANTHROPIC_API_KEY=your_anthropic_key
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key
```

### Database Setup
1. Open your Supabase project
2. Go to SQL Editor
3. Run the contents of `setup_database.sql`

### Edge Functions
1. Install Supabase CLI: `npm install -g supabase`
2. Login: `supabase login`
3. Link project: `supabase link --project-ref YOUR_REF`
4. Deploy: `supabase functions deploy`

## 📁 Generated Files

After running `bash deploy-local.sh`, you'll have:

```
├── .env.local                    # Environment configuration
├── .env.example                  # Configuration template
├── setup_database.sql           # Database schema
├── EDGE_FUNCTIONS_GUIDE.md       # Functions deployment guide
├── LOCAL_DEPLOYMENT_GUIDE.md     # Complete documentation
├── DEPLOYMENT_SUMMARY.md         # Deployment summary
├── start-development.sh          # Start dev server
├── build-platform.sh             # Build for production
└── stockon-agent-platform/       # Frontend application
    ├── src/                     # Source code
    ├── public/                  # Static assets
    ├── package.json             # Dependencies
    └── dist/                    # Build output
```

## 🚀 Platform Features

Once running, you'll have access to:

### Core Platform
- **Agent Portfolio Management** - Track 100+ AI agents
- **Real-time Analytics** - Performance dashboards
- **Market Intelligence** - AI-powered market scanning
- **Risk Assessment** - Automated risk evaluation
- **Social Trading** - Community-driven insights

### Advanced Features (21 Improvements)
1. **AI-Powered Idea Validator** - Validate concepts before building
2. **Community Validation** - Crowd-sourced feedback
3. **Smart MVP Builder** - Automated prototype creation
4. **Performance Analytics** - Comprehensive metrics
5. **API Marketplace** - Monetize AI agents
6. **Portfolio Rebalancing** - Modern Portfolio Theory
7. **Market Intelligence** - Predictive scanning
8. **Agent Builder Studio** - No-code creation
9. **Investment Pods** - Social investing groups
10. **Premium Tiers** - Freemium model
11. **Data Monetization** - API access marketplace
...and 10 more advanced features

## 📊 Platform Statistics

- **Database Tables**: 35+
- **Edge Functions**: 21
- **React Components**: 21+
- **Code Lines**: 15,000+
- **Documentation Pages**: 15+

## 🐛 Troubleshooting

### Common Issues

**Port 5173 already in use:**
```bash
# Edit vite.config.ts and change port
# Or kill process using the port
lsof -ti:5173 | xargs kill
```

**Dependencies installation fails:**
```bash
cd stockon-agent-platform
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

**Supabase connection fails:**
1. Verify URL and keys in `.env.local`
2. Check Supabase project status
3. Ensure database schema is imported

**Edge Functions don't deploy:**
```bash
# Reinstall Supabase CLI
npm uninstall -g supabase
npm install -g supabase@latest

# Login again
supabase login
```

### Getting Help

1. Check deployment log: `local_deployment_*.log`
2. Review documentation: `LOCAL_DEPLOYMENT_GUIDE.md`
3. Check platform status: http://localhost:5173

## 🎯 Performance Optimization

### For Development
- Use `npm run dev` with hot reload
- Enable React DevTools
- Monitor Supabase dashboard

### For Production
- Run `npm run build` for optimized bundle
- Enable compression on your server
- Set up CDN for static assets

## 📈 Monitoring

### Application Health
- Dashboard: http://localhost:5173
- API Health: Check browser console
- Database: Supabase dashboard

### Performance Metrics
- Build time: `npm run build`
- Bundle size: Check `dist/` directory
- API response times: Browser dev tools

---

## 🏁 Success Indicators

You'll know deployment worked when:
- ✅ Development server starts without errors
- ✅ http://localhost:5173 loads the platform
- ✅ Dashboard shows agent portfolio
- ✅ No console errors in browser
- ✅ Environment variables are loaded

**Ready to deploy? Choose your method above! 🚀**