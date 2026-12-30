import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getTrainers } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const trainers = await getTrainers();
  return NextResponse.json({ trainers });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = await request.json();
  if (!body.full_name || !body.phone) {
    return NextResponse.json({ error: 'Full name and phone are required' }, { status: 400 });
  }

  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const trainer = {
      id: `trn-${Date.now()}`,
      profile_id: null,
      full_name: body.full_name,
      email: body.email || null,
      phone: body.phone,
      specialization: body.specialization || 'Strength & Conditioning',
      experience_years: Number(body.experience_years) || 2,
      bio: body.bio || null,
      avatar_url: null,
      is_active: true,
      created_at: now,
      updated_at: now,
    };
    db.trainers.push(trainer);
    return NextResponse.json({ ok: true, trainer }, { status: 201 });
  }

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from('trainers')
    .insert({
      full_name: body.full_name,
      email: body.email || null,
      phone: body.phone,
      specialization: body.specialization || 'Strength & Conditioning',
      experience_years: Number(body.experience_years) || 2,
      bio: body.bio || null,
      is_active: true,
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, trainer: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: 'Trainer ID required' }, { status: 400 });

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const idx = db.trainers.findIndex((t) => t.id === body.id);
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    db.trainers[idx] = { ...db.trainers[idx], ...body, updated_at: new Date().toISOString() };
    return NextResponse.json({ ok: true, trainer: db.trainers[idx] });
  }

  const admin = createAdminSupabaseClient();
  const { id, ...rest } = body;
  const { data, error } = await admin.from('trainers').update(rest).eq('id', id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, trainer: data });
}
