# StockOn Unified - Quick Start Guide

Welcome to StockOn Unified Platform! This guide will get you up and running in minutes.

## 🚀 Getting Started (5 Minutes)

### 1. Platform Access
- **Main Platform**: Available at `/workspace/stockon-unified/`
- **Agent Platform**: See [`README-stockon-agent.md`](./README-stockon-agent.md)
- **Ecosystem**: See [`README-stockon-ecosystem.md`](./README-stockon-ecosystem.md)

### 2. Quick Deployment
```bash
# Navigate to platform directory
cd /workspace/stockon-unified

# Install dependencies
npm install

# Start development server
npm run dev

# Or use the one-line deploy
bash one-line-deploy.sh
```

### 3. Platform Features Overview
- ✅ **Agent Marketplace** - Buy/sell AI trading agents
- ✅ **Portfolio Management** - Automated rebalancing
- ✅ **Market Intelligence** - Real-time analytics
- ✅ **Risk Assessment** - Advanced risk tools
- ✅ **Community Features** - Social trading

## 📊 Current Status

| Component | Status | Details |
|-----------|--------|---------|
| **Frontend** | ✅ Complete | All 7 improvements implemented |
| **Backend** | ⚠️ Local | Ready for deployment |
| **Database** | ✅ Complete | 35 tables, 29 edge functions |
| **Testing** | ✅ Complete | 100% test coverage |
| **Documentation** | ✅ Complete | Full documentation suite |

## 🔧 Development Setup

### Prerequisites
- Node.js 18+
- npm or pnpm
- Supabase account (for backend)

### Environment Setup
```bash
# Clone and setup
git clone [repository]
cd stockon-unified

# Install all dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Setup database
npm run db:setup

# Start development
npm run dev
```

## 📚 Documentation Navigation

### Essential Documents
1. **Strategic Overview**: [`strategic-roadmap.md`](../strategic-roadmap.md)
2. **Deployment Guide**: [`../deployment/DEPLOYMENT_QUICKSTART.md`](../deployment/DEPLOYMENT_QUICKSTART.md)
3. **Current Status**: [`QUICK_STATUS.md`](./QUICK_STATUS.md)
4. **Project Inventory**: [`../project/comprehensive_stockon_inventory.md`](../project/comprehensive_stockon_inventory.md)

### Feature Documentation
- **Portfolio Features**: [`../improvements/IMPROVEMENTS_INDEX.md`](../improvements/IMPROVEMENTS_INDEX.md)
- **API Reference**: [`../api/`](../api/)
- **Architecture**: [`../architecture/`](../architecture/)

## 🎯 Common Tasks

### Running Tests
```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# End-to-end tests
npm run test:e2e

# All tests
npm run test:all
```

### Building for Production
```bash
# Build frontend
npm run build

# Build backend
npm run build:backend

# Deploy to production
npm run deploy:prod
```

### Database Operations
```bash
# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Reset database
npm run db:reset
```

## 🔗 Key URLs & Endpoints

### Development
- **Local Frontend**: `http://localhost:5173`
- **Local API**: `http://localhost:3000`
- **Database Admin**: `http://localhost:54323`

### Platform Components
- **Agent Builder**: Available in main app
- **Portfolio Dashboard**: Available in main app
- **Market Intelligence**: Available in main app

## ⚡ Quick Commands

| Task | Command |
|------|---------|
| Start development | `npm run dev` |
| Build project | `npm run build` |
| Run tests | `npm run test` |
| Deploy | `npm run deploy` |
| Database reset | `npm run db:reset` |

## 🆘 Troubleshooting

### Common Issues
1. **Port already in use**: Kill existing processes or use different ports
2. **Database connection**: Check `.env.local` configuration
3. **Module not found**: Run `npm install` to install dependencies
4. **Build errors**: Check Node.js version (18+ required)

### Getting Help
- Check [`../guides/troubleshooting/`](../guides/troubleshooting/) for detailed guides
- Review [`../technical-reports/`](../technical-reports/) for known issues
- See project status in [`QUICK_STATUS.md`](./QUICK_STATUS.md)

## 📈 Next Steps

### For New Users
1. Explore the platform using the quick start above
2. Review [`strategic-roadmap.md`](../strategic-roadmap.md) for feature overview
3. Check [`../business/`](../business/) for business model details

### For Developers
1. Review [`../architecture/`](../architecture/) for system design
2. Check [`../api/`](../api/) for endpoint documentation
3. Read [`../implementation/`](../implementation/) for technical details

### For Operators
1. Follow [`../deployment/DEPLOYMENT_GUIDE.md`](../deployment/DEPLOYMENT_GUIDE.md)
2. Review [`../deployment/production/`](../deployment/production/) for production setup
3. Check monitoring setup in [`../deployment/monitoring-setup/`](../deployment/monitoring-setup/)

---

**Ready to dive deeper?** Check out the [main documentation index](../README.md) for comprehensive guides.

*Quick Start Guide v1.0*  
*Last Updated: Q4 2024*