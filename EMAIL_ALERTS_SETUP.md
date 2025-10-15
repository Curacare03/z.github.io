# Email Alerts Setup Guide

This guide explains how to set up email alerts for the Smart PillBox application. When an alert is added to a user's profile, the system will automatically send an email notification.

## Overview

The email alert system works as follows:
1. When text is added to the `alert` column in the `profiles` table
2. A database trigger detects the change
3. An email is sent to the user's registered email address
4. The alert is automatically cleared after sending

## Prerequisites

- Supabase project set up with authentication
- Email service API key (Resend, SendGrid, or similar)
- Database tables created (see `DATABASE_SETUP.md`)

## Setup Options

### Option 1: Supabase Edge Function (Recommended)

This is the most robust solution for production use.

#### Step 1: Install Supabase CLI

```bash
npm install -g supabase
```

#### Step 2: Initialize Supabase locally

```bash
supabase init
```

#### Step 3: Create Edge Function

```bash
supabase functions new send-alert-email
```

#### Step 4: Add Edge Function Code

Edit `supabase/functions/send-alert-email/index.ts`:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

serve(async (req) => {
  try {
    const { record } = await req.json()
    
    if (!record.alert || record.alert.trim() === '') {
      return new Response(JSON.stringify({ message: 'No alert' }), { status: 200 })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user email
    const { data: userData } = await supabase.auth.admin.getUserById(record.user_id)
    
    if (!userData?.user?.email) {
      throw new Error('User email not found')
    }

    // Send email
    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Smart PillBox Alerts <alerts@yourdomain.com>',
        to: [userData.user.email],
        subject: `🔔 Alert: ${record.box_user_name} - Smart PillBox`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #dc2626;">Smart PillBox Alert</h2>
            <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 16px; margin: 16px 0;">
              <p style="margin: 0;"><strong>Patient:</strong> ${record.box_user_name}</p>
              <p style="margin: 8px 0 0 0;"><strong>Managed by:</strong> ${record.app_user_name}</p>
            </div>
            <div style="background: #f9fafb; padding: 16px; margin: 16px 0; border-radius: 8px;">
              <p style="margin: 0;"><strong>Alert Message:</strong></p>
              <p style="margin: 8px 0 0 0; color: #374151;">${record.alert}</p>
            </div>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
            <p style="color: #6b7280; font-size: 12px; margin: 0;">
              This is an automated alert from your Smart PillBox system. 
              Please check on ${record.box_user_name} as soon as possible.
            </p>
          </div>
        `,
      }),
    })

    const emailData = await emailRes.json()
    
    // Clear alert after sending
    await supabase
      .from('profiles')
      .update({ alert: null, updated_at: new Date().toISOString() })
      .eq('user_id', record.user_id)

    return new Response(JSON.stringify({ success: true, emailData }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error('Error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
```

#### Step 5: Deploy Edge Function

```bash
supabase functions deploy send-alert-email --no-verify-jwt
```

#### Step 6: Set Environment Variables

In Supabase Dashboard → Edge Functions → send-alert-email → Settings:

```
RESEND_API_KEY=your_resend_api_key_here
```

#### Step 7: Enable pg_net Extension

In Supabase SQL Editor:

```sql
CREATE EXTENSION IF NOT EXISTS pg_net;
```

#### Step 8: Create Database Trigger

```sql
-- Create trigger function
CREATE OR REPLACE FUNCTION trigger_alert_email()
RETURNS TRIGGER AS $$
DECLARE
  service_role_key text;
  project_url text;
BEGIN
  -- Only trigger if alert column changed and has content
  IF (TG_OP = 'UPDATE' AND NEW.alert IS NOT NULL AND NEW.alert != '' AND 
      (OLD.alert IS NULL OR OLD.alert != NEW.alert)) THEN
    
    -- Get your project URL (replace with your actual project URL)
    project_url := 'https://nthtaweedvheudujxhki.supabase.co';
    service_role_key := current_setting('app.settings.service_role_key', true);
    
    -- Call Edge Function asynchronously
    PERFORM
      net.http_post(
        url := project_url || '/functions/v1/send-alert-email',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || service_role_key
        ),
        body := jsonb_build_object('record', row_to_json(NEW))
      );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger
DROP TRIGGER IF EXISTS alert_email_trigger ON profiles;
CREATE TRIGGER alert_email_trigger
  AFTER INSERT OR UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION trigger_alert_email();
```

### Option 2: Manual Polling (Simple Alternative)

If you prefer not to use Edge Functions, you can implement a polling mechanism in your frontend:

```typescript
// Add to your App.tsx or create a new component
useEffect(() => {
  if (!user) return;
  
  const checkAlerts = async () => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('alert')
      .eq('user_id', user.id)
      .single();
    
    if (profile?.alert) {
      // Show notification to user
      toast.warning(profile.alert);
      
      // Optionally send email via a third-party service
      // or trigger your own backend endpoint
      
      // Clear alert
      await supabase
        .from('profiles')
        .update({ alert: null })
        .eq('user_id', user.id);
    }
  };
  
  // Check every 30 seconds
  const interval = setInterval(checkAlerts, 30000);
  checkAlerts(); // Check immediately
  
  return () => clearInterval(interval);
}, [user]);
```

## Email Service Options

### Resend (Recommended)
- **Pros**: Simple API, generous free tier, great developer experience
- **Pricing**: 3,000 emails/month free
- **Setup**: https://resend.com

### SendGrid
- **Pros**: Reliable, scalable
- **Pricing**: 100 emails/day free
- **Setup**: https://sendgrid.com

### Mailgun
- **Pros**: Good for high volume
- **Pricing**: 5,000 emails/month free for 3 months
- **Setup**: https://mailgun.com

## Testing the Alert System

### Test 1: Direct Database Update

```sql
-- Set an alert directly in the database
UPDATE profiles 
SET alert = 'TEST: Patient missed medication at 8:00 AM'
WHERE user_id = 'your-user-id-here';

-- Check your email inbox - you should receive an alert
-- Check the database - alert should be cleared automatically
SELECT alert FROM profiles WHERE user_id = 'your-user-id-here';
```

### Test 2: Physical Device Trigger

When the physical pill box detects an issue (missed medication, low battery, etc.), it can update the alert column via the API, which will automatically trigger the email.

## How Physical Devices Can Trigger Alerts

Your physical pill box devices can trigger alerts by making an authenticated API call:

```python
# Example Python code for IoT device
import requests

def send_alert(device_id, alert_message):
    url = "https://nthtaweedvheudujxhki.supabase.co/rest/v1/profiles"
    headers = {
        "apikey": "YOUR_SUPABASE_ANON_KEY",
        "Authorization": "Bearer YOUR_DEVICE_SERVICE_TOKEN",
        "Content-Type": "application/json"
    }
    
    # Get user_id from device_id first
    # Then update the profile with alert
    data = {
        "alert": alert_message
    }
    
    response = requests.patch(
        f"{url}?device_id=eq.{device_id}",
        headers=headers,
        json=data
    )
    
    return response.json()

# Usage
send_alert("PB-1234-5678", "Patient missed morning medication")
```

## Common Alert Scenarios

1. **Missed Medication**: Device detects pills not taken
2. **Low Battery**: Device battery below 20%
3. **Connection Lost**: Device offline for > 1 hour
4. **Compartment Empty**: Pills running low
5. **Emergency Button**: User pressed help button

## Troubleshooting

### Alert Not Sending
1. Check Edge Function logs in Supabase Dashboard
2. Verify email service API key is correct
3. Check trigger is enabled: `SELECT * FROM pg_trigger WHERE tgname = 'alert_email_trigger';`

### Email Goes to Spam
1. Use a verified sender domain
2. Add SPF/DKIM records
3. Use professional email service (not personal Gmail)

### Alert Not Cleared
1. Check Edge Function completed successfully
2. Verify database permissions allow update
3. Check function logs for errors

## Security Considerations

- Never expose service role keys in frontend code
- Use Edge Functions for server-side operations
- Validate alert content before sending (prevent XSS)
- Rate limit alerts to prevent spam
- Only send alerts to verified email addresses

## Next Steps

After setting up email alerts:
1. Configure alert rules in your physical devices
2. Test different alert scenarios
3. Set up monitoring for failed emails
4. Consider adding SMS alerts for critical issues
5. Implement alert history and logging
