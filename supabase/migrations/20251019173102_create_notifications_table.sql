/*
  # Create notifications table

  1. New Tables
    - `notifications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users) - recipient of the notification
      - `group_id` (uuid, foreign key to groups) - the group where the quote was shared
      - `quote_id` (uuid, foreign key to quotes) - the quote that was shared
      - `shared_by` (uuid, foreign key to auth.users) - the user who shared the quote
      - `is_read` (boolean) - whether the notification has been read
      - `created_at` (timestamp)
  
  2. Security
    - Enable RLS on `notifications` table
    - Add policy for authenticated users to read their own notifications
    - Add policy for authenticated users to update their own notifications (mark as read)
    - Add policy for authenticated users to create notifications when sharing quotes
*/

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  quote_id uuid NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  shared_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can create notifications when sharing quotes"
  ON notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = shared_by);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);