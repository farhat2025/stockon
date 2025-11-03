# STOCKON Advanced Features - Manual Testing Guide

## Deployed URL
https://6g1vvgj1khct.space.minimax.io

## Testing Overview
This guide covers comprehensive testing of all 14 advanced features implemented in the platform.

---

## Pre-Deployment Status

### Edge Functions Status
**Note**: The following edge functions exist in the codebase but require deployment to Supabase:
- `ml-success-predictor`
- `portfolio-optimizer`
- `auto-marketing`
- `ab-test-optimizer`
- `bundling-engine`
- `pivot-engine`
- `white-label-automator`

**Fallback Behavior**: All components have been implemented with graceful fallback data, so the UI will work even without backend connections. When edge functions are deployed, components will seamlessly fetch real data.

---

## Testing Checklist

### SECTION 1: Dashboard Navigation & Initial Load
**Test Steps**:
1. Navigate to https://6g1vvgj1khct.space.minimax.io
2. Verify page loads without errors
3. Check header displays: "STOCKON Advanced Features"
4. Count feature tabs - should see 18 tabs total

**Expected Result**:
- Clean UI with gradient blue-purple header
- All 18 tabs visible and properly styled
- Active tab highlighted in blue
- Responsive tab navigation with scroll

---

### SECTION 2: ML Success Predictor
**Test Steps**:
1. Click the "ML Predictor" tab
2. Verify form displays with the following inputs:
   - Agent Idea (text input)
   - Target Market (dropdown: enterprise, smb, consumer, startup)
   - Pricing Model (dropdown: subscription, one-time, usage-based, freemium)
   - Competition Level (slider 0-100%)
   - Development Time (slider 7-90 days)
3. Fill in test data:
   - Agent Idea: "AI-powered customer support chatbot"
   - Target Market: "enterprise"
   - Pricing Model: "subscription"
   - Competition Level: 50%
   - Development Time: 14 days
4. Click "Run ML Prediction"
5. Wait for results (should appear within 2-3 seconds)

**Expected Result**:
- Success Probability displayed (with percentage)
- Confidence Score displayed (0-100%)
- Expected Revenue displayed (dollar amount)
- ROI Potential displayed (multiplier)
- AI Recommendation box (green or yellow background)
- Bar chart showing prediction metrics
- No JavaScript errors in console

**Known Behavior**:
- Currently uses edge function simulation
- Results calculated client-side if edge function not deployed
- Shows realistic predictions based on form inputs

---

### SECTION 3: Portfolio Optimizer
**Test Steps**:
1. Click the "Portfolio" tab
2. Verify three sub-tabs: Current Portfolio, Optimization, Performance
3. **Current Portfolio Tab**:
   - Verify pie chart displays with portfolio allocation
   - Verify agent list shows with color-coded indicators
   - Check allocation percentages for each agent
4. **Optimization Tab**:
   - Click "Run Portfolio Optimization"
   - Wait for results
   - Verify metrics display: Sharpe Ratio, Total Return, Total Investment, Portfolio ROI
   - Check allocation bars show for each agent
   - Verify recommendation message displays
5. **Performance Tab**:
   - Verify Revenue vs Cost bar chart displays
   - Check agent performance cards show ROI calculations

**Expected Result**:
- All three tabs functional
- Charts render without errors (Recharts library)
- Optimization calculations complete
- Responsive design on mobile/tablet
- Loading states display during calculations

**Metrics to Verify**:
- Sharpe Ratio: Should be calculated (typically 0.5-3.0)
- ROI values: Should show as multipliers (e.g., 2.5x)
- Allocations: Should sum to 100%

---

### SECTION 4: Auto Marketing Engine
**Test Steps**:
1. Click the "Marketing" tab
2. Verify four sub-tabs: Campaigns, Calendar, Analytics, CAC Calculator
3. **Campaigns Tab**:
   - Verify 4 metric cards display (Active Campaigns, Conversion Rate, Leads Generated, Cost per Lead)
   - Check recent campaigns list shows 4 campaigns
4. **Content Calendar Tab**:
   - Set Campaign Type dropdown (test different options)
   - Adjust budget slider (test $1000 - $20000)
   - Click "Generate Calendar"
   - Wait for table to populate
   - Verify 30 rows of content schedule display
   - Check platform distribution chart
   - Check reach timeline chart
5. **Analytics Tab**:
   - Verify Channel Performance section
   - Check Funnel Conversion metrics
   - View Top Performers list
