# STOCKON Authentication - Comprehensive Testing Checklist

## CRITICAL: Complete This Testing Before Production Launch

**Test URL**: https://2je0rnim1wrq.space.minimax.io
**Test Accounts Available**:
- admin@stockon.com / stockon2024
- grjkqmtk@minimax.com / 68ROKk18DL

---

## PHASE 1: Email Authentication Flow (CRITICAL)

### Test 1.1: New User Signup
**URL**: https://2je0rnim1wrq.space.minimax.io/auth

1. Click "Sign up" tab
2. Enter:
   - Full name: "Test User"
   - Email: Use a real email you have access to
   - Password: TestPass123!
   - Confirm password: TestPass123!
3. Click "Create Account"

**Expected Result**:
- [ ] Form shows loading state
- [ ] Success message: "Check Your Email"
- [ ] Email address displayed in confirmation
- [ ] No errors shown

**If Error**: Note the exact error message

---

### Test 1.2: Email Verification (If Configured)
**Check your email inbox**

**Expected Result**:
- [ ] Email received from Supabase
- [ ] Email contains verification link
- [ ] Clicking link redirects to dashboard
- [ ] User can access all features

**Current Status**: Email sending may not work yet if SMTP not configured. This is acceptable for testing - accounts are auto-confirmed.

---

### Test 1.3: Login with Email/Password
**URL**: https://2je0rnim1wrq.space.minimax.io/auth

1. Enter email: admin@stockon.com
2. Enter password: stockon2024
3. Check "Remember me" (optional)
4. Click "Sign In"

**Expected Result**:
- [ ] Form shows loading state
- [ ] Redirect to dashboard (/)
- [ ] User menu shows email in top right
- [ ] Dashboard displays correctly
- [ ] All 23 AI tools accessible

**If Login Fails**:
- [ ] Error message is clear and helpful
- [ ] Form remains usable
- [ ] Can try again

---

### Test 1.4: Invalid Credentials
**URL**: https://2je0rnim1wrq.space.minimax.io/auth

1. Enter email: admin@stockon.com
2. Enter password: wrongpassword
3. Click "Sign In"

**Expected Result**:
- [ ] Error message displayed
- [ ] Message says "Invalid login credentials" or similar
- [ ] Form remains functional
- [ ] No crash or blank screen

---

### Test 1.5: Password Reset Flow
**URL**: https://2je0rnim1wrq.space.minimax.io/auth

1. Click "Forgot password?"
2. Enter email: admin@stockon.com
3. Click "Send Reset Instructions"

**Expected Result**:
- [ ] Success message: "Check Your Email"
- [ ] Can click "Back to Sign In"
- [ ] Returns to login form

**Email Check** (if SMTP configured):
- [ ] Reset email received
- [ ] Contains secure reset link
- [ ] Link leads to password reset page
- [ ] Can set new password
- [ ] New password works for login

---

### Test 1.6: Protected Routes
**Test authentication protection**

1. **While logged OUT**:
   - Visit: https://2je0rnim1wrq.space.minimax.io/
   - **Expected**: Redirect to /landing or /auth
   - [ ] Verified

2. **While logged IN**:
   - Visit: https://2je0rnim1wrq.space.minimax.io/
   - **Expected**: See dashboard
   - [ ] Verified

---

## PHASE 2: User Profile Management

### Test 2.1: View Profile
**After logging in**

1. Click user menu (top right corner)
2. Click "Profile Settings"

**Expected Result**:
- [ ] Profile page loads
- [ ] Shows current email
- [ ] Shows account creation date
- [ ] Shows email verification status
- [ ] Shows authentication provider

---

### Test 2.2: Update Profile
**On profile page**

1. Change "Full Name" to something new
2. Click "Update Profile"

**Expected Result**:
- [ ] Success message displayed
- [ ] Name updates in user menu
- [ ] Change persists after refresh
- [ ] No errors

---

### Test 2.3: Sign Out
**From any page while logged in**

1. Click user menu (top right)
2. Click "Sign Out"

**Expected Result**:
- [ ] Redirect to /landing
- [ ] User menu disappears
- [ ] Cannot access protected routes
- [ ] Visiting / redirects to /landing

---

## PHASE 3: Navigation & UX

### Test 3.1: Landing Page
**URL**: https://2je0rnim1wrq.space.minimax.io/landing

**Check all sections**:
- [ ] Hero section loads with gradient background
- [ ] "Start Free Trial" buttons visible
- [ ] Problem/Solution section displays metrics correctly
- [ ] Pricing tiers show: $97, $197 (Most Popular), $997
- [ ] Money-back guarantee section present
- [ ] All CTAs link to /auth

---

### Test 3.2: Responsive Design
**Test on different screen sizes**

1. Desktop (1920px+):
   - [ ] Layout looks professional
   - [ ] No horizontal scrolling
   - [ ] All elements properly spaced

