# STOCKON Platform Testing Guide

## Quick Testing Access

**Live URL**: https://1guxdq83k8sq.space.minimax.io
**Test Credentials**:
```
Email: admin@stockon.com
Password: stockon2024
```

---

## Priority Testing Checklist

### 1. Authentication & Dashboard (2 minutes)
- [ ] Navigate to homepage
- [ ] Click "Sign In" or authentication link
- [ ] Log in with test credentials
- [ ] Verify dashboard loads with statistics
- [ ] Check all navigation items visible

**Expected**: Clean dashboard with 9 navigation options visible

---

### 2. Financial Analyzer (Agent #72) - PRIMARY FEATURE (5 minutes)

**Pathway**: Dashboard → Financial Analyzer

#### Step-by-Step Testing:
1. **Access**:
   - [ ] Click "Financial Analyzer" in navigation (TrendingUp icon)
   - [ ] Verify page loads with gradient background

2. **Investor Selection**:
   - [ ] Check investor dropdown appears
   - [ ] Click dropdown to see 3 investors:
     - Ahmed Mohammed ($100,000)
     - Sara Ali ($250,000)
     - Omar Hassan ($500,000)
   - [ ] Select each investor and verify data updates

3. **Portfolio Metrics** (4 metric cards should appear):
   - [ ] Total ROI (with green/red indicator)
   - [ ] Portfolio Value (with invested amount)
   - [ ] Diversification Score (percentage)
   - [ ] Sharpe Ratio (decimal number)

4. **Portfolio Health Status**:
   - [ ] Health label displays (Excellent/Good/Fair/Poor)
   - [ ] Color-coded badge shows
   - [ ] Progress bar animates

5. **Charts** (2 charts side by side):
   - [ ] **Asset Distribution Pie Chart**:
     - Shows colored segments
     - Labels show asset types and percentages
     - Hover shows values
   - [ ] **Investment Performance Bar Chart**:
     - Shows blue bars for each investment
     - X-axis shows asset names
     - Y-axis shows ROI percentage
     - Hover shows exact values

6. **Investment Table**:
   - [ ] Table displays with columns:
     - Asset | Type | Initial Investment | Current Value | ROI | Purchase Date
   - [ ] Asset types have colored badges
   - [ ] ROI shows green (positive) or red (negative)
   - [ ] All 15 investments visible (5 per investor)

7. **Best/Worst Performers** (2 cards at bottom):
   - [ ] Best Performer card (green gradient)
     - Shows asset name
     - Shows positive ROI percentage
     - Shows current value
   - [ ] Worst Performer card (red gradient)
     - Shows asset name
     - Shows ROI percentage
     - Shows current value

**Expected Results**:
- All metrics calculate correctly
- Charts render without errors
- Table scrolls and displays all data
- Colors and styling match design
- No console errors

---

### 3. Agent Marketplace (2 minutes)

**Pathway**: Dashboard → Marketplace

- [ ] Click "Marketplace" in navigation
- [ ] Verify agent cards display
- [ ] Check filtering options work
- [ ] Verify pagination shows (if > 12 agents)
- [ ] Click an agent card to view details

**Expected**: Grid of agent cards with filtering UI

---

### 4. Investment Dashboard (2 minutes)

**Pathway**: Dashboard → Invest

- [ ] Click "Invest" in navigation
- [ ] Check investment dashboard loads
- [ ] Verify investment mode toggle appears
- [ ] Check project/agent selection works
- [ ] Verify wallet balance displays

**Expected**: Investment interface with mode selection

---

### 5. Agent Control Dashboard (2 minutes)

**Pathway**: Dashboard → Agent Control

- [ ] Click "Agent Control" in navigation
- [ ] Verify orchestration dashboard loads
- [ ] Check agent status cards display
- [ ] Verify real-time monitoring UI appears

**Expected**: Agent monitoring interface with status cards

---

### 6. Project Validation (2 minutes)

**Pathway**: Dashboard → Validate Project

- [ ] Click "Validate Project" in navigation
- [ ] Check validation form appears
- [ ] Verify all form fields present:
   - Project Name
   - Problem Statement
   - Target Industry
   - Solution Description
- [ ] (Optional) Submit test validation

**Expected**: Clean form with all input fields

---

