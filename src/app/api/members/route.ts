import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth';
import { getMembersWithDetails } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { computeMembershipStatus, getTodayIST, normalizeWhatsAppNumber } from '@/lib/utils';

const createMemberSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().min(8),
  whatsapp_number: z.string().min(8),
  email: z.string().email().optional().or(z.literal('')),
  age: z.coerce.number().int().min(10).max(110).optional().nullable(),
  gender: z.enum(['male', 'female', 'other']).optional().nullable(),
  joining_date: z.string().optional(),
  training_type: z.enum(['personal', 'regular']),
  assigned_trainer_id: z.string().optional().nullable(),
  whatsapp_opt_out: z.boolean().optional(),
  emergency_contact_name: z.string().optional().nullable(),
  emergency_contact_phone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  // Timing
  start_time: z.string().default('06:00'),
  end_time: z.string().default('07:00'),
  batch_name: z.string().default('Morning Batch'),
  days_of_week: z.array(z.string()).default(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']),
  // Membership
  plan_name: z.string().default('Monthly Membership'),
  duration_months: z.coerce.number().int().min(1).max(36).default(1),
  fee_amount: z.coerce.number().min(0),
  payment_status: z.enum(['paid', 'pending', 'partial', 'overdue']).default('pending'),
  start_date: z.string(),
  expiry_date: z.string(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (user.role === 'admin') {
    const data = await getMembersWithDetails();
    return NextResponse.json({ members: data });
  }
  if (user.role === 'trainer') {
    const data = await getMembersWithDetails({ trainerId: user.trainerId });
    return NextResponse.json({ members: data });
  }
  const data = await getMembersWithDetails({ memberId: user.memberId });
  return NextResponse.json({ members: data });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const now = new Date().toISOString();
  const joiningDate = input.joining_date || getTodayIST();
  const dietEnabled = input.training_type === 'personal';
  const normalizedWa = normalizeWhatsAppNumber(input.whatsapp_number);
  const membershipStatus = computeMembershipStatus(input.expiry_date, input.payment_status);

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const id = `mem-${Date.now()}`;
    const nextNum = 1001 + db.members.length;
    const newMember = {
      id,
      profile_id: null,
      member_code: `ICF-${nextNum}`,
      full_name: input.full_name,
      avatar_url: null,
      phone: input.phone,
      whatsapp_number: normalizedWa,
      email: input.email || null,
      age: input.age ?? null,
      gender: input.gender ?? null,
      joining_date: joiningDate,
      training_type: input.training_type,
      assigned_trainer_id: input.assigned_trainer_id || null,
      diet_enabled: dietEnabled,
      whatsapp_opt_out: Boolean(input.whatsapp_opt_out),
      emergency_contact_name: input.emergency_contact_name || null,
      emergency_contact_phone: input.emergency_contact_phone || null,
      notes: input.notes || null,
      status: 'active' as const,
      created_at: now,
      updated_at: now,
    };

    db.members.unshift(newMember);
    db.memberships.unshift({
      id: `msp-${Date.now()}`,
      member_id: id,
      plan_name: input.plan_name,
      duration_months: input.duration_months,
      fee_amount: input.fee_amount,
      start_date: input.start_date,
      expiry_date: input.expiry_date,
      payment_status: input.payment_status,
      membership_status: membershipStatus,
      expiry_notified_at: null,
      created_at: now,
      updated_at: now,
    });
    db.timings.unshift({
      id: `tim-${Date.now()}`,
      member_id: id,
      start_time: input.start_time.length === 5 ? `${input.start_time}:00` : input.start_time,
      end_time: input.end_time.length === 5 ? `${input.end_time}:00` : input.end_time,
      batch_name: input.batch_name,
      days_of_week: input.days_of_week,
      is_active: true,
      created_at: now,
      updated_at: now,
    });

    db.notifications.unshift({
      id: `not-${Date.now()}`,
      recipient_profile_id: null,
      recipient_role: 'admin',
      title: 'New Member Registered',
      message: `${input.full_name} (${newMember.member_code}) joined ${input.training_type} training.`,
      category: 'new_member',
      related_member_id: id,
      is_read: false,
      created_at: now,
      updated_at: now,
    });

    return NextResponse.json({ ok: true, member: newMember }, { status: 201 });
  }

  const admin = createAdminSupabaseClient();
  const { data: member, error: memberErr } = await admin
    .from('members')
    .insert({
      full_name: input.full_name,
      phone: input.phone,
      whatsapp_number: normalizedWa,
      email: input.email || null,
      age: input.age ?? null,
      gender: input.gender ?? null,
      joining_date: joiningDate,
      training_type: input.training_type,
      assigned_trainer_id: input.assigned_trainer_id || null,
      diet_enabled: dietEnabled,
      whatsapp_opt_out: Boolean(input.whatsapp_opt_out),
      emergency_contact_name: input.emergency_contact_name || null,
      emergency_contact_phone: input.emergency_contact_phone || null,
      notes: input.notes || null,
    })
    .select()
    .single();

  if (memberErr || !member) {
    return NextResponse.json({ error: memberErr?.message || 'Insert failed' }, { status: 500 });
  }

  await Promise.all([
    admin.from('memberships').insert({
      member_id: member.id,
      plan_name: input.plan_name,
      duration_months: input.duration_months,
      fee_amount: input.fee_amount,
      start_date: input.start_date,
      expiry_date: input.expiry_date,
      payment_status: input.payment_status,
      membership_status: membershipStatus,
    }),
    admin.from('gym_timings').insert({
      member_id: member.id,
      start_time: input.start_time.length === 5 ? `${input.start_time}:00` : input.start_time,
      end_time: input.end_time.length === 5 ? `${input.end_time}:00` : input.end_time,
      batch_name: input.batch_name,
      days_of_week: input.days_of_week,
      is_active: true,
    }),
    admin.from('notifications').insert({
      recipient_role: 'admin',
      title: 'New Member Registered',
      message: `${input.full_name} (${member.member_code}) joined ${input.training_type} training.`,
      category: 'new_member',
      related_member_id: member.id,
    }),
    admin.from('audit_logs').insert({
      actor_profile_id: user.id,
      action: 'create_member',
      entity_type: 'member',
      entity_id: member.id,
      details: { member_code: member.member_code, training_type: input.training_type },
    }),
  ]);

  return NextResponse.json({ ok: true, member }, { status: 201 });
}
