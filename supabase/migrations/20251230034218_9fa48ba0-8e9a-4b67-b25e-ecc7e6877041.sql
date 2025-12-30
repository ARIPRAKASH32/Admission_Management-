-- Drop the overly permissive INSERT policies
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;
DROP POLICY IF EXISTS "System can insert history" ON public.application_status_history;

-- Create restricted policies that only allow service role or the user themselves
-- For notifications: only allow authenticated users to create notifications for themselves (e.g., for "mark all as read" type operations)
-- The database trigger (track_application_status) uses SECURITY DEFINER so it bypasses RLS
CREATE POLICY "Users can only insert own notifications"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- For application_status_history: no direct inserts allowed - only via trigger
-- The trigger track_application_status uses SECURITY DEFINER so it bypasses RLS
CREATE POLICY "No direct inserts to history"
  ON public.application_status_history FOR INSERT
  TO authenticated
  WITH CHECK (false);

-- Force RLS on these tables (already done but ensuring)
ALTER TABLE public.notifications FORCE ROW LEVEL SECURITY;
ALTER TABLE public.application_status_history FORCE ROW LEVEL SECURITY;