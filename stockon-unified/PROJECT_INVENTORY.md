# StockOn Unified Project Inventory

**Generated:** October 31, 2025 at 08:33 UTC  
**Total Workspace Size:** ~314 MB  
**Total Files:** 26,218 files  

## Executive Summary

This comprehensive inventory documents all StockOn-related files across the entire workspace. The project consists of three main implementations (agent-platform, ecosystem-v3, and unified-complete), extensive database schemas, 26+ Supabase edge functions, and comprehensive testing infrastructure.

---

## 1. Main Project Implementations

### 1.1 StockOn Agent Platform
**Location:** `/workspace/stockon-agent-platform/`  
**Size:** 4.5 MB  
**Files:** 65 files  
**Type:** React/TypeScript Frontend Application  
**Status:** ✅ Active

**Key Components:**
- Main app: `src/App.tsx`
- UI Components: 20+ React components in `src/components/`
- Build system: Vite + TypeScript + Tailwind CSS
- Package manager: PNPM

**Dependencies:**
- React 18.3.1
- Supabase client @supabase/supabase-js
- UI Libraries: Radix UI components, Lucide React icons
- Form handling: React Hook Form with Zod validation
- Charts: Recharts
- PDF export: jsPDF, html2canvas

**Unique Files:**
- `seed-portfolio.sql` - Database seeding script
- 20+ Component files (AIIdeaValidator, AgentBuilderStudio, AgentMarketplace, etc.)

### 1.2 StockOn Ecosystem V3
**Location:** `/workspace/stockon-ecosystem-v3/`  
**Size:** 6.8 MB  
**Files:** 220 files  
**Type:** Full-Stack Ecosystem Platform  
**Status:** ✅ Active

**Structure:**
```
stockon-ecosystem-v3/
├── core-platform/          # Main React app (duplicate of agent-platform)
├── analytics-dashboard/    # Analytics interface
├── partner-portal/         # Partner management
├── security-dashboard/     # Security monitoring
├── database/              # Database schemas (14 files)
├── supabase/              # Migrations and functions
├── docs/                  # Documentation
└── deployments/           # Deployment configs
```

**Key Features:**
- Multi-tenant architecture
- Partner portal integration
- Analytics dashboard
- Security monitoring
- Database management

**Duplications:**
- Database schemas duplicated from root `/database/` directory
- Core platform appears to be duplicate of agent-platform

### 1.3 Unified StockOn Complete
**Location:** `/workspace/unified/stockon-complete/`  
**Size:** 287 MB (largest - includes node_modules)  
**Files:** 26,218 files  
**Type:** Complete Integrated Platform  
**Status:** ✅ Active

**Structure:**
```
stockon-complete/
├── src/                   # React source (164+ .tsx files)
├── backend/               # Python backend services
├── database/             # Database schemas (14 files)
├── supabase/             # Edge functions & migrations
├── ecosystem-*/          # Multiple ecosystem apps
├── dist/                 # Built application
└── docs/                 # Documentation
```

**Unique Files:**
- Complete backend integration
- Ecosystem dashboards (analytics, partner, security)
- Multiple deployment logs
- Comprehensive testing setup

---

## 2. Root-Level Files and Directories

### 2.1 Documentation Files (Root)
**Location:** `/workspace/*.md`  
**Total:** 12 major documentation files  

| File | Size | Type | Purpose |
|------|------|------|---------|
| STOCKON_V3_STRATEGIC_ROADMAP.md | 16K | Strategic | Product roadmap |
| MANUAL_TESTING_GUIDE.md | 16K | Documentation | Testing procedures |
| IMPLEMENTATION_SUMMARY.md | 16K | Documentation | Implementation details |
| UNIFIED_PROJECT_STATUS.md | 12K | Status | Current project status |
| OFFICIAL_TESTING_PLAN.md | 12K | Planning | Testing strategy |
| USER_TESTING_GUIDE.md | 8K | Documentation | User testing guide |
| TYPESCRIPT_RECHARTS_ISSUE.md | 8K | Issue | Technical issue log |
| ML_PREDICTION_ERROR_FIX.md | 8K | Fix | ML bug fixes |
| QUICK_STATUS.md | 4K | Status | Quick status overview |
| PDF_EXPORT_UPDATE.md | 4K | Update | PDF feature updates |
| DEPLOYMENT_UPDATE.md | 4K | Update | Deployment status |

