-- ============================================================
-- 002_rls.sql : Row Level Security & Storage Policies
-- ============================================================

-- Helper functions to resolve current authenticated user's role & IDs
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.current_trainer_id()
RETURNS UUID AS $$
  SELECT id FROM public.trainers WHERE profile_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.current_member_id()
RETURNS UUID AS $$
  SELECT id FROM public.members WHERE profile_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_timings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_message_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. profiles
CREATE POLICY "profiles_admin_all" ON public.profiles FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "profiles_self_read" ON public.profiles FOR SELECT
  USING (id = auth.uid());
CREATE POLICY "profiles_self_update" ON public.profiles FOR UPDATE
  USING (id = auth.uid());

-- 2. trainers
CREATE POLICY "trainers_admin_all" ON public.trainers FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "trainers_self_or_member_read" ON public.trainers FOR SELECT
  USING (
    profile_id = auth.uid()
    OR id IN (SELECT assigned_trainer_id FROM public.members WHERE profile_id = auth.uid())
  );

-- 3. members
CREATE POLICY "members_admin_all" ON public.members FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "members_trainer_read_assigned" ON public.members FOR SELECT
  USING (
    public.current_user_role() = 'trainer'
    AND assigned_trainer_id = public.current_trainer_id()
  );
CREATE POLICY "members_self_read" ON public.members FOR SELECT
  USING (profile_id = auth.uid());
CREATE POLICY "members_self_update" ON public.members FOR UPDATE
  USING (profile_id = auth.uid());

-- 4. memberships
CREATE POLICY "memberships_admin_all" ON public.memberships FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "memberships_trainer_read_assigned" ON public.memberships FOR SELECT
  USING (
    public.current_user_role() = 'trainer'
    AND member_id IN (SELECT id FROM public.members WHERE assigned_trainer_id = public.current_trainer_id())
  );
CREATE POLICY "memberships_self_read" ON public.memberships FOR SELECT
  USING (member_id = public.current_member_id());

-- 5. membership_payments
CREATE POLICY "payments_admin_all" ON public.membership_payments FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "payments_self_read" ON public.membership_payments FOR SELECT
  USING (member_id = public.current_member_id());

-- 6. gym_timings
CREATE POLICY "timings_admin_all" ON public.gym_timings FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "timings_trainer_read_assigned" ON public.gym_timings FOR SELECT
  USING (
    public.current_user_role() = 'trainer'
    AND member_id IN (SELECT id FROM public.members WHERE assigned_trainer_id = public.current_trainer_id())
  );
CREATE POLICY "timings_self_read" ON public.gym_timings FOR SELECT
  USING (member_id = public.current_member_id());

-- 7. attendance
CREATE POLICY "attendance_admin_all" ON public.attendance FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "attendance_trainer_assigned" ON public.attendance FOR ALL
  USING (
    public.current_user_role() = 'trainer'
    AND member_id IN (SELECT id FROM public.members WHERE assigned_trainer_id = public.current_trainer_id())
  );
CREATE POLICY "attendance_self_read" ON public.attendance FOR SELECT
  USING (member_id = public.current_member_id());

-- 8. diet_plans
CREATE POLICY "diet_plans_admin_all" ON public.diet_plans FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "diet_plans_trainer_assigned" ON public.diet_plans FOR ALL
  USING (
    public.current_user_role() = 'trainer'
    AND member_id IN (SELECT id FROM public.members WHERE assigned_trainer_id = public.current_trainer_id())
  );
CREATE POLICY "diet_plans_self_read" ON public.diet_plans FOR SELECT
  USING (member_id = public.current_member_id());

-- 9. diet_meals
CREATE POLICY "diet_meals_admin_all" ON public.diet_meals FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "diet_meals_trainer_assigned" ON public.diet_meals FOR ALL
  USING (
    public.current_user_role() = 'trainer'
    AND diet_plan_id IN (
      SELECT id FROM public.diet_plans WHERE member_id IN (
        SELECT id FROM public.members WHERE assigned_trainer_id = public.current_trainer_id()
      )
    )
  );
CREATE POLICY "diet_meals_self_read" ON public.diet_meals FOR SELECT
  USING (
    diet_plan_id IN (SELECT id FROM public.diet_plans WHERE member_id = public.current_member_id())
  );

-- 10. meal_submissions
CREATE POLICY "submissions_admin_all" ON public.meal_submissions FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "submissions_trainer_assigned" ON public.meal_submissions FOR ALL
  USING (
    public.current_user_role() = 'trainer'
    AND member_id IN (SELECT id FROM public.members WHERE assigned_trainer_id = public.current_trainer_id())
  );
CREATE POLICY "submissions_self_read" ON public.meal_submissions FOR SELECT
  USING (member_id = public.current_member_id());
CREATE POLICY "submissions_self_insert" ON public.meal_submissions FOR INSERT
  WITH CHECK (member_id = public.current_member_id());
CREATE POLICY "submissions_self_update" ON public.meal_submissions FOR UPDATE
  USING (member_id = public.current_member_id());

-- 11. notifications
CREATE POLICY "notifications_admin_all" ON public.notifications FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "notifications_self_read" ON public.notifications FOR SELECT
  USING (
    recipient_profile_id = auth.uid()
    OR (recipient_role = public.current_user_role() AND recipient_profile_id IS NULL)
  );
CREATE POLICY "notifications_self_update" ON public.notifications FOR UPDATE
  USING (recipient_profile_id = auth.uid());

-- 12-16. Admin-only operational tables (gym_settings readable by authenticated users for branding/UPI)
CREATE POLICY "wa_logs_admin_all" ON public.whatsapp_message_logs FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "wa_templates_admin_all" ON public.whatsapp_templates FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "automation_admin_all" ON public.automation_settings FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "gym_settings_admin_all" ON public.gym_settings FOR ALL
  USING (public.current_user_role() = 'admin');
CREATE POLICY "gym_settings_authenticated_read" ON public.gym_settings FOR SELECT
  USING (auth.role() = 'authenticated');
CREATE POLICY "audit_logs_admin_all" ON public.audit_logs FOR ALL
  USING (public.current_user_role() = 'admin');

-- Storage Buckets
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars', 'avatars', true),
  ('meal-photos', 'meal-photos', true),
  ('upi-qr', 'upi-qr', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
CREATE POLICY "Public read avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Authenticated upload avatars" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');
CREATE POLICY "Public read meal-photos" ON storage.objects FOR SELECT USING (bucket_id = 'meal-photos');
CREATE POLICY "Authenticated upload meal-photos" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'meal-photos' AND auth.role() = 'authenticated');
CREATE POLICY "Public read upi-qr" ON storage.objects FOR SELECT USING (bucket_id = 'upi-qr');
CREATE POLICY "Admin upload upi-qr" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'upi-qr' AND public.current_user_role() = 'admin');
