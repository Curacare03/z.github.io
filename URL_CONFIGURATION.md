# Supabase URL Configuration Guide

## The Problem
When email confirmation links and password reset links show "This site can't be reached", it's because Supabase is using incorrect redirect URLs. The links in emails are pointing to localhost or a wrong domain.

## Solution: Configure Supabase URLs

### 1. Set the Site URL
In your Supabase Dashboard:

1. Go to **Settings** → **Authentication** → **URL Configuration**
2. Set the **Site URL** to your app's actual URL:
   - For development: `http://localhost:3000` (or your dev server port)
   - For production: `https://yourdomain.com`

### 2. Configure Redirect URLs
In the same **URL Configuration** section:

1. Add **Redirect URLs** for all environments:
   ```
   http://localhost:3000/**
   https://yourdomain.com/**
   https://your-app-name.vercel.app/**
   https://your-app-name.netlify.app/**
   ```
   (Add all domains where your app might be hosted)

2. The `/**` wildcard allows any path on that domain

### 3. Update Email Templates (Optional)
In **Authentication** → **Email Templates**:

1. **Confirm signup** template:
   - Make sure it uses `{{ .ConfirmationURL }}` 
   - This will automatically use the correct redirect URL

2. **Reset password** template:
   - Make sure it uses `{{ .ConfirmationURL }}`
   - This will automatically use the correct redirect URL

## Current App URL Detection
Your app is configured to handle these URL parameters:
- `access_token` - The user's access token
- `refresh_token` - The user's refresh token  
- `type` - Either 'signup' or 'recovery'

## Testing the Fix

### For Email Confirmation:
1. Create a new account
2. Check your email for the confirmation link
3. Click the link - it should redirect to your app
4. You should see the "Email Confirmation Success" screen

### For Password Reset:
1. Use "Forgot Password" on the login screen
2. Check your email for the reset link
3. Click the link - it should redirect to your app
4. You should see the "Email Confirmation Success" screen for password reset

## Common Mistakes to Avoid

1. **Don't forget the wildcard `/**`** - Without it, only the exact URL works
2. **Include all domains** - Dev, staging, and production URLs
3. **Use HTTPS in production** - Don't mix HTTP and HTTPS
4. **Check for trailing slashes** - Be consistent

## Development vs Production

### Development:
- Site URL: `http://localhost:3000`
- Redirect URLs: `http://localhost:3000/**`

### Production:
- Site URL: `https://yourdomain.com`
- Redirect URLs: `https://yourdomain.com/**`

## If It Still Doesn't Work

1. **Clear browser cache** and try again
2. **Wait 5-10 minutes** for Supabase configuration to propagate
3. **Check Supabase logs** in Dashboard → Logs for errors
4. **Try incognito/private browsing** to avoid cached states
5. **Verify the email template** includes the correct confirmation URL variable

## Quick Fix for Development

If you need to test immediately without waiting for email:

```sql
-- In Supabase SQL Editor, mark a user as confirmed:
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'your-test-email@example.com';
```

**Warning:** Only use this for development testing!