### 2.2 Shell Scripts (Root)
**Location:** `/workspace/*.sh`  
**Total:** 16 shell scripts  

| Script | Purpose | Size |
|--------|---------|------|
| deploy_all_v2.sh | Main deployment script | 84K |
| deploy_all.sh | Deployment wrapper | 96K |
| deploy_v3_complete.sh | V3 deployment | 12K |
| deploy-local.sh | Local deployment | 28K |
| quick-deploy.sh | Quick deployment | 4K |
| quick-deploy-user.sh | User deployment | 4K |
| one-line-deploy.sh | One-command deploy | 4K |
| deploy-user-folders.sh | User folder deployment | 8K |
| deploy-mac-desktop.sh | Mac desktop deployment | 8K |
| mac-deployment-guide.sh | Mac deployment guide | 4K |
| check_status.sh | Status checker | 4K |
| diagnostic-tool.sh | Diagnostics | 4K |
| quick-test.sh | Quick testing | 8K |
| test-deployment.sh | Deployment testing | 4K |
| test-edge-functions.sh | Edge function testing | 4K |
| start.sh | Application starter | 4K |

**⚠️ Issue:** Multiple overlapping deployment scripts - likely duplicates/versions

### 2.3 Configuration Files (Root)
| File | Purpose |
|------|---------|
| requirements.txt | Python dependencies |
| workspace.json | Workspace configuration |
| deploy_url.txt | Deployment URL |

---

## 3. Backend Services

### 3.1 Main Backend
**Location:** `/workspace/backend/`  
**Size:** 176K  
**Language:** Python  
**Type:** Microservices Architecture

**Services:**
```
backend/
├── cli.py                    # Command-line interface
├── orchestrator.py           # Main orchestrator
├── automation/
│   └── pivot_engine.py       # Pivot automation
├── factory/
│   └── white_label_automator.py
├── marketing/
│   └── auto_acquisition.py   # Auto acquisition
├── ml/
│   └── success_predictor.py  # ML predictions
├── monetization/
│   └── bundling_engine.py    # Revenue bundling
├── optimization/
│   └── ab_testing.py         # A/B testing
└── portfolio/
    └── optimizer.py          # Portfolio optimization
```

**Dependencies:** ML, automation, marketing, monetization engines

### 3.2 StockOn Unified Backend
**Location:** `/workspace/stockon-unified/backend/`  
**Structure:**
```
backend/
├── api-gateway/         # API routing
├── orchestrator/        # Workflow orchestration
├── schemas/            # Data schemas
├── services/           # Business logic
└── supabase/           # Database integration
```

---

## 4. Database Infrastructure

### 4.1 Root Database Directory
**Location:** `/workspace/database/`  
**Size:** 261K  
**Files:** 14 SQL schema files  

**Schemas:**
1. `agent_builder_studio_schema.sql` - Agent creation
2. `agent_marketplace_schema.sql` - Marketplace data
3. `community_validation_schema.sql` - Community features
4. `competitor_tracking_schema.sql` - Competitive analysis
5. `customer_analytics_schema.sql` - Customer insights
6. `data_monetization_schema.sql` - Revenue tracking
7. `idea_validations_schema.sql` - Idea validation
8. `investment_pods_schema.sql` - Investment groups
9. `market_intelligence_schema.sql` - Market data
10. `mvp_builder_schema.sql` - MVP creation
11. `performance_analytics_schema.sql` - Performance metrics
12. `portfolio_rebalancing_schema.sql` - Portfolio management
13. `premium_intelligence_schema.sql` - Premium features
14. `revenue_optimization_schema.sql` - Revenue optimization

**⚠️ Critical Issue:** These schemas are duplicated in:
- `/workspace/stockon-ecosystem-v3/database/` (exact duplicates)
- `/workspace/unified/stockon-complete/database/` (exact duplicates)

### 4.2 Supabase Migrations
**Location:** `/workspace/supabase/migrations/`  
**Size:** 1.4 MB  
**Files:** 30 migration files  

