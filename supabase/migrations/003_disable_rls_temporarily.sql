-- Temporarily disable RLS for profiles table to allow signup
-- This is for development purposes - in production, proper RLS policies should be used

-- Disable RLS temporarily for profiles table
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Add a comment explaining this is temporary
COMMENT ON TABLE profiles IS 'RLS temporarily disabled for development. Enable with proper policies for production.';

-- Create a function to enable RLS later
CREATE OR REPLACE FUNCTION enable_profiles_rls()
RETURNS void AS $$
BEGIN
  -- Enable RLS
  ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
  
  -- Drop existing policies
  DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
  DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
  DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
  DROP POLICY IF EXISTS "Service role can manage all profiles" ON profiles;
  DROP POLICY IF EXISTS "Users can view branch profiles" ON profiles;
  
  -- Create proper RLS policies
  CREATE POLICY "Users can view own profile" ON profiles 
    FOR SELECT 
    USING (auth.uid() = id);

  CREATE POLICY "Users can insert own profile" ON profiles 
    FOR INSERT 
    WITH CHECK (auth.uid() = id);

  CREATE POLICY "Users can update own profile" ON profiles 
    FOR UPDATE 
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

  CREATE POLICY "Service role can manage all profiles" ON profiles 
    FOR ALL 
    USING (auth.role() = 'service_role');

  CREATE POLICY "Users can view branch profiles" ON profiles 
    FOR SELECT 
    USING (
      branch_id IN (
        SELECT branch_id FROM profiles WHERE id = auth.uid()
      )
    );
    
  -- Update comment
  COMMENT ON TABLE profiles IS 'RLS enabled with proper policies for production.';
END;
$$ LANGUAGE plpgsql;
