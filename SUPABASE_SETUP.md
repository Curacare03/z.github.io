# Supabase Database Setup Instructions

The Smart PillBox application requires specific database tables and Row Level Security (RLS) policies to function properly. Follow these steps to set up your Supabase database:

## Required Tables

### 1. profiles table
```sql
CREATE TABLE profiles (
  user_id uuid REFERENCES auth.users NOT NULL PRIMARY KEY,
  app_user_name text NOT NULL,
  box_user_name text NOT NULL,
  relation text,
  age integer,
  voice_language text NOT NULL DEFAULT 'en-US',
  disease text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);
```

### 2. devices table
```sql
CREATE TABLE devices (
  device_id text PRIMARY KEY,
  owner_user_id uuid REFERENCES auth.users NOT NULL,
  connected boolean DEFAULT false,
  connected_at timestamp with time zone,
  schedule jsonb DEFAULT '{}',
  last_synced_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);
```

## Required RLS Policies

### For profiles table:
```sql
-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);

-- Allow users to insert their own profile
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id);
```

### For devices table:
```sql
-- Enable RLS
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own devices
CREATE POLICY "Users can view own devices" ON devices
  FOR SELECT USING (auth.uid() = owner_user_id);

-- Allow users to insert their own devices
CREATE POLICY "Users can insert own devices" ON devices
  FOR INSERT WITH CHECK (auth.uid() = owner_user_id);

-- Allow users to update their own devices
CREATE POLICY "Users can update own devices" ON devices
  FOR UPDATE USING (auth.uid() = owner_user_id);
```

## Additional Setup

### Enable email confirmation (optional but recommended):
1. Go to Authentication > Settings in your Supabase dashboard
2. Enable "Enable email confirmations"
3. Set up email templates as needed

### Create indexes for better performance:
```sql
CREATE INDEX idx_devices_owner_user_id ON devices(owner_user_id);
CREATE INDEX idx_devices_connected ON devices(connected);
```

## Testing the Setup

After setting up the tables and policies, test by:
1. Creating a new account in the app
2. Completing the profile setup
3. Connecting a device
4. Creating pill schedules

If you encounter RLS policy errors, double-check that:
- RLS is enabled on both tables
- All four policies (SELECT, INSERT, UPDATE, DELETE if needed) are created for each table
- The policies use `auth.uid()` to match the current user's ID