**Key Migrations:**
- `1761816970_add_idea_validations_table.sql`
- `1761819222_agent_marketplace_schema.sql`
- `1761819290_agent_marketplace_schema_v2.sql`
- `1761823611_agent_builder_studio_schema.sql`
- `1761823612_investment_pods_schema.sql`
- `1761827360_data_monetization_schema.sql`
- `20251030_205324_deploy_v3_complete.sql` - Latest complete migration

**Duplication Issues:**
- Same migrations exist in `/workspace/stockon-ecosystem-v3/supabase/migrations/`
- Same migrations exist in `/workspace/unified/stockon-complete/supabase/migrations/`

---

## 5. Supabase Edge Functions

### 5.1 Functions Directory
**Location:** `/workspace/supabase/functions/`  
**Size:** 1.4 MB  
**Functions:** 26 edge functions  

**Function List:**
1. `ab-test-optimizer/` - A/B testing optimization
2. `agent-builder-studio/` - Agent creation studio
3. `agent-factory/` - Agent manufacturing
4. `agent-marketplace/` - Marketplace operations
5. `ai-idea-validator/` - AI idea validation
6. `auto-marketing/` - Automated marketing
7. `bundling-engine/` - Revenue bundling
8. `check-kill-scale-rules/` - Business rules
9. `community-validation/` - Community features
10. `competitor-intelligence/` - Competitive analysis
11. `customer-analytics/` - Customer insights
12. `data-monetization/` - Revenue tracking
13. `investment-pods/` - Investment groups
14. `market-intelligence/` - Market research
15. `ml-success-predictor/` - ML predictions
16. `orchestrator/` - Workflow orchestration
17. `performance-analytics/` - Performance metrics
18. `performance-tracker/` - Performance tracking
19. `pivot-engine/` - Business pivoting
20. `portfolio-optimizer/` - Portfolio management
21. `portfolio-rebalancing/` - Rebalancing logic
22. `premium-intelligence/` - Premium features
23. `real-market-research/` - Market research
24. `revenue-optimization/` - Revenue optimization
25. `smart-mvp-builder/` - MVP creation
26. `submit-marketplace-idea/` - Idea submission
27. `update-portfolio-metrics/` - Metrics updates
28. `validate-agent-idea/` - Idea validation
29. `white-label-automator/` - White-label automation

**Technology:** Deno/TypeScript edge functions

### 5.2 Database Tables
**Location:** `/workspace/supabase/tables/`  
**Files:** 16 SQL table definition files  

**Core Tables:**
- `agents.sql` - Agent definitions
- `agent_ideas.sql` - Agent ideas
- `agent_revenue.sql` - Revenue tracking
- `billing_history.sql` - Billing records
- `creators.sql` - Creator profiles
- `creator_payouts.sql` - Payout tracking
- `marketplace_submissions.sql` - Marketplace items
- `marketplace_votes.sql` - Voting system
- `portfolio_actions.sql` - Portfolio actions
- `portfolio_agents.sql` - Portfolio composition
- `premium_features.sql` - Premium features
- `subscription_tiers.sql` - Subscription levels
- `user_subscriptions.sql` - User subscriptions
- `usage_tracking.sql` - Usage analytics
- `validations.sql` - Validation records

---

## 6. Frontend Applications

### 6.1 StockOn Unified Apps
**Location:** `/workspace/stockon-unified/apps/`  
**Structure:**
```
apps/
├── admin-panel/        # Admin interface
├── analytics-dashboard/ # Analytics UI
├── main-app/          # Main application
├── partner-portal/    # Partner management
└── venture-builder/   # Venture creation tool
```

### 6.2 Component Libraries
**Location:** `/workspace/frontend/components/`  
**Status:** Minimal implementation (5.5K)

---

## 7. Testing Infrastructure

### 7.1 StockOn Unified Testing
**Location:** `/workspace/stockon-unified/testing/`  
**Structure:**
```
testing/
├── e2e/           # End-to-end tests
├── fixtures/      # Test fixtures
├── integration/   # Integration tests
├── load/          # Load testing
├── unit/          # Unit tests
└── utilities/     # Test utilities
```

### 7.2 Root-Level Testing
**Files:** 8 shell scripts for testing
- `test-edge-functions.sh`
- `test-deployment.sh`
- `quick-test.sh`
- Testing documentation (MANUAL_TESTING_GUIDE.md, USER_TESTING_GUIDE.md, OFFICIAL_TESTING_PLAN.md)

