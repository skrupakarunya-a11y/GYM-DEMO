import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getAttendanceByDate } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { getTodayIST } from '@/lib/utils';

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || getTodayIST();
  const records = await getAttendanceByDate(date);
  return NextResponse.json({ attendance: records });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== 'admin' && user.role !== 'trainer')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { member_id, attendance_date, status, notes } = await request.json();
  if (!member_id || !['present', 'absent', 'leave'].includes(status)) {
    return NextResponse.json({ error: 'Invalid attendance payload' }, { status: 400 });
  }
  const date = attendance_date || getTodayIST();
  const now = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const idx = db.attendance.findIndex(
      (a) => a.member_id === member_id && a.attendance_date === date
    );
    if (idx >= 0) {
      db.attendance[idx] = {
        ...db.attendance[idx],
        status,
        notes: notes ?? db.attendance[idx].notes,
        marked_by: user.id,
        updated_at: now,
      };
      return NextResponse.json({ ok: true, record: db.attendance[idx] });
    }
    const record = {
      id: `att-${Date.now()}`,
      member_id,
      attendance_date: date,
      status,
      marked_by: user.id,
      notes: notes || null,
      created_at: now,
      updated_at: now,
    };
    db.attendance.push(record);
    return NextResponse.json({ ok: true, record });
  }

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from('attendance')
    .upsert(
      {
        member_id,
        attendance_date: date,
        status,
        marked_by: user.id,
        notes: notes || null,
      },
      { onConflict: 'member_id,attendance_date' }
    )
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, record: data });
}
