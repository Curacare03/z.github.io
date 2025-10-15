# Database Setup Guide

This guide will help you set up the required database tables and policies in Supabase for the Smart PillBox application.

## Step 1: Create Tables

Copy and paste these SQL commands in your Supabase SQL editor:

### 1. Profiles Table

```sql
-- Drop table if exists (for clean setup)
DROP TABLE IF EXISTS profiles;

-- Create profiles table
CREATE TABLE profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  app_user_name TEXT NOT NULL,
  box_user_name TEXT NOT NULL,
  relation TEXT,
  age INTEGER CHECK (age > 0 AND age < 150),
  voice_language TEXT DEFAULT 'en-US' NOT NULL,
  disease TEXT,
  alert TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id) -- This creates the unique constraint for upsert
);

-- Create index for faster queries
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
```

### 2. Devices Table

```sql
-- Drop table if exists (for clean setup)
DROP TABLE IF EXISTS devices;

-- Create devices table
CREATE TABLE devices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id TEXT NOT NULL,
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  connected BOOLEAN DEFAULT false,
  connected_at TIMESTAMP WITH TIME ZONE,
  schedule JSONB DEFAULT '{}',
  last_synced_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(device_id) -- This creates the unique constraint for device_id
);

-- Create indexes for faster queries
CREATE INDEX idx_devices_owner_user_id ON devices(owner_user_id);
CREATE INDEX idx_devices_connected ON devices(connected);
```

## Step 2: Set up Row Level Security (RLS)

### Profiles Table Security

```sql
-- Enable RLS on profiles table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- Create new policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
```

### Devices Table Security

```sql
-- Enable RLS on devices table
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own devices" ON devices;
DROP POLICY IF EXISTS "Users can insert own devices" ON devices;
DROP POLICY IF EXISTS "Users can update own devices" ON devices;

-- Create new policies
CREATE POLICY "Users can view own devices" ON devices
  FOR SELECT USING (auth.uid() = owner_user_id);

CREATE POLICY "Users can insert own devices" ON devices
  FOR INSERT WITH CHECK (auth.uid() = owner_user_id);

CREATE POLICY "Users can update own devices" ON devices
  FOR UPDATE USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);
```

## Email Configuration

Make sure to configure email authentication in your Supabase project:

1. Go to **Authentication → Settings** in your Supabase dashboard
2. Configure **Email Auth** settings
3. Set up **Email Templates** if needed
4. For production, configure **Custom SMTP** (recommended)

## Step 3: Verify Setup

Run this query to verify everything is set up correctly:

```sql
-- Check if tables exist and have correct structure
SELECT 
  schemaname,
  tablename,
  tableowner
FROM pg_tables 
WHERE tablename IN ('profiles', 'devices');

-- Check RLS is enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE tablename IN ('profiles', 'devices');

-- Check policies exist
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE tablename IN ('profiles', 'devices');
```

## Step 4: Test Your Setup

After running the SQL commands:

1. **Restart your app** - refresh the browser
2. **Create a new account** in the app
3. **Verify email confirmation** works
4. **Create a profile** - all details should save
5. **Connect a device** - device should be stored
6. **Add medication schedules** - schedules should persist

## Common Issues & Solutions

### "relation does not exist" Error
- **Cause**: Tables haven't been created
- **Solution**: Run the CREATE TABLE commands in Step 1

### "permission denied" Error
- **Cause**: RLS policies not set up correctly
- **Solution**: Run the RLS commands in Step 2

### "no unique constraint" Error
- **Cause**: UNIQUE constraints missing
- **Solution**: The CREATE TABLE commands include UNIQUE constraints

### Email Not Sending
- **Cause**: Email auth not configured
- **Solution**: Go to Supabase Dashboard → Authentication → Settings → Email Auth

### Schedule Not Saving
- **Cause**: JSONB column not set up correctly
- **Solution**: Ensure devices table was created with `schedule JSONB DEFAULT '{}'`

## Quick Fix Script

If you're having issues, run this complete setup script:

```sql
-- Complete database setup for Smart PillBox
BEGIN;

-- Drop existing tables (careful - this deletes data!)
DROP TABLE IF EXISTS devices;
DROP TABLE IF EXISTS profiles;

-- Create profiles table
CREATE TABLE profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  app_user_name TEXT NOT NULL,
  box_user_name TEXT NOT NULL,
  relation TEXT,
  age INTEGER CHECK (age > 0 AND age < 150),
  voice_language TEXT DEFAULT 'en-US' NOT NULL,
  disease TEXT,
  alert TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create devices table  
CREATE TABLE devices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id TEXT NOT NULL,
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  connected BOOLEAN DEFAULT false,
  connected_at TIMESTAMP WITH TIME ZONE,
  schedule JSONB DEFAULT '{}',
  last_synced_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(device_id)
);

-- Create indexes
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_devices_owner_user_id ON devices(owner_user_id);
CREATE INDEX idx_devices_connected ON devices(connected);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Create policies for devices
CREATE POLICY "Users can view own devices" ON devices
  FOR SELECT USING (auth.uid() = owner_user_id);
CREATE POLICY "Users can insert own devices" ON devices
  FOR INSERT WITH CHECK (auth.uid() = owner_user_id);
CREATE POLICY "Users can update own devices" ON devices
  FOR UPDATE USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);

COMMIT;
```