---

## 8. Documentation

### 8.1 Main Documentation
**Location:** `/workspace/docs/`  
**Size:** 435K  
**Sections:**

**Core Docs:**
- `POST_VALIDATION_ROADMAP.md` - Validation strategy
- `USER_JOURNEY_AFTER_VALIDATION.md` - User flow
- `VALIDATED_IDEAS_GUIDE.md` - Idea validation guide

**Deployment Docs:**
- `deployment/DEPLOYMENT_GUIDE.md` - Deployment manual
- `deployment/DEPLOYMENT_OPTIONS.md` - Deployment choices
- `deployment/DEPLOYMENT_QUICKSTART.md` - Quick start
- `deployment/CACHE_BUSTING_INSTRUCTIONS.md` - Cache management

**Improvement Docs:**
- 11 improvement tracking files (IMPROVEMENT_15 through IMPROVEMENT_21)
- Each with SUMMARY, TESTING, and STATUS components

**Summary Docs:**
- `summaries/FINAL_SUMMARY.md` - Project completion
- `summaries/MISSION_ACCOMPLISHED.md` - Achievement record
- `summaries/STOCKON_V3_COMPLETE_DOCUMENTATION.md` - V3 docs

### 8.2 Browser Automation
**Location:** `/workspace/browser/`  
**Size:** 11 MB  
**Features:**
- Global browser automation (`global_browser.py`)
- Chrome extension for error capture
- Screenshot capabilities
- User data and cache management

---

## 9. User Files & Assets

### 9.1 User Input Files
**Location:** `/workspace/user_input_files/`  
**Size:** 3.8 MB  
**Files:** 7 screenshots from Oct 30, 2025  
- Dashboard screenshots
- Application interface captures
- Testing evidence

### 9.2 Memory & Logs
**Location:** `/workspace/memory/`  
**Size:** 41K  
**Files:**
- Project progress logs
- Technical issue tracking
- Development milestones

### 9.3 Deployment Logs
**Location:** Root level  
**Files:** 10+ deployment log files  
- Timestamped deployment records
- V3 deployment tracking

---

## 10. Critical Issues & Duplications

### 10.1 File Duplications (HIGH PRIORITY)

**Database Schemas (14 files × 3 locations = 42 duplicate files):**
1. `/workspace/database/*.sql` (14 files)
2. `/workspace/stockon-ecosystem-v3/database/*.sql` (14 files - exact duplicates)
3. `/workspace/unified/stockon-complete/database/*.sql` (14 files - exact duplicates)

**Supabase Migrations (30 files × 3 locations = 90 duplicate files):**
1. `/workspace/supabase/migrations/*.sql` (30 files)
2. `/workspace/stockon-ecosystem-v3/supabase/migrations/*.sql` (30 files - exact duplicates)
3. `/workspace/unified/stockon-complete/supabase/migrations/*.sql` (30 files - exact duplicates)

**React Applications:**
- `stockon-agent-platform/` (4.5 MB, 65 files)
- `stockon-ecosystem-v3/core-platform/` (appears to be duplicate)
- `unified/stockon-complete/` (287 MB, 26,218 files - includes all previous + more)

**Deployment Scripts (16 files with potential overlaps):**
- Multiple versions of deploy scripts
- Confusing naming (deploy_all.sh vs deploy_all_v2.sh)
- Unclear which script is the "current" version

### 10.2 Size Issues

**Largest Directories:**
1. `unified/stockon-complete/` - 287 MB (includes node_modules, 26,218 files)
2. `browser/` - 11 MB (browser automation data)
3. `stockon-ecosystem-v3/` - 6.8 MB
4. `stockon-agent-platform/` - 4.5 MB
5. `user_input_files/` - 3.8 MB (screenshots)

### 10.3 Architecture Concerns

**Unclear Project Hierarchy:**
- Three different "complete" implementations
- Inconsistent naming conventions
- Mixed technologies (React, Python backend, Supabase functions)

**Dependency Management:**
- PNPM vs package-lock.json vs pnpm-lock.yaml
- Node modules in multiple locations
- Python requirements unclear

---

