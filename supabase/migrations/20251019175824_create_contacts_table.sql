/*
  # Create Contacts System

  1. New Tables
    - `contacts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users) - The user who owns this contact
      - `contact_user_id` (uuid, references auth.users) - The actual contact (another user)
      - `contact_email` (text) - Email of the contact for lookup
      - `nickname` (text, optional) - Custom name for the contact
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `contacts` table
    - Users can only read their own contacts
    - Users can only create/update/delete their own contacts

  3. Indexes
    - Index on user_id for fast contact lookups
    - Unique constraint on (user_id, contact_user_id) to prevent duplicates
*/

CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_email text NOT NULL,
  nickname text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_contacts_user_id ON contacts(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_contacts_unique ON contacts(user_id, contact_user_id);

-- Enable RLS
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own contacts"
  ON contacts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own contacts"
  ON contacts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own contacts"
  ON contacts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own contacts"
  ON contacts
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);