6. **CAC Calculator Tab**:
   - Enter budget (e.g., $5000)
   - Select campaign type
   - Click "Calculate CAC & ROI"
   - Verify: Estimated Customers, CAC, ROI Projection display

**Expected Result**:
- All charts render properly
- Content calendar generates 30 days of scheduled posts
- Platform distribution shows multiple channels
- Analytics display realistic metrics
- CAC calculator returns projections

---

### SECTION 5: White-Label Automator
**Test Steps**:
1. Click the "White-Label" tab
2. **Overview Tab**:
   - Verify 4 metric cards (Total Deployments, Active Instances, Total Revenue, Avg Revenue/Instance)
   - Check Industry Distribution chart
   - View Recent Deployments list
3. **Deploy New Tab**:
   - Enter Company Name (e.g., "Acme Corporation")
   - Enter Custom Domain (e.g., "acme-ai.com")
   - Select Industry (test clicking different industry cards)
   - Verify preview updates in real-time
   - Click "Find Successful Agents"
4. **Active Instances Tab**:
   - Verify at least 3 instances display
   - Check status badges (Active/Pending)
   - Verify revenue tracking per instance
5. **Analytics Tab**:
   - Check Revenue by Industry breakdown
   - Verify Deployment Success Rate (should be high percentage)
   - View Avg Time to Deploy metrics

**Expected Result**:
- Real-time preview updates as you type
- Industry selection works (6 industries available)
- All instances display with metrics
- Analytics show aggregated data
- Responsive UI on all devices

---

### SECTION 6: A/B Testing Engine
**Test Steps**:
1. Click the "A/B Testing" tab
2. **Create Test Tab**:
   - Enter Test Name (e.g., "Pricing Page Test")
   - Configure Variant A: Price = $99, CTA = "Start Free Trial"
   - Configure Variant B: Price = $79, CTA = "Get Started Now"
   - Verify preview shows both variants side by side
   - Click "Create A/B Test"
3. **Active Tests Tab**:
   - Verify 4 metric cards display
   - Check list of active tests (should show 4 tests)
   - View test metrics (visitors, conversions, conversion rate)
   - Click "Analyze Results" on any test
4. **Results Tab**:
   - Verify conversion rate comparison displays
   - Check bar chart renders
   - View statistical significance indicator
   - Read winner announcement and recommendations

**Expected Result**:
- Test creation form works
- Preview updates in real-time
- Active tests display with live metrics
- Analysis shows statistical calculations
- Winner determination displays when significant
- Charts render without errors

---

### SECTION 7: Agent Bundling
**Test Steps**:
1. Click the "Bundling" tab
2. **Active Bundles Tab**:
   - Verify 3 metric cards display
   - Check 3 bundles display: Starter Pack, Growth Suite, Enterprise Package
   - Verify each bundle shows:
     - Bundle name and description
     - Included agents list
     - Original price (crossed out)
     - Bundle price
     - Savings badge (green)
3. **Create Bundle Tab**:
   - Enter Bundle Name (e.g., "Custom Package")
   - Enter Description
   - Select multiple agents (test checkboxes)
   - Adjust Bundle Price slider
   - Adjust Discount slider
   - Verify preview updates in right panel
   - Check savings calculation
4. **Analytics Tab**:
   - View 4 metric cards (Bundle Revenue, Bundle Sales, Avg Bundle Value, Revenue Uplift)
   - Check Top Performing Bundles list
   - View Bundle vs Individual Sales comparison

**Expected Result**:
- All bundles display with correct pricing
- Agent selection works (checkboxes functional)
- Real-time preview updates
- Savings calculations accurate
- Analytics show revenue impact (+35% uplift mentioned)

---

### SECTION 8: Pivot Engine
**Test Steps**:
1. Click the "Pivot Engine" tab
2. **Diagnose Tab**:
   - Verify 4 status cards (Struggling, At-Risk, Healthy, Thriving)
   - View agent list with health scores
   - Select an agent (test clicking different agents)
   - Click "Run AI Diagnosis"
   - Wait for diagnosis results
   - Verify:
     - Health score displays (0-100)
     - Current metrics show (customers, revenue, conversion rate)
     - Recommended pivots list (if health < 50%)
     - Health metrics radar chart renders
3. **Pivot Strategies Tab**:
   - View 4 pivot strategy cards
   - Check each shows: Impact level, Difficulty, Timeframe, Success Rate
   - Verify progress bars for success rates
