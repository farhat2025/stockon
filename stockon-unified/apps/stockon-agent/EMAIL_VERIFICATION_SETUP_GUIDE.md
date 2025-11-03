# Email Verification Configuration Guide

## Overview

The authentication system includes complete email verification functionality, but it requires SMTP configuration in your Supabase project to send emails in production.

---

## Current Status

### ✅ Code Implementation (Complete)
- Email verification flow fully implemented in SignupForm
- Callback handling configured in AuthCallback page
- emailRedirectTo URLs properly set
- Email confirmation logic ready

### ⏳ Backend Configuration (Required)
- SMTP provider needs to be configured in Supabase Dashboard
- Without this, signup emails won't be sent

---

## How Email Verification Works

### User Signup Flow
1. User fills out signup form with email/password
2. System creates account in Supabase Auth
3. **Supabase sends verification email** (requires SMTP config)
4. User clicks link in email
5. Browser opens callback URL with confirmation code
6. System confirms email and logs user in automatically

### What's Already Implemented
```typescript
// In SignupForm.tsx
const { error } = await signUp(email, password, fullName);
if (!error) {
  setSuccess(true);
  setMessage('Please check your email to verify your account.');
}

// In AuthContext.tsx
async function signUp(email: string, password: string, fullName?: string) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.protocol}//${window.location.host}/auth/callback`,
      data: { full_name: fullName || '' }
    }
  });
  return { error };
}

// In AuthCallback.tsx
// Automatically exchanges confirmation code for session
```

---

## Configuration Options

### Option 1: Supabase Default Email Provider (Quick Start)

**Best for**: Testing, development, small projects

**Limitations**:
- Limited to 3-4 emails per hour on free tier
- Emails sent from Supabase's domain
- May land in spam folders

**Setup Steps**:
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: `uarsjurrcchaxxrvqgcm`
3. Navigate to: **Authentication → Email Templates**
4. Enable "Confirm signup" template
5. Customize email template if needed
6. Save

**That's it!** Emails will be sent automatically.

---

### Option 2: Custom SMTP Provider (Recommended for Production)

**Best for**: Production applications, higher volume, custom branding

**Benefits**:
- Higher sending limits
- Better deliverability
- Custom "from" email address
- Your own domain
- Detailed analytics

#### Recommended Providers

| Provider | Free Tier | Best For | Setup Difficulty |
|----------|-----------|----------|------------------|
| **SendGrid** | 100 emails/day | Getting started | Easy |
| **Amazon SES** | 62,000 emails/month | High volume | Medium |
| **Mailgun** | 5,000 emails/month | Developers | Easy |
| **Postmark** | 100 emails/month | Transactional emails | Easy |
| **Brevo (Sendinblue)** | 300 emails/day | Small business | Easy |

#### Setup with SendGrid (Recommended)

**Step 1: Get SendGrid Credentials**

1. Sign up at [SendGrid.com](https://sendgrid.com)
2. Verify your email address
3. Create an API key:
   - Go to Settings → API Keys
   - Click "Create API Key"
   - Name: "STOCKON Email Verification"
   - Permissions: "Full Access"
   - Copy the API key (you won't see it again!)

**Step 2: Configure in Supabase**

1. Go to Supabase Dashboard → Your Project
2. Navigate to: **Project Settings → Authentication**
3. Scroll to **SMTP Settings**
4. Enable "Enable Custom SMTP"
5. Enter SendGrid settings:

```
SMTP Host: smtp.sendgrid.net
SMTP Port: 587
SMTP User: apikey
SMTP Password: [Your SendGrid API Key]
Sender email: noreply@yourdomain.com
Sender name: STOCKON Platform
```

**Step 3: Verify Domain (Optional but Recommended)**

1. In SendGrid: Settings → Sender Authentication
2. Authenticate your domain
3. Add DNS records to your domain provider
4. This improves deliverability significantly

**Step 4: Customize Email Templates**

1. In Supabase: Authentication → Email Templates
2. Select "Confirm signup"
3. Customize the email content:

```html
<h2>Welcome to STOCKON!</h2>
<p>Thanks for signing up. Please confirm your email address by clicking the link below:</p>
<p><a href="{{ .ConfirmationURL }}">Confirm Email Address</a></p>
<p>If you didn't create an account, you can safely ignore this email.</p>
```

4. Use variables:
   - `{{ .ConfirmationURL }}` - Verification link
   - `{{ .Email }}` - User's email
   - `{{ .Token }}` - Confirmation token

**Step 5: Test**

1. Go to your signup page: https://4jvw0skssoyt.space.minimax.io/auth
2. Click "Sign up"
3. Enter a real email address you can access
4. Submit the form
5. Check your inbox for verification email
6. Click the confirmation link
7. Should redirect to dashboard and be logged in

---

## Alternative: Manual Email Confirmation (Development Only)

For testing purposes, you can manually confirm emails in the database:

```sql
-- Manually confirm an email
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'user@example.com';
```

**Warning**: Only use this for testing! Production should use real email verification.

---

## Troubleshooting

### Emails Not Sending

**Check**:
1. SMTP credentials are correct
2. SendGrid API key has "Full Access" permissions
3. Sender email is verified in SendGrid
4. Check Supabase logs: Dashboard → Logs → Auth

**Common Issues**:
- Wrong SMTP port (use 587, not 465 or 25)
- API key copied incorrectly (no extra spaces)
- Sender email not verified in provider
- Free tier limit reached

### Emails Going to Spam

**Solutions**:
1. Verify your sending domain in SendGrid
2. Add SPF and DKIM DNS records
3. Use a real domain (not @gmail.com)
4. Avoid spammy content in email templates

### Verification Link Not Working

**Check**:
1. emailRedirectTo URL is correct (matches your deployed URL)
2. URL is added to Supabase allowed redirect URLs:
   - Dashboard → Authentication → URL Configuration
   - Add your callback URL: `https://4jvw0skssoyt.space.minimax.io/auth/callback`

