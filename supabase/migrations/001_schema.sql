-- ============================================================
-- 001_schema.sql : IRONCORE FITNESS Normalized Database Schema
-- Timezone default: Asia/Kolkata
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Generic updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Sequence for human-readable Member IDs (e.g., ICF-1001)
CREATE SEQUENCE IF NOT EXISTS public.member_code_seq START WITH 1001;

CREATE OR REPLACE FUNCTION public.generate_member_code()
RETURNS TEXT AS $$
BEGIN
  RETURN 'ICF-' || LPAD(nextval('public.member_code_seq')::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- 1. profiles (links 1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'trainer', 'member')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. trainers (created before members so members can reference trainers)
CREATE TABLE IF NOT EXISTS public.trainers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT NOT NULL,
  specialization TEXT DEFAULT 'Strength & Conditioning',
  experience_years INTEGER DEFAULT 2,
  bio TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. members
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  member_code TEXT UNIQUE NOT NULL DEFAULT public.generate_member_code(),
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT,
  age INTEGER CHECK (age IS NULL OR (age >= 10 AND age <= 110)),
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  joining_date DATE NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::DATE,
  training_type TEXT NOT NULL DEFAULT 'regular' CHECK (training_type IN ('personal', 'regular')),
  assigned_trainer_id UUID REFERENCES public.trainers(id) ON DELETE SET NULL,
  diet_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  whatsapp_opt_out BOOLEAN NOT NULL DEFAULT FALSE,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. memberships
CREATE TABLE IF NOT EXISTS public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  plan_name TEXT NOT NULL,
  duration_months INTEGER NOT NULL DEFAULT 1,
  fee_amount NUMERIC(10, 2) NOT NULL CHECK (fee_amount >= 0),
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('paid', 'pending', 'partial', 'overdue')),
  membership_status TEXT NOT NULL DEFAULT 'active' CHECK (membership_status IN ('active', 'expiring_soon', 'expired', 'payment_pending')),
  expiry_notified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. membership_payments
CREATE TABLE IF NOT EXISTS public.membership_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  membership_id UUID REFERENCES public.memberships(id) ON DELETE SET NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  payment_date DATE NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::DATE,
  payment_method TEXT NOT NULL DEFAULT 'upi' CHECK (payment_method IN ('upi', 'cash', 'card', 'bank_transfer', 'razorpay')),
  transaction_reference TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('verified', 'pending', 'rejected')),
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. gym_timings
CREATE TABLE IF NOT EXISTS public.gym_timings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  batch_name TEXT NOT NULL DEFAULT 'Morning Batch',
  days_of_week TEXT[] NOT NULL DEFAULT ARRAY['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. attendance
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::DATE,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'leave')),
  marked_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (member_id, attendance_date)
);

-- 8. diet_plans
CREATE TABLE IF NOT EXISTS public.diet_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  trainer_id UUID REFERENCES public.trainers(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  goal TEXT DEFAULT 'Fat Loss & Lean Muscle',
  daily_calories_target INTEGER,
  instructions TEXT,
  effective_from DATE NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. diet_meals
CREATE TABLE IF NOT EXISTS public.diet_meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diet_plan_id UUID NOT NULL REFERENCES public.diet_plans(id) ON DELETE CASCADE,
  meal_category TEXT NOT NULL CHECK (meal_category IN ('breakfast', 'lunch', 'dinner')),
  meal_name TEXT NOT NULL,
  food_items JSONB NOT NULL DEFAULT '[]'::JSONB,
  quantity TEXT,
  calories INTEGER,
  recommended_time TIME NOT NULL,
  instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. meal_submissions
CREATE TABLE IF NOT EXISTS public.meal_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  diet_plan_id UUID REFERENCES public.diet_plans(id) ON DELETE SET NULL,
  meal_category TEXT NOT NULL CHECK (meal_category IN ('breakfast', 'lunch', 'dinner')),
  submission_date DATE NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::DATE,
  submitted_at TIMESTAMPTZ,
  photo_url TEXT,
  source TEXT NOT NULL DEFAULT 'web' CHECK (source IN ('whatsapp', 'web', 'system')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('submitted', 'pending', 'late', 'missed')),
  whatsapp_media_id TEXT,
  trainer_feedback TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (member_id, submission_date, meal_category)
);