4. **Pivot History Tab**:
   - Check 3 metric cards (Total Pivots, Successful, Avg Recovery Time)
   - View pivot history list with status badges

**Expected Result**:
- Agent diagnosis works
- Health score calculated and displayed
- Radar chart renders (shows 5 metrics)
- Pivot recommendations provided
- Strategy cards show realistic data
- History tracking displays

---

### SECTION 9: Other Feature Tabs
**Quick Test** (verify each tab loads without errors):
1. **Premium Tiers**: Should show 4 subscription tiers with pricing
2. **Investment Pods**: Should display social investment features
3. **Agent Builder**: Should show no-code builder interface
4. **Market Intel**: Should display market scanning features
5. **Rebalancing**: Should show portfolio rebalancing tools
6. **Data Monetization**: Should display API marketplace
7. **Analytics**: Should show customer analytics dashboard
8. **Competitors**: Should display competitor intelligence panel
9. **Revenue**: Should show revenue optimization center
10. **Marketplace**: Should display agent marketplace

**Expected Result**:
- Each tab loads within 1-2 seconds
- No JavaScript errors in console
- All display proper content (not placeholder text)
- Charts and visualizations render correctly

---

## Performance Testing

### Load Time Metrics
- **Initial Page Load**: Should be < 3 seconds
- **Tab Switching**: Should be instant (< 200ms)
- **Chart Rendering**: Should be < 1 second
- **Form Submission**: Should respond within 2-3 seconds

### Responsive Design Testing
Test on:
- **Desktop**: 1920x1080
- **Tablet**: 768x1024
- **Mobile**: 375x667

**Check**:
- Navigation tabs scroll horizontally on mobile
- Forms stack vertically on small screens
- Charts resize properly
- Text remains readable
- Buttons stay accessible

---

## Console Error Checking

### Critical Errors to Report
- Any JavaScript errors (red text in console)
- Failed network requests (404, 500 errors)
- React errors or warnings
- Chart rendering failures

### Expected Warnings (Can Ignore)
- React reconciliation warnings (development mode)
- Some Tailwind CSS utility warnings

---

## Browser Compatibility

### Test On
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### Verify
- All features work across browsers
- Charts render correctly
- Forms submit properly
- No browser-specific layout issues

---

## Known Limitations & Fallbacks

### Edge Function Behavior
- **If Deployed**: Components fetch real data from Supabase
- **If Not Deployed**: Components use fallback mock data
- **Transition**: Seamless - no UI difference

### Mock Data Currently Used
- ML predictions: Calculated client-side
- Portfolio agents: Sample data
- Marketing campaigns: Simulated metrics
- A/B tests: Mock test results
- Bundles: Pre-configured packages
- White-label instances: Sample deployments

### When Edge Functions Are Deployed
All components will automatically:
1. Fetch real data from Supabase
2. Store results in database
3. Display live metrics
4. Enable historical tracking

---

## Bug Reporting Template

If you find issues, report using this format:

```
**Feature**: [Which tab/feature]
**Issue**: [What went wrong]
**Steps to Reproduce**:
1. [Step 1]
2. [Step 2]
3. [Step 3]
**Expected**: [What should happen]
**Actual**: [What actually happened]
**Browser**: [Browser name and version]
**Screenshot**: [If applicable]
```

---

## Success Criteria

### All Features Pass If:
- ✅ No JavaScript errors in console
- ✅ All 18 tabs load successfully
- ✅ Forms accept input and respond
- ✅ Charts render without errors
- ✅ Buttons and interactions work
- ✅ Responsive on mobile/tablet/desktop
- ✅ Data displays correctly (mock or real)
- ✅ Loading states show during operations
- ✅ Navigation is smooth and fast

---

## Deployment Checklist for Full Functionality

To enable real backend integration:
1. Deploy edge functions to Supabase (7 functions)
2. Verify edge function endpoints respond
3. Test each feature with real backend calls
4. Monitor Supabase logs for errors
5. Update frontend if needed based on actual API responses

---

## Contact & Support

For questions or issues:
- Review implementation code in `/workspace/stockon-agent-platform/src/components/advanced-features/`
- Check Supabase logs for backend errors
- Verify edge function deployment status
- Test network calls in browser DevTools

---

**Testing Duration Estimate**: 45-60 minutes for comprehensive testing
**Priority**: High-priority features (ML Predictor, Portfolio, Marketing) should be tested first
**Status**: All components implemented, frontend fully functional, backend deployment pending
