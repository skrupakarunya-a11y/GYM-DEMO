import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getDemoDb } from '@/lib/demo-store';
import { computeMembershipStatus, daysUntil, getTodayIST } from '@/lib/utils';
import type {
  AppNotification,
  AttendanceRecord,
  AutomationSettings,
  DietMeal,
  DietPlanWithMeals,
  GymSettings,
  GymTiming,
  MealSubmission,
  Member,
  MemberWithDetails,
  Membership,
  MembershipPayment,
  Trainer,
  WhatsAppMessageLog,
  WhatsAppTemplate,
} from '@/types/database';

export async function getGymSettings(): Promise<GymSettings> {
  if (!isSupabaseConfigured()) {
    return getDemoDb().gymSettings;
  }
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from('gym_settings').select('*').limit(1).maybeSingle();
  return (
    data ?? {
      id: 'default',
      gym_name: 'TEAM MUSCLE FITNESS',
      tagline: 'Transform Your Body. Master Your Lifestyle.',
      timezone: 'Asia/Kolkata',
      default_monthly_fee: 1500,
      default_pt_fee: 5000,
      upi_id: 'teammuscle@upi',
      upi_qr_url: null,
      razorpay_enabled: false,
      support_phone: '077025 53859',
      address: 'Vegetable Market, Opposite Al Ridaan Hotel, Anjaiah Nagar, Bowenpally, Hyderabad, Secunderabad, Telangana 500009',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  );
}

export async function getAutomationSettings(): Promise<AutomationSettings> {
  if (!isSupabaseConfigured()) {
    return getDemoDb().automationSettings;
  }
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from('automation_settings').select('*').limit(1).maybeSingle();
  return (
    data ?? {
      id: 'default',
      daily_motivation_enabled: true,
      daily_motivation_time: '06:00:00',
      expiry_reminder_enabled: true,
      expiry_reminder_days: 3,
      breakfast_request_enabled: true,
      breakfast_request_time: '08:30:00',
      lunch_request_enabled: true,
      lunch_request_time: '13:30:00',
      dinner_request_enabled: true,
      dinner_request_time: '20:30:00',
      missing_meal_reminder_enabled: true,
      missing_meal_grace_minutes: 90,
      last_automation_run_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  );
}

export async function getTrainers(): Promise<Trainer[]> {
  if (!isSupabaseConfigured()) {
    return getDemoDb().trainers;
  }
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from('trainers').select('*').order('full_name');
  return (data as Trainer[]) ?? [];
}

export async function getMembersWithDetails(options?: {
  trainerId?: string | null;
  memberId?: string | null;
}): Promise<MemberWithDetails[]> {
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    let list = db.members;
    if (options?.trainerId) {
      list = list.filter((m) => m.assigned_trainer_id === options.trainerId);
    }
    if (options?.memberId) {
      list = list.filter((m) => m.id === options.memberId);
    }

    return list.map((m) => {
      const trainer = db.trainers.find((t) => t.id === m.assigned_trainer_id) ?? null;
      const membership =
        db.memberships
          .filter((ms) => ms.member_id === m.id)
          .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
      const timing = db.timings.find((t) => t.member_id === m.id && t.is_active) ?? null;
      return {
        ...m,
        trainer,
        membership: membership
          ? {
              ...membership,
              membership_status: computeMembershipStatus(
                membership.expiry_date,
                membership.payment_status
              ),
            }
          : null,
        timing,
      };
    });
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase.from('members').select('*').order('created_at', { ascending: false });
  if (options?.trainerId) {
    query = query.eq('assigned_trainer_id', options.trainerId);
  }
  if (options?.memberId) {
    query = query.eq('id', options.memberId);
  }

  const { data: members } = await query;
  if (!members || members.length === 0) return [];

  const memberIds = members.map((m: Member) => m.id);
  const [{ data: trainers }, { data: memberships }, { data: timings }] = await Promise.all([
    supabase.from('trainers').select('*'),
    supabase
      .from('memberships')
      .select('*')
      .in('member_id', memberIds)
      .order('created_at', { ascending: false }),
    supabase.from('gym_timings').select('*').in('member_id', memberIds).eq('is_active', true),
  ]);

  return (members as Member[]).map((m) => {
    const trainer = (trainers as Trainer[] | null)?.find((t) => t.id === m.assigned_trainer_id) ?? null;
    const membership =
      (memberships as Membership[] | null)?.find((ms) => ms.member_id === m.id) ?? null;
    const timing = (timings as GymTiming[] | null)?.find((t) => t.member_id === m.id) ?? null;
    return {
      ...m,
      trainer,
      membership: membership
        ? {
            ...membership,
            membership_status: computeMembershipStatus(
              membership.expiry_date,
              membership.payment_status
            ),
          }
        : null,
      timing,
    };
  });
}

export async function getMemberById(id: string): Promise<MemberWithDetails | null> {
  const list = await getMembersWithDetails({ memberId: id });
  return list[0] ?? null;
}

export async function getAttendanceByDate(dateStr?: string): Promise<AttendanceRecord[]> {
  const targetDate = dateStr || getTodayIST();
  if (!isSupabaseConfigured()) {
    return getDemoDb().attendance.filter((a) => a.attendance_date === targetDate);
  }
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from('attendance')
    .select('*')
    .eq('attendance_date', targetDate);
  return (data as AttendanceRecord[]) ?? [];
}

export async function getAllAttendance(): Promise<AttendanceRecord[]> {
  if (!isSupabaseConfigured()) {
    return getDemoDb().attendance;
  }
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from('attendance')
    .select('*')
    .order('attendance_date', { ascending: false })
    .limit(500);
  return (data as AttendanceRecord[]) ?? [];
}

export async function getDietPlansWithMeals(options?: {
  memberId?: string | null;
  trainerId?: string | null;
}): Promise<DietPlanWithMeals[]> {
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    let plans = db.dietPlans;
    if (options?.memberId) {
      plans = plans.filter((p) => p.member_id === options.memberId);
    }
    if (options?.trainerId) {
      const assignedMemberIds = new Set(
        db.members.filter((m) => m.assigned_trainer_id === options.trainerId).map((m) => m.id)
      );
      plans = plans.filter((p) => assignedMemberIds.has(p.member_id));
    }
    return plans.map((p) => ({
      ...p,
      meals: db.dietMeals.filter((dm) => dm.diet_plan_id === p.id),
      member: db.members.find((m) => m.id === p.member_id) ?? null,
      trainer: db.trainers.find((t) => t.id === p.trainer_id) ?? null,
    }));
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase.from('diet_plans').select('*').order('created_at', { ascending: false });
  if (options?.memberId) query = query.eq('member_id', options.memberId);
  if (options?.trainerId) query = query.eq('trainer_id', options.trainerId);

  const { data: plans } = await query;
  if (!plans || plans.length === 0) return [];

  const planIds = plans.map((p) => p.id);
  const [{ data: meals }, { data: members }, { data: trainers }] = await Promise.all([
    supabase.from('diet_meals').select('*').in('diet_plan_id', planIds),
    supabase.from('members').select('*'),
    supabase.from('trainers').select('*'),
  ]);

  return plans.map((p) => ({
    ...p,
    meals: ((meals as DietMeal[] | null) ?? []).filter((m) => m.diet_plan_id === p.id),
    member: ((members as Member[] | null) ?? []).find((m) => m.id === p.member_id) ?? null,
    trainer: ((trainers as Trainer[] | null) ?? []).find((t) => t.id === p.trainer_id) ?? null,
  }));
}

export async function getMealSubmissions(options?: {
  memberId?: string | null;
  trainerId?: string | null;
  date?: string | null;
}): Promise<(MealSubmission & { member?: Member | null })[]> {
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    let subs = db.mealSubmissions;
    if (options?.memberId) subs = subs.filter((s) => s.member_id === options.memberId);
    if (options?.date) subs = subs.filter((s) => s.submission_date === options.date);
    if (options?.trainerId) {
      const assignedIds = new Set(
        db.members.filter((m) => m.assigned_trainer_id === options.trainerId).map((m) => m.id)
      );
      subs = subs.filter((s) => assignedIds.has(s.member_id));
    }
    return subs
      .slice()
      .sort((a, b) => b.submission_date.localeCompare(a.submission_date))
      .map((s) => ({
        ...s,
        member: db.members.find((m) => m.id === s.member_id) ?? null,
      }));
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('meal_submissions')
    .select('*')
    .order('submission_date', { ascending: false })
    .limit(300);

  if (options?.memberId) query = query.eq('member_id', options.memberId);
  if (options?.date) query = query.eq('submission_date', options.date);

  const { data: subs } = await query;
  const { data: members } = await supabase.from('members').select('*');
  const memberList = (members as Member[] | null) ?? [];

  let result = ((subs as MealSubmission[] | null) ?? []).map((s) => ({
    ...s,
    member: memberList.find((m) => m.id === s.member_id) ?? null,
  }));

  if (options?.trainerId) {
    result = result.filter((s) => s.member?.assigned_trainer_id === options.trainerId);
  }
  return result;
}

export async function getPayments(memberId?: string | null): Promise<(MembershipPayment & { member?: Member | null })[]> {
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    let list = db.payments;
    if (memberId) list = list.filter((p) => p.member_id === memberId);
    return list
      .slice()
      .sort((a, b) => b.payment_date.localeCompare(a.payment_date))
      .map((p) => ({
        ...p,
        member: db.members.find((m) => m.id === p.member_id) ?? null,
      }));
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from('membership_payments')
    .select('*')
    .order('payment_date', { ascending: false })
    .limit(300);
  if (memberId) query = query.eq('member_id', memberId);

  const [{ data: payments }, { data: members }] = await Promise.all([
    query,
    supabase.from('members').select('*'),
  ]);

  const memberList = (members as Member[] | null) ?? [];
  return ((payments as MembershipPayment[] | null) ?? []).map((p) => ({
    ...p,
    member: memberList.find((m) => m.id === p.member_id) ?? null,
  }));
}

export async function getNotifications(options: {
  role: 'admin' | 'trainer' | 'member';
  profileId?: string | null;
}): Promise<AppNotification[]> {
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    return db.notifications
      .filter((n) => {
        if (options.role === 'admin') return n.recipient_role === 'admin';
        return (
          n.recipient_role === options.role &&
          (!n.recipient_profile_id || n.recipient_profile_id === options.profileId)
        );
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  return (data as AppNotification[]) ?? [];
}

export async function getWhatsAppLogs(): Promise<WhatsAppMessageLog[]> {
  if (!isSupabaseConfigured()) {
    return getDemoDb().whatsappLogs;
  }
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from('whatsapp_message_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  return (data as WhatsAppMessageLog[]) ?? [];
}

export async function getWhatsAppTemplates(): Promise<WhatsAppTemplate[]> {
  if (!isSupabaseConfigured()) {
    return getDemoDb().whatsappTemplates;
  }
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from('whatsapp_templates').select('*').order('display_name');
  return (data as WhatsAppTemplate[]) ?? [];
}

export async function getAdminDashboardSummary() {
  const today = getTodayIST();
  const [members, attendanceToday, payments, submissionsToday, notifications] = await Promise.all([
    getMembersWithDetails(),
    getAttendanceByDate(today),
    getPayments(),
    getMealSubmissions({ date: today }),
    getNotifications({ role: 'admin' }),
  ]);

  const totalMembers = members.length;
  const activeMembers = members.filter(
    (m) => m.status === 'active' && m.membership?.membership_status !== 'expired'
  ).length;
  const personalTrainingMembers = members.filter((m) => m.training_type === 'personal').length;
  const regularTrainingMembers = members.filter((m) => m.training_type === 'regular').length;
  const expiredMembers = members.filter((m) => m.membership?.membership_status === 'expired').length;
  const expiringWithin3Days = members.filter((m) => {
    if (!m.membership) return false;
    const d = daysUntil(m.membership.expiry_date);
    return d >= 0 && d <= 3;
  });

  const todayPresentCount = attendanceToday.filter((a) => a.status === 'present').length;
  const pendingPaymentsCount = payments.filter((p) => p.payment_status === 'pending').length;
  const pendingDietPhotosCount = submissionsToday.filter(
    (s) => s.status === 'pending' || s.status === 'missed'
  ).length;

  const currentMonthPrefix = today.slice(0, 7);
  const monthlyNewMembers = members.filter((m) =>
    m.joining_date.startsWith(currentMonthPrefix)
  ).length;

  // Build monthly revenue & membership growth charts from real records
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueByMonth = new Map<string, number>();
  payments
    .filter((p) => p.payment_status === 'verified')
    .forEach((p) => {
      const d = new Date(p.payment_date);
      const label = `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
      revenueByMonth.set(label, (revenueByMonth.get(label) ?? 0) + Number(p.amount));
    });

  const growthByMonth = new Map<string, { personal: number; regular: number }>();
  members.forEach((m) => {
    const d = new Date(m.joining_date);
    const label = `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
    const prev = growthByMonth.get(label) ?? { personal: 0, regular: 0 };
    if (m.training_type === 'personal') prev.personal += 1;
    else prev.regular += 1;
    growthByMonth.set(label, prev);
  });

  const revenueChart = Array.from(revenueByMonth.entries()).map(([month, revenue]) => ({
    month,
    revenue,
  }));

  const growthChart = Array.from(growthByMonth.entries()).map(([month, counts]) => ({
    month,
    personal: counts.personal,
    regular: counts.regular,
    total: counts.personal + counts.regular,
  }));

  return {
    stats: {
      totalMembers,
      activeMembers,
      personalTrainingMembers,
      regularTrainingMembers,
      expiredMembers,
      expiringWithin3DaysCount: expiringWithin3Days.length,
      todayAttendanceCount: todayPresentCount,
      pendingPaymentsCount,
      pendingDietPhotosCount,
      monthlyNewMembers,
    },
    recentRegistrations: members.slice(0, 5),
    recentlyExpired: members.filter((m) => m.membership?.membership_status === 'expired').slice(0, 5),
    upcomingExpiries: expiringWithin3Days.slice(0, 5),
    recentSubmissions: submissionsToday.slice(0, 6),
    recentPayments: payments.slice(0, 5),
    recentNotifications: notifications.slice(0, 5),
    revenueChart,
    growthChart,
  };
}