### User Clicks Link But Not Logged In

**Check**:
1. AuthCallback.tsx is properly implemented (already done)
2. Browser isn't blocking cookies
3. Check console for errors

---

## Quick Setup Checklist

- [ ] Choose SMTP provider (SendGrid recommended)
- [ ] Sign up and get API credentials
- [ ] Configure SMTP in Supabase Dashboard
- [ ] Add callback URL to allowed redirects
- [ ] Customize email template
- [ ] Test with real email address
- [ ] Verify email arrives and link works
- [ ] Confirm user is logged in after verification

---

## Cost Estimates

### Free Tier Limits

| Provider | Free Emails/Month | Cost Beyond Free |
|----------|-------------------|------------------|
| SendGrid | 3,000/month | $19.95/mo (50k emails) |
| Amazon SES | 62,000/month* | $0.10 per 1,000 emails |
| Mailgun | 5,000/month | $15/mo (10k emails) |
| Postmark | 100/month | $15/mo (10k emails) |
| Brevo | 9,000/month | $9/mo (20k emails) |

*Amazon SES free tier for 12 months on new AWS accounts

**Recommendation**: Start with SendGrid's free tier (3,000 emails/month) - more than enough for most applications.

---

## Security Best Practices

1. **Never commit SMTP credentials to git**
   - Keep them in Supabase dashboard only

2. **Use environment-specific settings**
   - Different SMTP keys for dev/staging/production

3. **Enable rate limiting**
   - Supabase has built-in rate limiting
   - Configure in: Authentication → Rate Limits

4. **Monitor email sending**
   - Check SendGrid dashboard for bounces
   - Remove invalid email addresses

5. **Verify domain ownership**
   - Prevents email spoofing
   - Improves deliverability

---

## Production Readiness Checklist

Before going live, ensure:

- [ ] SMTP provider configured and tested
- [ ] Email templates customized with branding
- [ ] Domain verified (if using custom domain)
- [ ] Test emails sent and received successfully
- [ ] Verification links working correctly
- [ ] Users can complete full signup flow
- [ ] Monitoring set up for email delivery
- [ ] Rate limits configured appropriately

---

## Support Resources

### SendGrid
- Docs: https://docs.sendgrid.com
- Support: support@sendgrid.com

### Supabase Auth
- Docs: https://supabase.com/docs/guides/auth
- Discord: https://discord.supabase.com

### Need Help?
If you encounter issues during setup, share:
1. Which SMTP provider you're using
2. Error messages from Supabase logs
3. Email template configuration
4. Whether emails are being sent (check provider dashboard)

---

## Summary

**Current State**: Email verification code is fully implemented in the application.

**Action Required**: Configure SMTP provider in Supabase Dashboard to enable email sending.

**Recommended Path**: 
1. Sign up for SendGrid (5 minutes)
2. Get API key (2 minutes)
3. Configure in Supabase (5 minutes)
4. Test signup flow (3 minutes)
5. **Total time: ~15 minutes**

After this configuration, your signup flow will be production-ready with email verification! 📧✅