2. Tablet (768px):
   - [ ] Navigation works
   - [ ] Forms are usable
   - [ ] Content readable

3. Mobile (375px):
   - [ ] All features accessible
   - [ ] Forms functional
   - [ ] Text readable without zooming

---

### Test 3.3: Form Validation
**On signup/login forms**

1. **Empty fields**:
   - Try submitting without filling fields
   - [ ] Shows validation errors
   - [ ] Indicates required fields

2. **Invalid email**:
   - Enter "notanemail"
   - [ ] Shows email format error

3. **Password mismatch** (signup):
   - Enter different passwords
   - [ ] Shows mismatch error

4. **Short password**:
   - Enter "123"
   - [ ] Shows "minimum 6 characters" error

---

## PHASE 4: Integration Testing

### Test 4.1: Access to AI Tools
**After logging in**

1. Navigate to dashboard sections
2. Check access to:
   - [ ] AI Idea Validator
   - [ ] Market Intelligence Scanner
   - [ ] Portfolio Rebalancer
   - [ ] Agent Marketplace
   - [ ] Community Validation
   - [ ] All other 18+ tools

**Expected**: All tools load without authentication errors

---

### Test 4.2: Advanced Dashboard
**Click "Advanced" in navigation**

**Expected Result**:
- [ ] Advanced features page loads
- [ ] All components render
- [ ] Data displays correctly
- [ ] No authentication errors

---

### Test 4.3: Session Persistence
**Test session management**

1. Log in
2. Close browser tab
3. Reopen: https://2je0rnim1wrq.space.minimax.io/
4. **Expected**: Still logged in
   - [ ] Verified

5. Wait 1 hour, then refresh
6. **Expected**: Still logged in (or graceful re-auth)
   - [ ] Verified

---

## PHASE 5: Error Handling

### Test 5.1: Network Errors
**Simulate poor connection**

1. Enable browser dev tools network throttling
2. Try logging in

**Expected Result**:
- [ ] Shows loading state
- [ ] Eventually shows error or timeout message
- [ ] Can retry
- [ ] No crash

---

### Test 5.2: Invalid Routes
**Test error pages**

1. Visit: https://2je0rnim1wrq.space.minimax.io/invalid-page
2. **Expected**: Redirect to /landing or show 404
   - [ ] Verified

---

## PHASE 6: Google OAuth (PENDING CONFIGURATION)

### Test 6.1: Google Signup Button
**URL**: https://2je0rnim1wrq.space.minimax.io/auth

1. Click "Sign up with Google"

**Current Status**: 
- [ ] Button visible on page
- [ ] Button is clickable
- **Expected behavior**: Will not work until OAuth configured
- **After configuration**: Should redirect to Google login

---

### Test 6.2: Google Login Flow (After OAuth Setup)
**Once Google OAuth is configured**

1. Click "Sign in with Google"
2. Select Google account
3. Grant permissions

**Expected Result**:
- [ ] Redirect to dashboard
- [ ] Profile populated with Google info
- [ ] Can access all features
- [ ] Sign out works
- [ ] Can sign in again with Google

---

## TESTING RESULTS SUMMARY

### Critical Issues Found
**List any blocking issues**:

1. 
2. 
3. 

### Minor Issues Found
**List non-blocking issues**:

1. 
2. 
3. 

### Working Features Confirmed
**Check all that work**:

- [ ] Email signup
- [ ] Email login
- [ ] Password reset request
- [ ] Protected routes
- [ ] User profile management
- [ ] Sign out
- [ ] Landing page
- [ ] Responsive design
- [ ] Form validation
- [ ] Access to 23 AI tools
- [ ] Session persistence
- [ ] Error handling

---

## PRODUCTION READINESS CHECKLIST

### Before deploying to main production URL:

- [ ] All critical tests passed
- [ ] No blocking issues found
- [ ] Google OAuth configured and tested
- [ ] Email sending tested (or SMTP configured)
- [ ] Performance is acceptable
- [ ] Mobile experience verified
- [ ] All 23 AI tools accessible
- [ ] User management working
- [ ] Error handling graceful

---

## NEXT STEPS AFTER TESTING

**If all tests pass**:
1. ✓ System is production-ready
2. Deploy to main URL: https://x8b7jjzn8ogq.space.minimax.io
3. Update Supabase redirect URLs for production
4. Announce launch

**If issues found**:
1. Document all issues in detail
2. Prioritize: Critical → High → Medium → Low
3. Fix critical issues first
4. Re-test after fixes
5. Repeat until production-ready

---

## TESTING NOTES

**Date**: _______________
**Tester**: _______________
**Browser**: _______________
**Device**: _______________

**Additional Comments**:
_____________________________________
_____________________________________
_____________________________________

---

## SUPPORT

If you encounter any issues during testing:
1. Note the exact error message
2. Note what you were trying to do
3. Note browser console errors (F12 → Console tab)
4. Provide feedback for fixes

The authentication system is ready for comprehensive testing with the credentials provided.