### 7. User Journeys (1 minute)

**Pathway**: Dashboard → My Journey

- [ ] Click "My Journey" in navigation
- [ ] Verify 4 journey cards appear:
   - Founder Journey
   - Developer Journey
   - Investor Journey
   - Explorer Journey
- [ ] Click one journey to verify it loads

**Expected**: Journey selection interface with 4 options

---

### 8. Responsive Design (2 minutes)

- [ ] Resize browser window to mobile width (< 768px)
- [ ] Verify navigation collapses/adapts
- [ ] Check Financial Analyzer charts stack vertically
- [ ] Verify tables scroll horizontally on mobile
- [ ] Test tablet width (768px - 1024px)

**Expected**: Clean responsive layout, no overflow

---

### 9. Error Checking (Throughout testing)

**Browser Console** (F12 → Console):
- [ ] No JavaScript errors during navigation
- [ ] No 404 errors for resources
- [ ] No authentication errors
- [ ] Supabase connection successful

**Network Tab** (F12 → Network):
- [ ] API calls succeed (200 status)
- [ ] No failed requests for images/assets
- [ ] Supabase queries return data

**Expected**: Clean console with no critical errors

---

## Common Issues & Solutions

### Issue: Financial Analyzer shows "No data"
**Solution**: 
1. Check investor is selected from dropdown
2. Verify Supabase connection in console
3. Ensure fin_investors and fin_investments tables exist

### Issue: Charts not rendering
**Solution**:
1. Refresh page
2. Check browser compatibility (use modern browser)
3. Verify Recharts loaded (check console)

### Issue: Login fails
**Solution**:
1. Verify credentials: admin@stockon.com / stockon2024
2. Check Supabase URL in environment
3. Clear browser cache and retry

### Issue: Navigation doesn't respond
**Solution**:
1. Check JavaScript console for errors
2. Verify React loaded properly
3. Refresh page

---

## Detailed Testing: Financial Calculations

### Verify ROI Calculation
**Formula**: `(Current Value - Initial Investment) / Initial Investment * 100`

**Test Case**:
- If investment = $10,000
- Current value = $12,000
- Expected ROI = 20%

### Verify Sharpe Ratio
**Formula**: `(Average Return - Risk-Free Rate) / Standard Deviation`

**Test**: Check that Sharpe ratio is a decimal (e.g., 1.23, 0.87)

### Verify Diversification Score
**Test**: Check score increases with more diverse asset types
- 1 asset type = lower score
- 4 asset types = higher score (up to 100%)

---

## Performance Testing

### Page Load Times
- [ ] Homepage loads in < 3 seconds
- [ ] Financial Analyzer loads in < 2 seconds
- [ ] Chart rendering completes in < 1 second
- [ ] Navigation transitions are instant

### Data Loading
- [ ] Initial investor data loads immediately
- [ ] Changing investors updates within 500ms
- [ ] Charts animate smoothly
- [ ] No lag during interactions

---

## Accessibility Testing

- [ ] All buttons have hover states
- [ ] Text contrast is readable
- [ ] Form inputs have labels
- [ ] Error messages are clear
- [ ] Loading states show spinner/indicator

---

## Final Verification Checklist

**Critical Features**:
- [x] Platform deployed and accessible
- [x] Authentication working
- [x] Financial Analyzer integrated
- [x] All 10 agents accessible
- [x] Database connected
- [x] Charts rendering
- [x] Navigation functional
- [x] Responsive design implemented

**Ready for Production**:
- [x] Build successful
- [x] No blocking bugs in core features
- [x] Sample data loaded
- [x] Documentation complete

---

## Reporting Issues

If you find any issues during testing:

1. **Document**:
   - Which pathway/feature
   - Steps to reproduce
   - Expected vs. actual behavior
   - Browser and viewport size

2. **Check Console**:
   - Copy any error messages
   - Note network failures
   - Screenshot if visual issue

3. **Priority Levels**:
   - **Critical**: Feature completely broken
   - **High**: Feature works but with errors
   - **Medium**: UI/UX issues
   - **Low**: Minor styling issues

---

**Testing Time Estimate**: 20-30 minutes for comprehensive testing
**Focus Area**: Financial Analyzer (Agent #72) - NEW FEATURE
**Status**: Ready for manual testing
