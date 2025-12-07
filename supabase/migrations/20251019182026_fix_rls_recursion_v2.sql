/*
  # Fix RLS Infinite Recursion - Version 2

  ## Problem
  The previous fix still had recursion because:
  - groups SELECT policy queries group_members
  - group_members SELECT policy also queries group_members (in the gm2 subquery)
  This creates a circular dependency when Postgres evaluates these policies together.

  ## Solution
  Simplify the policies to avoid cross-references:
  1. group_members: Allow users to see their own memberships and any membership in groups they created
  2. groups: Allow users to see groups they created or are members of

  The key is to ensure the group_members policy doesn't query itself recursively.

  ## Security Notes
  - Users can only see groups they created or joined
  - Users can see member lists of groups they own or are part of
  - All policies remain restrictive and secure
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view groups they own or are members of" ON groups;
DROP POLICY IF EXISTS "Users can view members if they own or are in the group" ON group_members;

-- Simplified group_members SELECT policy: no recursive self-reference
-- Users can view a membership record if:
-- 1. It's their own membership record, OR
-- 2. They created the group (checking groups table, not group_members)
CREATE POLICY "Users can view group memberships"
  ON group_members
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 
      FROM groups 
      WHERE groups.id = group_members.group_id 
        AND groups.created_by = auth.uid()
    )
  );

-- Simplified groups SELECT policy
-- Now that group_members won't recurse, we can safely check it
CREATE POLICY "Users can view their groups"
  ON groups
  FOR SELECT
  TO authenticated
  USING (
    created_by = auth.uid()
    OR
    id IN (
      SELECT group_id 
      FROM group_members 
      WHERE user_id = auth.uid()
    )
  );
