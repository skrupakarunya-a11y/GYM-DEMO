import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getMemberById } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { computeMembershipStatus, normalizeWhatsAppNumber } from '@/lib/utils';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const member = await getMemberById(id);
  if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  if (user.role === 'member' && user.memberId !== id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  if (user.role === 'trainer' && member.assigned_trainer_id !== user.trainerId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json({ member });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const body = await request.json();

  // Members can only update their own contact/emergency fields
  if (user.role === 'member') {
    if (user.memberId !== id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const allowedFields = {
      phone: body.phone,
      whatsapp_number: body.whatsapp_number
        ? normalizeWhatsAppNumber(body.whatsapp_number)
        : undefined,
      emergency_contact_name: body.emergency_contact_name,
      emergency_contact_phone: body.emergency_contact_phone,
      whatsapp_opt_out: body.whatsapp_opt_out,
    };

    if (!isSupabaseConfigured()) {
      const db = getDemoDb();
      const idx = db.members.findIndex((m) => m.id === id);
      if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      db.members[idx] = {
        ...db.members[idx],
        ...Object.fromEntries(Object.entries(allowedFields).filter(([, v]) => v !== undefined)),
        updated_at: new Date().toISOString(),
      };
      return NextResponse.json({ ok: true, member: db.members[idx] });
    }

    const admin = createAdminSupabaseClient();
    const { data, error } = await admin
      .from('members')
      .update(Object.fromEntries(Object.entries(allowedFields).filter(([, v]) => v !== undefined)))
      .eq('id', id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, member: data });
  }

  if (user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const now = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const idx = db.members.findIndex((m) => m.id === id);
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    db.members[idx] = {
      ...db.members[idx],
      full_name: body.full_name ?? db.members[idx].full_name,
      phone: body.phone ?? db.members[idx].phone,
      whatsapp_number: body.whatsapp_number
        ? normalizeWhatsAppNumber(body.whatsapp_number)
        : db.members[idx].whatsapp_number,
      email: body.email !== undefined ? body.email : db.members[idx].email,
      age: body.age !== undefined ? body.age : db.members[idx].age,
      gender: body.gender !== undefined ? body.gender : db.members[idx].gender,
      training_type: body.training_type ?? db.members[idx].training_type,
      assigned_trainer_id:
        body.assigned_trainer_id !== undefined
          ? body.assigned_trainer_id || null
          : db.members[idx].assigned_trainer_id,
      diet_enabled:
        body.diet_enabled !== undefined
          ? body.diet_enabled
          : (body.training_type ?? db.members[idx].training_type) === 'personal',
      status: body.status ?? db.members[idx].status,
      emergency_contact_name:
        body.emergency_contact_name !== undefined
          ? body.emergency_contact_name
          : db.members[idx].emergency_contact_name,
      emergency_contact_phone:
        body.emergency_contact_phone !== undefined
          ? body.emergency_contact_phone
          : db.members[idx].emergency_contact_phone,
      notes: body.notes !== undefined ? body.notes : db.members[idx].notes,
      updated_at: now,
    };

    if (body.timing) {
      const tIdx = db.timings.findIndex((t) => t.member_id === id && t.is_active);
      if (tIdx >= 0) {
        db.timings[tIdx] = {
          ...db.timings[tIdx],
          start_time: body.timing.start_time,
          end_time: body.timing.end_time,
          batch_name: body.timing.batch_name,
          days_of_week: body.timing.days_of_week,
          updated_at: now,
        };
      } else {
        db.timings.push({
          id: `tim-${Date.now()}`,
          member_id: id,
          start_time: body.timing.start_time,
          end_time: body.timing.end_time,
          batch_name: body.timing.batch_name,
          days_of_week: body.timing.days_of_week,
          is_active: true,
          created_at: now,
          updated_at: now,
        });
      }
    }

    if (body.membership) {
      const mIdx = db.memberships.findIndex((ms) => ms.member_id === id);
      const nextStatus = computeMembershipStatus(
        body.membership.expiry_date,
        body.membership.payment_status
      );
      if (mIdx >= 0) {
        db.memberships[mIdx] = {
          ...db.memberships[mIdx],
          ...body.membership,
          membership_status: nextStatus,
          updated_at: now,
        };
      }
    }

    return NextResponse.json({ ok: true, member: db.members[idx] });
  }

  const admin = createAdminSupabaseClient();
  const updatePayload: Record<string, unknown> = {};
  const fields = [
    'full_name',
    'phone',
    'email',
    'age',
    'gender',
    'training_type',
    'assigned_trainer_id',
    'diet_enabled',
    'status',
    'whatsapp_opt_out',
    'emergency_contact_name',
    'emergency_contact_phone',
    'notes',
  ];
  for (const f of fields) {
    if (body[f] !== undefined) updatePayload[f] = body[f];
  }
  if (body.whatsapp_number) {
    updatePayload.whatsapp_number = normalizeWhatsAppNumber(body.whatsapp_number);
  }

  if (Object.keys(updatePayload).length > 0) {
    const { error } = await admin.from('members').update(updatePayload).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (body.timing) {
    await admin.from('gym_timings').update({ is_active: false }).eq('member_id', id);
    await admin.from('gym_timings').insert({
      member_id: id,
      start_time: body.timing.start_time,
      end_time: body.timing.end_time,
      batch_name: body.timing.batch_name,
      days_of_week: body.timing.days_of_week,
      is_active: true,
    });
  }

  if (body.membership) {
    const nextStatus = computeMembershipStatus(
      body.membership.expiry_date,
      body.membership.payment_status
    );
    await admin
      .from('memberships')
      .update({ ...body.membership, membership_status: nextStatus })
      .eq('member_id', id);
  }

  const updated = await getMemberById(id);
  return NextResponse.json({ ok: true, member: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    db.members = db.members.filter((m) => m.id !== id);
    return NextResponse.json({ ok: true });
  }

  const admin = createAdminSupabaseClient();
  const { error } = await admin.from('members').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
