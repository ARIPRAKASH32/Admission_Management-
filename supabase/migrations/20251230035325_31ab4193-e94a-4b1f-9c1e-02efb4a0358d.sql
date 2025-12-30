-- Drop all INSERT policies on notifications
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can only insert own notifications" ON public.notifications;

-- Block all direct inserts - notifications are created only via the track_application_status trigger (SECURITY DEFINER)
CREATE POLICY "No direct notification inserts"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (false);