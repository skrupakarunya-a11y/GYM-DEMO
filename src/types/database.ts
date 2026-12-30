export type UserRole = 'admin' | 'trainer' | 'member';
export type TrainingType = 'personal' | 'regular';
export type MemberStatus = 'active' | 'inactive' | 'suspended';
export type PaymentStatus = 'paid' | 'pending' | 'partial' | 'overdue';
export type PaymentVerificationStatus = 'verified' | 'pending' | 'rejected';
export type MembershipStatus = 'active' | 'expiring_soon' | 'expired' | 'payment_pending';
export type AttendanceStatus = 'present' | 'absent' | 'leave';
export type MealCategory = 'breakfast' | 'lunch' | 'dinner';
export type SubmissionStatus = 'submitted' | 'pending' | 'late' | 'missed';
export type PaymentMethod = 'upi' | 'cash' | 'card' | 'bank_transfer' | 'razorpay';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Trainer {
  id: string;
  profile_id: string | null;
  full_name: string;
  email: string | null;
  phone: string;
  specialization: string | null;
  experience_years: number | null;
  bio: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: string;
  profile_id: string | null;
  member_code: string;
  full_name: string;
  avatar_url: string | null;
  phone: string;
  whatsapp_number: string;
  email: string | null;
  age: number | null;
  gender: 'male' | 'female' | 'other' | null;
  joining_date: string;
  training_type: TrainingType;
  assigned_trainer_id: string | null;
  diet_enabled: boolean;
  whatsapp_opt_out: boolean;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  notes: string | null;
  status: MemberStatus;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  member_id: string;
  plan_name: string;
  duration_months: number;
  fee_amount: number;
  start_date: string;
  expiry_date: string;
  payment_status: PaymentStatus;
  membership_status: MembershipStatus;
  expiry_notified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MembershipPayment {
  id: string;
  member_id: string;
  membership_id: string | null;
  amount: number;
  payment_date: string;
  payment_method: PaymentMethod;
  transaction_reference: string | null;
  payment_status: PaymentVerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface GymTiming {
  id: string;
  member_id: string;
  start_time: string;
  end_time: string;
  batch_name: string;
  days_of_week: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AttendanceRecord {
  id: string;
  member_id: string;
  attendance_date: string;
  status: AttendanceStatus;
  marked_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DietPlan {
  id: string;
  member_id: string;
  trainer_id: string | null;
  title: string;
  goal: string | null;
  daily_calories_target: number | null;
  instructions: string | null;
  effective_from: string;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DietMeal {
  id: string;
  diet_plan_id: string;
  meal_category: MealCategory;
  meal_name: string;
  food_items: string[];
  quantity: string | null;
  calories: number | null;
  recommended_time: string;
  instructions: string | null;
  created_at: string;
  updated_at: string;
}

export interface MealSubmission {
  id: string;
  member_id: string;
  diet_plan_id: string | null;
  meal_category: MealCategory;
  submission_date: string;
  submitted_at: string | null;
  photo_url: string | null;
  source: 'whatsapp' | 'web' | 'system';
  status: SubmissionStatus;
  whatsapp_media_id: string | null;
  trainer_feedback: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppNotification {
  id: string;
  recipient_profile_id: string | null;
  recipient_role: UserRole;
  title: string;
  message: string;
  category: string;
  related_member_id: string | null;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppMessageLog {
  id: string;
  member_id: string | null;
  recipient_phone: string;
  direction: 'outbound' | 'inbound';
  message_type: 'template' | 'text' | 'image' | 'interactive';
  template_name: string | null;
  message_body: string | null;
  media_url: string | null;
  whatsapp_message_id: string | null;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed' | 'demo';
  retry_count: number;
  error_message: string | null;
  job_key: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppTemplate {
  id: string;
  template_key: string;
  meta_template_name: string;
  display_name: string;
  category: 'utility' | 'marketing' | 'authentication';
  training_scope: 'all' | 'personal' | 'regular';
  body_template: string;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
}

export interface AutomationSettings {
  id: string;
  daily_motivation_enabled: boolean;
  daily_motivation_time: string;
  expiry_reminder_enabled: boolean;
  expiry_reminder_days: number;
  breakfast_request_enabled: boolean;
  breakfast_request_time: string;
  lunch_request_enabled: boolean;
  lunch_request_time: string;
  dinner_request_enabled: boolean;
  dinner_request_time: string;
  missing_meal_reminder_enabled: boolean;
  missing_meal_grace_minutes: number;
  last_automation_run_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GymSettings {
  id: string;
  gym_name: string;
  tagline: string | null;
  timezone: string;
  default_monthly_fee: number;
  default_pt_fee: number;
  upi_id: string | null;
  upi_qr_url: string | null;
  razorpay_enabled: boolean;
  support_phone: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface MemberWithDetails extends Member {
  trainer?: Trainer | null;
  membership?: Membership | null;
  timing?: GymTiming | null;
}

export interface DietPlanWithMeals extends DietPlan {
  meals: DietMeal[];
  member?: Member | null;
  trainer?: Trainer | null;
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string | null;
  trainerId?: string | null;
  memberId?: string | null;
  isDemo: boolean;
}
