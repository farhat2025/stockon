# STOCKON Authentication - Quick Configuration Guide

## Backend Configuration (Required for Production)

### Part 1: Enable Email Verification (5 minutes)

1. **Access Supabase Dashboard**:
   ```
   URL: https://supabase.com/dashboard/project/uarsjurrcchaxxrvqgcm
   ```

2. **Configure Email Settings**:
   - Click "Authentication" in left sidebar
   - Click "Email Templates"
   - Find "Confirm signup" template
   - Click "Edit"
   - Set redirect URL: `https://2je0rnim1wrq.space.minimax.io/auth/callback`
   - Save changes

3. **Enable Email Confirmation**:
   - Go to "Authentication" > "Settings"
   - Scroll to "User Signups"
   - Check "Enable email confirmations"
   - Set Site URL: `https://2je0rnim1wrq.space.minimax.io`
   - Save

**Result**: Users will receive verification emails after signup

---

### Part 2: Enable Google OAuth (15 minutes)

#### Step A: Get Google Credentials

1. **Google Cloud Console**:
   ```
   URL: https://console.cloud.google.com/
   ```

2. **Create OAuth Credentials**:
   - Select or create a project
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Application type: "Web application"
   - Name: "STOCKON"

3. **Configure Redirect URIs**:
   Add these two URLs:
   ```
   https://uarsjurrcchaxxrvqgcm.supabase.co/auth/v1/callback
   https://2je0rnim1wrq.space.minimax.io/auth/callback
   ```

4. **Copy Credentials**:
   - Client ID (format: xxxxx.apps.googleusercontent.com)
   - Client Secret (format: GOCSPX-xxxxx)

#### Step B: Configure in Supabase

1. **Enable Google Provider**:
   - Supabase Dashboard > "Authentication" > "Providers"
   - Find "Google" and toggle ON
   - Paste Client ID
   - Paste Client Secret
   - Save

**Result**: "Sign in with Google" buttons will work

---

## Testing Your Configuration

### Test Email Authentication
1. Visit: https://2je0rnim1wrq.space.minimax.io/landing
2. Click "Start Free Trial"
3. Fill signup form
4. Check email for verification link
5. Click link → Should land on dashboard

### Test Google OAuth
1. Visit: https://2je0rnim1wrq.space.minimax.io/landing
2. Click "Start Free Trial"
3. Click "Sign up with Google"
4. Select Google account
5. Should redirect to dashboard

---

## Troubleshooting

### Email Not Received
- Check spam folder
- Verify email settings are saved in Supabase
- Check Supabase logs: Authentication > Logs

### Google OAuth Error
- Verify redirect URIs are correct
- Check Client ID and Secret are pasted correctly
- Ensure Google+ API is enabled in Google Cloud Console

### Users Can't Access Dashboard
- Check if email verification is required
- Verify user exists in Supabase: Authentication > Users
- Check browser console for errors

---

## Production SMTP (Optional - Recommended)

For high-volume email sending, configure custom SMTP:

1. **Get SMTP Credentials**:
   - Recommended: SendGrid, Amazon SES, or Mailgun
   - Sign up and get SMTP credentials

2. **Configure in Supabase**:
   - Authentication > Settings > SMTP Settings
   - Enter SMTP host, port, username, password
   - Test connection
   - Save

**Benefit**: Higher email limits, better deliverability, custom sender address

---

## Quick Reference

**Live URL**: https://2je0rnim1wrq.space.minimax.io
**Supabase Project**: uarsjurrcchaxxrvqgcm
**Redirect URL**: https://2je0rnim1wrq.space.minimax.io/auth/callback

**Google OAuth Callback**:
```
https://uarsjurrcchaxxrvqgcm.supabase.co/auth/v1/callback
```

**Key Routes**:
- `/landing` - Landing page (public)
- `/auth` - Login/signup (public)
- `/` - Dashboard (protected)
- `/auth/callback` - OAuth callback handler

---

## Need Help?

Common issues and solutions:

1. **"Invalid login credentials"**: User needs to verify email first
2. **"Email not confirmed"**: Check verification email was sent and clicked
3. **Google OAuth redirect error**: Check redirect URIs match exactly
4. **Can't access dashboard**: Verify authentication is working in browser dev tools

Check Supabase logs for detailed error messages.
