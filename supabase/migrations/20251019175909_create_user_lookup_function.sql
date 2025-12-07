/*
  # Create User Lookup Function

  1. New Functions
    - `get_users_by_emails` - Looks up user IDs by their email addresses

  2. Security
    - Function is available to authenticated users only
    - Returns only user IDs, not sensitive information
*/

CREATE OR REPLACE FUNCTION get_users_by_emails(emails text[])
RETURNS TABLE (user_id uuid) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT id
  FROM auth.users
  WHERE email = ANY(emails);
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_users_by_emails TO authenticated;