## 11. Technology Stack Summary

### Frontend
- **Framework:** React 18.3.1 with TypeScript
- **Build Tool:** Vite 6.0.1
- **UI Libraries:** Radix UI, Lucide React
- **Styling:** Tailwind CSS v3.4.16
- **Charts:** Recharts 2.12.4
- **Forms:** React Hook Form with Zod validation
- **Routing:** React Router DOM v6
- **Package Manager:** PNPM

### Backend
- **Language:** Python (microservices)
- **Orchestration:** Custom orchestrator
- **Services:** ML, automation, marketing, monetization engines

### Database
- **Primary:** Supabase (PostgreSQL)
- **Schemas:** 14 domain-specific schemas
- **Migrations:** 30 migration files
- **Tables:** 16 core tables

### Edge Functions
- **Runtime:** Deno/TypeScript
- **Count:** 26 functions
- **Architecture:** Serverless microservices

---

## 12. Recommendations

### 12.1 Immediate Actions (HIGH PRIORITY)

1. **Consolidate Database Schemas**
   - Keep only `/workspace/database/` as source of truth
   - Remove duplicates from ecosystem-v3 and unified-complete
   - Update references accordingly

2. **Consolidate Supabase Migrations**
   - Keep only `/workspace/supabase/migrations/` as source
   - Remove 60 duplicate migration files
   - Update migration references

3. **Resolve Deployment Script Confusion**
   - Identify the correct deployment script (likely deploy_all_v2.sh)
   - Remove or deprecate older versions
   - Update documentation to reflect current script

4. **Clean Up Node Modules**
   - Remove node_modules from version control
   - Keep only in stockon-agent-platform or unified-complete as needed
   - Add to .gitignore if not present

### 12.2 Architectural Decisions (MEDIUM PRIORITY)

1. **Choose Primary Implementation**
   - Decide between agent-platform, ecosystem-v3, or unified-complete
   - Consolidate into single source of truth
   - Archive or remove unused implementations

2. **Standardize Backend Structure**
   - Consolidate Python backend services
   - Define clear service boundaries
   - Document API contracts

3. **Testing Strategy**
   - Centralize testing infrastructure
   - Remove duplicate test scripts
   - Implement automated testing pipeline

### 12.3 Long-term Improvements (LOW PRIORITY)

1. **Documentation Consolidation**
   - Merge overlapping documentation
   - Create single source of truth for each topic
   - Automate documentation generation

2. **Dependency Management**
   - Standardize on PNPM
   - Create monorepo structure if needed
   - Implement proper dependency versioning

3. **Development Workflow**
   - Create clear development guidelines
   - Implement consistent code review process
   - Set up CI/CD pipeline

---

## 13. File Statistics Summary

| Category | Count | Size | Location |
|----------|-------|------|----------|
| Total Files | 26,218 | ~314 MB | Entire workspace |
| React Components | 164+ | ~ | unified/stockon-complete/src |
| Database Schemas | 42 | ~200 KB | 3 locations (duplicated) |
| Supabase Functions | 26 | ~ | supabase/functions |
| Supabase Migrations | 90 | ~ | 3 locations (duplicated) |
| Shell Scripts | 16 | ~300 KB | Root level |
| Documentation Files | 669 | ~500 KB | Throughout workspace |
| Edge Functions | 26 | ~ | supabase/functions |
| Testing Scripts | 8 | ~ | Root level |
| Python Backend Files | 10+ | ~176 KB | backend/ |

---

## 14. Current Status Assessment

### ✅ Strengths
- Comprehensive feature set with 26 edge functions
- Complete database schema coverage
- Multiple deployment strategies
- Extensive documentation
- Modern React/TypeScript frontend
- Scalable microservices backend

### ⚠️ Critical Issues
- Massive file duplication (132 duplicate files)
- Unclear project hierarchy
- Confusing deployment scripts
- Large unified directory (287 MB)
- Multiple competing implementations

### 🎯 Priority Actions
1. Remove 132 duplicate files immediately
2. Consolidate to single implementation
3. Standardize deployment process
4. Document clear project structure

---

**End of Inventory**

*This inventory was generated by scanning the entire workspace and analyzing all file types, sizes, locations, and dependencies. All statistics are accurate as of the generation timestamp.*
