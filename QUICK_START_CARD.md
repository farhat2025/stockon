# ⚡ StockOn Platform - Quick Start Card

## 🎯 Essential Commands

### First Time Setup:
```bash
# 1. Extract (if not done)
tar -xzf stockon-complete-platform.tar.gz

# 2. Navigate to project  
cd stockon-unified

# 3. Install dependencies
npm install

# 4. Start development (2 terminals)
# Terminal 1:
cd apps/stockon-ecosystem && npm run dev
# Terminal 2: 
cd apps/stockon-agent && npm run dev
```

### Daily Development:
```bash
# Start ecosystem app
cd apps/stockon-ecosystem && npm run dev

# Start agent app  
cd apps/stockon-agent && npm run dev

# Build for production
npm run build
```

## 🌐 Your URLs
- **Ecosystem App:** http://localhost:5173
- **Agent Builder:** http://localhost:5174
- **Supabase Backend:** https://uarsjurrcchaxxrvqgcm.supabase.co

## ✅ Platform Status
- ✅ 9 Frontend Apps Ready
- ✅ 14 Backend Functions Live
- ✅ 172 Database Tables
- ✅ 100% Complete & Operational

## 🔧 If Something Goes Wrong:
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Check Node.js
node --version  # Should be 18+
npm --version

# Verify files
ls -la stockon-unified/apps/
ls -la stockon-unified/supabase/functions/
```

---
**📚 Full guides:** STEP_BY_STEP_SETUP.md | TROUBLESHOOTING.md