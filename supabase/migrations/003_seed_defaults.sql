-- ============================================================
-- 003_seed_defaults.sql : Initial Settings & WhatsApp Templates
-- ============================================================

-- Default Gym Settings (1 row)
INSERT INTO public.gym_settings (
  gym_name, tagline, timezone, default_monthly_fee, default_pt_fee, upi_id, support_phone, address
)
SELECT
  'TEAM MUSCLE FITNESS',
  'Transform Your Body. Master Your Lifestyle.',
  'Asia/Kolkata',
  1500.00,
  5000.00,
  'teammuscle@upi',
  '077025 53859',
  'Vegetable Market, Opposite Al Ridaan Hotel, Anjaiah Nagar, Bowenpally, Hyderabad, Secunderabad, Telangana 500009'
WHERE NOT EXISTS (SELECT 1 FROM public.gym_settings);

-- Default Automation Settings (1 row)
INSERT INTO public.automation_settings (
  daily_motivation_enabled, daily_motivation_time,
  expiry_reminder_enabled, expiry_reminder_days,
  breakfast_request_enabled, breakfast_request_time,
  lunch_request_enabled, lunch_request_time,
  dinner_request_enabled, dinner_request_time,
  missing_meal_reminder_enabled, missing_meal_grace_minutes
)
SELECT
  TRUE, '06:00:00',
  TRUE, 3,
  TRUE, '08:30:00',
  TRUE, '13:30:00',
  TRUE, '20:30:00',
  TRUE, 90
WHERE NOT EXISTS (SELECT 1 FROM public.automation_settings);

-- Default WhatsApp Templates
INSERT INTO public.whatsapp_templates (template_key, meta_template_name, display_name, category, training_scope, body_template, is_approved)
VALUES
  (
    'daily_motivation_regular',
    'ironcore_daily_motivation_regular',
    'Daily Motivation (Regular Training)',
    'utility',
    'regular',
    E'Good Morning {{name}}! 🌞\n\nYour fitness journey continues today.\n\nYour gym timing: {{gym_timing}}.\n\nDon''t skip your workout.\n\nStay strong. Stay consistent. 💪\n\n- {{gym_name}}',
    TRUE
  ),
  (
    'daily_motivation_personal',
    'ironcore_daily_motivation_pt',
    'Daily Motivation (Personal Training)',
    'utility',
    'personal',
    E'Good Morning {{name}}! 🔥\n\nYour Personal Training session is scheduled at {{gym_timing}}.\nRemember to stay hydrated and submit your 3 meal photos today.\n\nLet''s crush today''s session! 💪\n\n- {{gym_name}}',
    TRUE
  ),
  (
    'membership_expiry_reminder',
    'ironcore_membership_expiry_v1',
    'Membership Expiry Reminder',
    'utility',
    'all',
    E'Hello {{name}}! 👋\n\nYour gym membership will expire on {{expiry_date}}.\n\nRenew your membership to continue your fitness journey.\n\nMembership Fee: ₹{{fee}}\n\nPayment UPI ID: {{upi_id}}\n\nPlease complete your payment and share the transaction reference.\n\nThank you!\n{{gym_name}} 💪',
    TRUE
  ),
  (
    'meal_photo_request',
    'ironcore_meal_photo_request',
    'Meal Photo Request (Breakfast/Lunch/Dinner)',
    'utility',
    'personal',
    E'Hello {{name}}! 🍽️\n\nIt''s time for your {{meal_type}}.\nPlease reply to this message with a clear photo of your {{meal_type}} meal to log your diet.\n\nStay consistent! 💪\n- {{gym_name}}',
    TRUE
  ),
  (
    'missing_meal_reminder',
    'ironcore_missing_meal_reminder',
    'Missing Meal Photo Reminder',
    'utility',
    'personal',
    E'Hello {{name}}! You haven''t submitted your {{meal_type}} photo today. Please send it now. Stay consistent with your diet! 💪\n\n- {{gym_name}}',
    TRUE
  )
ON CONFLICT (template_key) DO NOTHING;

-- Auto-create profile when a new auth user signs up with role metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'phone',
    COALESCE(NEW.raw_user_meta_data->>'role', 'member')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