-- 11. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_role TEXT NOT NULL CHECK (recipient_role IN ('admin', 'trainer', 'member')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general' CHECK (category IN (
    'membership_expiring', 'membership_expired', 'new_member', 'payment_received',
    'missing_diet_photo', 'whatsapp_failure', 'new_assigned_member', 'new_diet_submission',
    'daily_reminder', 'new_diet_plan', 'payment_confirmed', 'general'
  )),
  related_member_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. whatsapp_message_logs
CREATE TABLE IF NOT EXISTS public.whatsapp_message_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  recipient_phone TEXT NOT NULL,
  direction TEXT NOT NULL DEFAULT 'outbound' CHECK (direction IN ('outbound', 'inbound')),
  message_type TEXT NOT NULL DEFAULT 'template' CHECK (message_type IN ('template', 'text', 'image', 'interactive')),
  template_name TEXT,
  message_body TEXT,
  media_url TEXT,
  whatsapp_message_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'read', 'failed', 'demo')),
  retry_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  job_key TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_wa_logs_job_key ON public.whatsapp_message_logs(job_key) WHERE job_key IS NOT NULL;

-- 13. whatsapp_templates
CREATE TABLE IF NOT EXISTS public.whatsapp_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_key TEXT UNIQUE NOT NULL,
  meta_template_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'utility' CHECK (category IN ('utility', 'marketing', 'authentication')),
  training_scope TEXT NOT NULL DEFAULT 'all' CHECK (training_scope IN ('all', 'personal', 'regular')),
  body_template TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. automation_settings
CREATE TABLE IF NOT EXISTS public.automation_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_motivation_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  daily_motivation_time TIME NOT NULL DEFAULT '06:00:00',
  expiry_reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  expiry_reminder_days INTEGER NOT NULL DEFAULT 3,
  breakfast_request_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  breakfast_request_time TIME NOT NULL DEFAULT '08:30:00',
  lunch_request_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  lunch_request_time TIME NOT NULL DEFAULT '13:30:00',
  dinner_request_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  dinner_request_time TIME NOT NULL DEFAULT '20:30:00',
  missing_meal_reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  missing_meal_grace_minutes INTEGER NOT NULL DEFAULT 90,
  last_automation_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. gym_settings
CREATE TABLE IF NOT EXISTS public.gym_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_name TEXT NOT NULL DEFAULT 'IRONCORE FITNESS',
  tagline TEXT DEFAULT 'Train Hard. Stay Consistent.',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  default_monthly_fee NUMERIC(10, 2) NOT NULL DEFAULT 1500.00,
  default_pt_fee NUMERIC(10, 2) NOT NULL DEFAULT 5000.00,
  upi_id TEXT DEFAULT 'ironcore@upi',
  upi_qr_url TEXT,
  razorpay_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  support_phone TEXT DEFAULT '+91 9876543210',
  address TEXT DEFAULT 'IronCore Fitness Arena, Bengaluru',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit Logs (for administrative actions & verification)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_members_trainer ON public.members(assigned_trainer_id);
CREATE INDEX IF NOT EXISTS idx_members_whatsapp ON public.members(whatsapp_number);
CREATE INDEX IF NOT EXISTS idx_members_training_type ON public.members(training_type);
CREATE INDEX IF NOT EXISTS idx_memberships_member ON public.memberships(member_id);
CREATE INDEX IF NOT EXISTS idx_memberships_expiry ON public.memberships(expiry_date);
CREATE INDEX IF NOT EXISTS idx_payments_member ON public.membership_payments(member_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(attendance_date);
CREATE INDEX IF NOT EXISTS idx_meal_submissions_date ON public.meal_submissions(submission_date, member_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_profile_id, is_read);

-- Attach updated_at triggers to all 15 tables
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles', 'trainers', 'members', 'memberships', 'membership_payments',
    'gym_timings', 'attendance', 'diet_plans', 'diet_meals', 'meal_submissions',
    'notifications', 'whatsapp_message_logs', 'whatsapp_templates',
    'automation_settings', 'gym_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();', t, t);
  END LOOP;
END $$;