## Step 5: Email Alert System (Optional)

When an alert is set in the `alert` column of the profiles table, you can automatically send an email notification. This requires setting up a Database Trigger and Edge Function in Supabase.

### Option A: Using Supabase Edge Functions (Recommended)

1. **Create an Edge Function** in your Supabase project:

Go to **Database → Functions** in Supabase Dashboard and create a new Edge Function called `send-alert-email`.

```typescript
// Edge Function: send-alert-email
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') // Set this in Edge Function secrets

serve(async (req) => {
  try {
    const { record } = await req.json()
    
    // Only send email if alert is not null/empty
    if (!record.alert || record.alert.trim() === '') {
      return new Response(JSON.stringify({ message: 'No alert to send' }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    // Get user email
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { data: userData } = await supabaseClient.auth.admin.getUserById(record.user_id)
    
    if (!userData?.user?.email) {
      throw new Error('User email not found')
    }

    // Send email using Resend (or your preferred email service)
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Smart PillBox <alerts@yourapp.com>',
        to: [userData.user.email],
        subject: `Alert for ${record.box_user_name} - Smart PillBox`,
        html: `
          <h2>Smart PillBox Alert</h2>
          <p><strong>Patient:</strong> ${record.box_user_name}</p>
          <p><strong>Managed by:</strong> ${record.app_user_name}</p>
          <p><strong>Alert Message:</strong></p>
          <p>${record.alert}</p>
          <hr>
          <p><small>This is an automated alert from your Smart PillBox system.</small></p>
        `,
      }),
    })

    const data = await res.json()
    
    // Clear the alert after sending
    await supabaseClient
      .from('profiles')
      .update({ alert: null })
      .eq('user_id', record.user_id)

    return new Response(JSON.stringify({ success: true, data }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
```

2. **Create a Database Trigger** to call the Edge Function:

```sql
-- Create a function to call the Edge Function
CREATE OR REPLACE FUNCTION trigger_alert_email()
RETURNS TRIGGER AS $
BEGIN
  -- Only trigger if alert column was changed and is not null
  IF (TG_OP = 'UPDATE' AND NEW.alert IS NOT NULL AND NEW.alert != '' AND 
      (OLD.alert IS NULL OR OLD.alert != NEW.alert)) THEN
    
    -- Call the Edge Function using pg_net extension
    PERFORM
      net.http_post(
        url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-alert-email',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
        ),
        body := jsonb_build_object('record', row_to_json(NEW))
      );
  END IF;
  
  RETURN NEW;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on profiles table
DROP TRIGGER IF EXISTS alert_email_trigger ON profiles;
CREATE TRIGGER alert_email_trigger
  AFTER INSERT OR UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION trigger_alert_email();
```

### Option B: Simple Email via Supabase Auth (Basic)

If you don't want to set up Edge Functions, you can use a simpler approach with direct email sending:

```sql
-- This is a simplified version that logs alerts
-- You'll need to manually check and send emails, or use a cron job

CREATE OR REPLACE FUNCTION log_alert()
RETURNS TRIGGER AS $
BEGIN
  IF (TG_OP = 'UPDATE' AND NEW.alert IS NOT NULL AND NEW.alert != '' AND 
      (OLD.alert IS NULL OR OLD.alert != NEW.alert)) THEN
    
    -- Log to a separate alerts table for processing
    INSERT INTO alert_notifications (user_id, alert_message, created_at)
    VALUES (NEW.user_id, NEW.alert, NOW());
    
  END IF;
  RETURN NEW;
END;
$ LANGUAGE plpgsql;

-- Create alerts table
CREATE TABLE IF NOT EXISTS alert_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_message TEXT NOT NULL,
  sent BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create trigger
DROP TRIGGER IF EXISTS log_alert_trigger ON profiles;
CREATE TRIGGER log_alert_trigger
  AFTER INSERT OR UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_alert();
```

### Setting Up Email Service

For production email alerts, you'll need to:

1. **Sign up for an email service** (Resend, SendGrid, Mailgun, etc.)
2. **Add API keys** to Supabase Edge Function secrets
3. **Configure your Edge Function** to use the email service
4. **Test the trigger** by updating an alert in the database

### Testing the Alert System

```sql
-- Test by setting an alert
UPDATE profiles 
SET alert = 'Patient missed morning medication - please check on them'
WHERE user_id = 'YOUR_USER_ID';

-- Check if email was sent (you should receive an email)
-- The alert should be cleared automatically after sending
```

## Development vs Production

- **Development**: You can test without RLS by temporarily disabling it, but re-enable for security
- **Production**: Always keep RLS enabled for data security