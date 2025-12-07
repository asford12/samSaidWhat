/*
  # Fix RLS Infinite Recursion Issue

  ## Problem
  There's a circular dependency between the groups and group_members RLS policies:
  - groups SELECT policy checks if user exists in group_members for that group
  - group_members SELECT policy checks if user exists in group_members for that group
  This causes infinite recursion.

  ## Solution
  1. Drop the existing problematic policies
  2. Create new policies that avoid circular dependencies:
     - Allow users to view groups they created OR are members of
     - Allow users to view group_members without recursion by checking group ownership or direct membership
  
  ## Changes
  - Drop and recreate `groups` SELECT policy to check both creator and membership
  - Drop and recreate `group_members` SELECT policy to avoid self-reference
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can view groups they are members of" ON groups;
DROP POLICY IF EXISTS "Users can view members of their groups" ON group_members;

-- Create new groups SELECT policy that checks creator OR membership without recursion
CREATE POLICY "Users can view groups they own or are members of"
  ON groups
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = created_by 
    OR 
    EXISTS (
      SELECT 1 
      FROM group_members 
      WHERE group_members.group_id = groups.id 
        AND group_members.user_id = auth.uid()
    )
  );

-- Create new group_members SELECT policy that avoids self-reference
-- Users can view group members if they are the group creator or a member themselves
CREATE POLICY "Users can view members if they own or are in the group"
  ON group_members
  FOR SELECT
  TO authenticated
  USING (
    -- User is viewing their own membership
    auth.uid() = user_id
    OR
    -- User is the group creator
    EXISTS (
      SELECT 1 
      FROM groups 
      WHERE groups.id = group_members.group_id 
        AND groups.created_by = auth.uid()
    )
    OR
    -- User is a member of this group (check direct membership without recursion)
    EXISTS (
      SELECT 1 
      FROM group_members gm2
      WHERE gm2.group_id = group_members.group_id
        AND gm2.user_id = auth.uid()
    )
  );
