-- ============================================================================
-- Smart PillBox - Add Alert Column Migration
-- ============================================================================
-- This migration adds the alert column to the profiles table and sets up
-- the email alert system.
--
-- Run this SQL in your Supabase SQL Editor to enable the alert features.
-- ============================================================================

-- Step 1: Add alert column to profiles table
-- ============================================================================
DO $$ 
BEGIN
    -- Add alert column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'profiles' AND column_name = 'alert'
    ) THEN
        ALTER TABLE profiles ADD COLUMN alert TEXT;
        RAISE NOTICE 'Added alert column to profiles table';
    ELSE
        RAISE NOTICE 'Alert column already exists in profiles table';
    END IF;
END $$;

-- Step 2: Create index for alert queries (optional, for performance)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_alert 
ON profiles(user_id) 
WHERE alert IS NOT NULL AND alert != '';

-- Step 3: Create alert notifications table (optional, for logging)
-- ============================================================================
-- This table can be used to track alert history
CREATE TABLE IF NOT EXISTS alert_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  alert_message TEXT NOT NULL,
  sent BOOLEAN DEFAULT false,
  sent_at TIMESTAMP WITH TIME ZONE,
  email_to TEXT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for querying alert history
CREATE INDEX IF NOT EXISTS idx_alert_notifications_user_id 
ON alert_notifications(user_id);

CREATE INDEX IF NOT EXISTS idx_alert_notifications_created_at 
ON alert_notifications(created_at DESC);

-- Step 4: Enable RLS on alert_notifications table
-- ============================================================================
ALTER TABLE alert_notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for alert_notifications
DROP POLICY IF EXISTS "Users can view own alert history" ON alert_notifications;
CREATE POLICY "Users can view own alert history" ON alert_notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Step 5: Create function to log alerts (before email is sent)
-- ============================================================================
CREATE OR REPLACE FUNCTION log_alert_notification()
RETURNS TRIGGER AS $$
DECLARE
  user_email TEXT;
BEGIN
  -- Only log if alert is not null and changed
  IF (TG_OP = 'UPDATE' AND NEW.alert IS NOT NULL AND NEW.alert != '' AND 
      (OLD.alert IS NULL OR OLD.alert != NEW.alert)) THEN
    
    -- Get user email
    SELECT email INTO user_email
    FROM auth.users
    WHERE id = NEW.user_id;
    
    -- Insert into alert_notifications table
    INSERT INTO alert_notifications (
      user_id,
      profile_id,
      alert_message,
      email_to,
      sent,
      created_at
    ) VALUES (
      NEW.user_id,
      NEW.id,
      NEW.alert,
      user_email,
      false,
      NOW()
    );
    
    RAISE NOTICE 'Alert logged for user %', NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 6: Create trigger to log alerts
-- ============================================================================
DROP TRIGGER IF EXISTS log_alert_notification_trigger ON profiles;
CREATE TRIGGER log_alert_notification_trigger
  AFTER INSERT OR UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_alert_notification();

-- ============================================================================
-- OPTIONAL: Email Alert System Setup
-- ============================================================================
-- To enable automatic email alerts, you need to:
--
-- 1. Install pg_net extension (if not already installed)
--    CREATE EXTENSION IF NOT EXISTS pg_net;
--
-- 2. Create a Supabase Edge Function (see EMAIL_ALERTS_SETUP.md)
--
-- 3. Create the trigger function below and enable the trigger
-- ============================================================================

-- Uncomment and customize this section after setting up Edge Function:

/*
-- Enable pg_net extension for HTTP requests
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create trigger function to send email alerts
CREATE OR REPLACE FUNCTION trigger_alert_email()
RETURNS TRIGGER AS $$
DECLARE
  project_url TEXT := 'https://nthtaweedvheudujxhki.supabase.co'; -- Replace with your project URL
  service_role_key TEXT;
BEGIN
  -- Only trigger if alert column changed and has content
  IF (TG_OP = 'UPDATE' AND NEW.alert IS NOT NULL AND NEW.alert != '' AND 
      (OLD.alert IS NULL OR OLD.alert != NEW.alert)) THEN
    
    -- Get service role key from settings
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
    
    RAISE NOTICE 'Email alert triggered for user %', NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for email alerts
DROP TRIGGER IF EXISTS alert_email_trigger ON profiles;
CREATE TRIGGER alert_email_trigger
  AFTER INSERT OR UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION trigger_alert_email();
*/

-- ============================================================================
-- Verification Queries
-- ============================================================================
-- Run these queries to verify the migration was successful

-- Check if alert column exists
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'profiles' AND column_name = 'alert';

-- Check if alert_notifications table was created
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_name = 'alert_notifications';

-- Check triggers
SELECT 
  trigger_name,
  event_manipulation,
  action_statement
FROM information_schema.triggers
WHERE event_object_table = 'profiles';

-- Check RLS policies
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE tablename IN ('profiles', 'alert_notifications');

-- ============================================================================
-- Test Queries
-- ============================================================================
-- Use these queries to test the alert system

-- Test 1: Set an alert (replace 'YOUR_USER_ID' with actual user ID)
/*
UPDATE profiles 
SET alert = 'TEST ALERT: This is a test message'
WHERE user_id = 'YOUR_USER_ID';
*/

-- Test 2: Check alert was logged
/*
SELECT * FROM alert_notifications 
WHERE user_id = 'YOUR_USER_ID' 
ORDER BY created_at DESC 
LIMIT 5;
*/

-- Test 3: Clear the alert
/*
UPDATE profiles 
SET alert = NULL
WHERE user_id = 'YOUR_USER_ID';
*/

-- ============================================================================
-- Rollback (if needed)
-- ============================================================================
-- Uncomment to undo this migration

/*
-- Drop triggers
DROP TRIGGER IF EXISTS log_alert_notification_trigger ON profiles;
DROP TRIGGER IF EXISTS alert_email_trigger ON profiles;

-- Drop functions
DROP FUNCTION IF EXISTS log_alert_notification();
DROP FUNCTION IF EXISTS trigger_alert_email();

-- Drop table
DROP TABLE IF EXISTS alert_notifications;

-- Drop indexes
DROP INDEX IF EXISTS idx_profiles_alert;

-- Remove alert column
ALTER TABLE profiles DROP COLUMN IF EXISTS alert;
*/

-- ============================================================================
-- Migration Complete
-- ============================================================================
-- The alert column has been added to the profiles table.
-- Alert logging is enabled.
-- Email alerts require additional setup (see EMAIL_ALERTS_SETUP.md)
-- ============================================================================

RAISE NOTICE 'Migration completed successfully!';
RAISE NOTICE 'Alert column added to profiles table';
RAISE NOTICE 'Alert notifications table created';
RAISE NOTICE 'Alert logging trigger enabled';
RAISE NOTICE 'For email alerts, see EMAIL_ALERTS_SETUP.md';
