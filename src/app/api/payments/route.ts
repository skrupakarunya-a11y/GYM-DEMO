import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getPayments } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { computeMembershipStatus, getTodayIST } from '@/lib/utils';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role === 'member') {
    const payments = await getPayments(user.memberId);
    return NextResponse.json({ payments });
  }
  const payments = await getPayments();
  return NextResponse.json({ payments });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const memberId = user.role === 'member' ? user.memberId : body.member_id;
  if (!memberId || !body.amount) {
    return NextResponse.json({ error: 'Member and amount are required' }, { status: 400 });
  }

  // IMPORTANT: Member-submitted UPI references ALWAYS start as 'pending' — never auto-activated!
  const isAdminVerified = user.role === 'admin' && body.verify_immediately === true;
  const now = new Date().toISOString();
  const paymentDate = body.payment_date || getTodayIST();

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const membership = db.memberships.find((ms) => ms.member_id === memberId) ?? null;
    const payment = {
      id: `pay-${Date.now()}`,
      member_id: memberId,
      membership_id: membership?.id ?? null,
      amount: Number(body.amount),
      payment_date: paymentDate,
      payment_method: body.payment_method || 'upi',
      transaction_reference: body.transaction_reference || null,
      payment_status: isAdminVerified ? ('verified' as const) : ('pending' as const),
      verified_by: isAdminVerified ? user.id : null,
      verified_at: isAdminVerified ? now : null,
      notes: body.notes || null,
      created_at: now,
      updated_at: now,
    };
    db.payments.unshift(payment);

    if (isAdminVerified && membership) {
      membership.payment_status = 'paid';
      membership.membership_status = computeMembershipStatus(membership.expiry_date, 'paid');
      membership.updated_at = now;
    }

    const member = db.members.find((m) => m.id === memberId);
    db.notifications.unshift({
      id: `not-${Date.now()}`,
      recipient_profile_id: null,
      recipient_role: 'admin',
      title: isAdminVerified ? 'Payment Recorded' : 'Payment Verification Needed',
      message: `${member?.full_name || 'Member'} submitted ₹${body.amount} (${body.payment_method || 'upi'}).`,
      category: 'payment_received',
      related_member_id: memberId,
      is_read: false,
      created_at: now,
      updated_at: now,
    });

    return NextResponse.json({ ok: true, payment }, { status: 201 });
  }

  const admin = createAdminSupabaseClient();
  const { data: membership } = await admin
    .from('memberships')
    .select('id, expiry_date')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: payment, error } = await admin
    .from('membership_payments')
    .insert({
      member_id: memberId,
      membership_id: membership?.id ?? null,
      amount: Number(body.amount),
      payment_date: paymentDate,
      payment_method: body.payment_method || 'upi',
      transaction_reference: body.transaction_reference || null,
      payment_status: isAdminVerified ? 'verified' : 'pending',
      verified_by: isAdminVerified ? user.id : null,
      verified_at: isAdminVerified ? now : null,
      notes: body.notes || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (isAdminVerified && membership) {
    await admin
      .from('memberships')
      .update({
        payment_status: 'paid',
        membership_status: computeMembershipStatus(membership.expiry_date, 'paid'),
      })
      .eq('id', membership.id);
  }

  return NextResponse.json({ ok: true, payment }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Only admins can verify payments' }, { status: 403 });
  }

  const { id, action, extend_days } = await request.json();
  if (!id || !['verify', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'Invalid verification request' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const nextStatus = action === 'verify' ? 'verified' : 'rejected';

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const payment = db.payments.find((p) => p.id === id);
    if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });

    payment.payment_status = nextStatus;
    payment.verified_by = user.id;
    payment.verified_at = now;
    payment.updated_at = now;

    if (action === 'verify') {
      const ms = db.memberships.find((m) => m.member_id === payment.member_id);
      if (ms) {
        if (extend_days && Number(extend_days) > 0) {
          const base = new Date(`${ms.expiry_date}T00:00:00+05:30`);
          const todayDate = new Date(`${getTodayIST()}T00:00:00+05:30`);
          const start = base > todayDate ? base : todayDate;
          start.setDate(start.getDate() + Number(extend_days));
          ms.expiry_date = start.toISOString().slice(0, 10);
        }
        ms.payment_status = 'paid';
        ms.membership_status = computeMembershipStatus(ms.expiry_date, 'paid');
        ms.updated_at = now;
      }
      const member = db.members.find((m) => m.id === payment.member_id);
      db.notifications.unshift({
        id: `not-${Date.now()}`,
        recipient_profile_id: member?.profile_id ?? null,
        recipient_role: 'member',
        title: 'Payment Confirmed',
        message: `Your payment of ₹${payment.amount} has been verified.`,
        category: 'payment_confirmed',
        related_member_id: payment.member_id,
        is_read: false,
        created_at: now,
        updated_at: now,
      });
    }

    return NextResponse.json({ ok: true, payment });
  }

  const admin = createAdminSupabaseClient();
  const { data: payment, error } = await admin
    .from('membership_payments')
    .update({ payment_status: nextStatus, verified_by: user.id, verified_at: now })
    .eq('id', id)
    .select()
    .single();

  if (error || !payment) {
    return NextResponse.json({ error: error?.message || 'Update failed' }, { status: 500 });
  }

  if (action === 'verify' && payment.membership_id) {
    const { data: ms } = await admin
      .from('memberships')
      .select('*')
      .eq('id', payment.membership_id)
      .single();
    if (ms) {
      let nextExpiry = ms.expiry_date;
      if (extend_days && Number(extend_days) > 0) {
        const base = new Date(`${ms.expiry_date}T00:00:00+05:30`);
        const todayDate = new Date(`${getTodayIST()}T00:00:00+05:30`);
        const start = base > todayDate ? base : todayDate;
        start.setDate(start.getDate() + Number(extend_days));
        nextExpiry = start.toISOString().slice(0, 10);
      }
      await admin
        .from('memberships')
        .update({
          expiry_date: nextExpiry,
          payment_status: 'paid',
          membership_status: computeMembershipStatus(nextExpiry, 'paid'),
        })
        .eq('id', ms.id);
    }
  }

  return NextResponse.json({ ok: true, payment });
}
