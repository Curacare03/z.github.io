# Email Delivery Troubleshooting Guide

If verification emails are not being delivered, follow these steps to diagnose and fix the issue:

## 1. Check Supabase Email Settings

### In your Supabase Dashboard:
1. Go to **Authentication** → **Settings** → **Email Auth**
2. Ensure **Enable email confirmations** is turned ON
3. Check that **Secure email change** is configured as needed

### Email Templates:
1. Go to **Authentication** → **Email Templates**
2. Verify that the **Confirm signup** template is enabled and configured
3. Check the email template content and make sure it includes the confirmation link

## 2. SMTP Configuration

### Default Supabase SMTP (for development):
- Supabase provides a default SMTP service that may have limitations
- Default service might not work reliably for all email providers
- Consider setting up custom SMTP for production

### Custom SMTP Setup:
1. Go to **Settings** → **Authentication** → **SMTP Settings**
2. Configure your own SMTP provider (Gmail, SendGrid, Mailgun, etc.)
3. Test the SMTP connection

## 3. Common Issues and Solutions

### Emails going to spam:
- Check spam/junk folders
- Add your domain to email provider's whitelist
- Use a custom domain with proper SPF/DKIM records

### Rate limiting:
- Supabase has rate limits on email sending
- Wait a few minutes between resend attempts
- Consider implementing proper rate limiting in your app

### Email provider blocking:
- Some email providers block automated emails
- Try a different email address for testing
- Use a business email instead of free providers

## 4. Development Workarounds

### For testing purposes, you can temporarily disable email confirmation:

```sql
-- Run this in your Supabase SQL editor to disable email confirmation
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'your-test-email@example.com';
```

**Warning:** Only use this for development/testing. Never disable email verification in production.

### Alternative: Use Supabase Auth UI for testing:
The Supabase Auth UI components handle email verification automatically and might work better during development.

## 5. Debugging Steps

### Check Supabase logs:
1. Go to **Logs** in your Supabase dashboard
2. Look for authentication-related errors
3. Check for SMTP delivery failures

### Test with different email providers:
- Try Gmail, Outlook, Yahoo
- Test with both personal and business email addresses

### Verify your domain setup:
If using a custom domain, ensure proper DNS configuration:
- SPF record
- DKIM signature
- Domain verification

## 6. Production Recommendations

### Use a dedicated email service:
- SendGrid
- Mailgun
- Amazon SES
- Postmark

### Implement proper email templates:
- Professional branding
- Clear call-to-action
- Fallback text for email clients

### Monitor email delivery:
- Set up email delivery tracking
- Monitor bounce rates
- Track click-through rates

## 7. Quick Fixes to Try

1. **Wait longer** - Sometimes emails take 5-10 minutes to arrive
2. **Check all folders** - Including promotions, updates, spam
3. **Try a different email** - Use a different email provider
4. **Clear browser cache** - Sometimes helps with auth state
5. **Try incognito mode** - Eliminates browser extension conflicts

## 8. Contact Information

If none of these solutions work:
- Check Supabase Discord/Community
- Review Supabase documentation on email auth
- Contact Supabase support for email delivery issues
- Verify your Supabase project's quota and limits

Remember: Email delivery can be complex and depends on many factors outside of your application's control.