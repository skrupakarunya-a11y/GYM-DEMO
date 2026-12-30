import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getMealSubmissions } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { getTodayIST } from '@/lib/utils';

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');

  if (user.role === 'member') {
    const submissions = await getMealSubmissions({ memberId: user.memberId, date });
    return NextResponse.json({ submissions });
  }
  if (user.role === 'trainer') {
    const submissions = await getMealSubmissions({ trainerId: user.trainerId, date });
    return NextResponse.json({ submissions });
  }
  const submissions = await getMealSubmissions({ date });
  return NextResponse.json({ submissions });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await request.formData();
  const mealCategory = formData.get('meal_category') as 'breakfast' | 'lunch' | 'dinner';
  const file = formData.get('photo') as File | null;
  const requestedMemberId = formData.get('member_id') as string | null;

  const memberId = user.role === 'member' ? user.memberId : requestedMemberId;
  if (!memberId || !['breakfast', 'lunch', 'dinner'].includes(mealCategory)) {
    return NextResponse.json({ error: 'Invalid member or meal category' }, { status: 400 });
  }
  if (!file || file.size === 0) {
    return NextResponse.json({ error: 'Meal photo file is required' }, { status: 400 });
  }

  const today = getTodayIST();
  const now = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const dataUrl = `data:${file.type || 'image/jpeg'};base64,${base64}`;

    const db = getDemoDb();
    const existingIdx = db.mealSubmissions.findIndex(
      (s) =>
        s.member_id === memberId &&
        s.submission_date === today &&
        s.meal_category === mealCategory
    );

    const record = {
      id: existingIdx >= 0 ? db.mealSubmissions[existingIdx].id : `sub-${Date.now()}`,
      member_id: memberId,
      diet_plan_id: db.dietPlans.find((p) => p.member_id === memberId && p.is_active)?.id ?? null,
      meal_category: mealCategory,
      submission_date: today,
      submitted_at: now,
      photo_url: dataUrl,
      source: 'web' as const,
      status: 'submitted' as const,
      whatsapp_media_id: null,
      trainer_feedback: null,
      reviewed_by: null,
      reviewed_at: null,
      created_at: existingIdx >= 0 ? db.mealSubmissions[existingIdx].created_at : now,
      updated_at: now,
    };

    if (existingIdx >= 0) db.mealSubmissions[existingIdx] = record;
    else db.mealSubmissions.unshift(record);

    const member = db.members.find((m) => m.id === memberId);
    if (member?.assigned_trainer_id) {
      const trainer = db.trainers.find((t) => t.id === member.assigned_trainer_id);
      if (trainer?.profile_id) {
        db.notifications.unshift({
          id: `not-${Date.now()}`,
          recipient_profile_id: trainer.profile_id,
          recipient_role: 'trainer',
          title: 'New Diet Photo Submitted',
          message: `${member.full_name} submitted their ${mealCategory} photo via portal.`,
          category: 'new_diet_submission',
          related_member_id: member.id,
          is_read: false,
          created_at: now,
          updated_at: now,
        });
      }
    }

    return NextResponse.json({ ok: true, submission: record }, { status: 201 });
  }

  const admin = createAdminSupabaseClient();
  const ext = file.name.split('.').pop() || 'jpg';
  const filePath = `${memberId}/${today}/${mealCategory}-${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadErr } = await admin.storage
    .from('meal-photos')
    .upload(filePath, buffer, { contentType: file.type || 'image/jpeg', upsert: true });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  const { data: publicUrlData } = admin.storage.from('meal-photos').getPublicUrl(filePath);
  const { data: activePlan } = await admin
    .from('diet_plans')
    .select('id')
    .eq('member_id', memberId)
    .eq('is_active', true)
    .maybeSingle();

  const { data: record, error: dbErr } = await admin
    .from('meal_submissions')
    .upsert(
      {
        member_id: memberId,
        diet_plan_id: activePlan?.id ?? null,
        meal_category: mealCategory,
        submission_date: today,
        submitted_at: now,
        photo_url: publicUrlData.publicUrl,
        source: 'web',
        status: 'submitted',
      },
      { onConflict: 'member_id,submission_date,meal_category' }
    )
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
  return NextResponse.json({ ok: true, submission: record }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== 'admin' && user.role !== 'trainer')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id, trainer_feedback, status } = await request.json();
  if (!id) return NextResponse.json({ error: 'Submission ID required' }, { status: 400 });

  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const idx = db.mealSubmissions.findIndex((s) => s.id === id);
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    db.mealSubmissions[idx] = {
      ...db.mealSubmissions[idx],
      trainer_feedback: trainer_feedback ?? db.mealSubmissions[idx].trainer_feedback,
      status: status ?? db.mealSubmissions[idx].status,
      reviewed_by: user.id,
      reviewed_at: now,
      updated_at: now,
    };
    return NextResponse.json({ ok: true, submission: db.mealSubmissions[idx] });
  }

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from('meal_submissions')
    .update({
      trainer_feedback,
      ...(status ? { status } : {}),
      reviewed_by: user.id,
      reviewed_at: now,
    })
    .eq('id', id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, submission: data });
}
