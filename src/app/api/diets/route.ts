import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDietPlansWithMeals } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { getTodayIST } from '@/lib/utils';

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get('member_id');

  if (user.role === 'member') {
    const plans = await getDietPlansWithMeals({ memberId: user.memberId });
    return NextResponse.json({ plans });
  }
  if (user.role === 'trainer') {
    const plans = await getDietPlansWithMeals({ trainerId: user.trainerId, memberId });
    return NextResponse.json({ plans });
  }
  const plans = await getDietPlansWithMeals({ memberId });
  return NextResponse.json({ plans });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== 'admin' && user.role !== 'trainer')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const { member_id, title, goal, daily_calories_target, instructions, meals } = body;

  if (!member_id || !title || !Array.isArray(meals) || meals.length === 0) {
    return NextResponse.json(
      { error: 'Member, plan title, and at least one meal are required.' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const effectiveFrom = getTodayIST();

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    const member = db.members.find((m) => m.id === member_id);
    if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    if (user.role === 'trainer' && member.assigned_trainer_id !== user.trainerId) {
      return NextResponse.json({ error: 'You can only manage assigned members.' }, { status: 403 });
    }

    // Deactivate previous plans to maintain history
    db.dietPlans = db.dietPlans.map((p) =>
      p.member_id === member_id ? { ...p, is_active: false, updated_at: now } : p
    );

    const planId = `dp-${Date.now()}`;
    const newPlan = {
      id: planId,
      member_id,
      trainer_id: member.assigned_trainer_id ?? user.trainerId ?? null,
      title,
      goal: goal || null,
      daily_calories_target: daily_calories_target ? Number(daily_calories_target) : null,
      instructions: instructions || null,
      effective_from: effectiveFrom,
      is_active: true,
      created_by: user.id,
      created_at: now,
      updated_at: now,
    };
    db.dietPlans.unshift(newPlan);

    for (const meal of meals) {
      db.dietMeals.push({
        id: `dm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        diet_plan_id: planId,
        meal_category: meal.meal_category,
        meal_name: meal.meal_name,
        food_items: Array.isArray(meal.food_items) ? meal.food_items : [],
        quantity: meal.quantity || null,
        calories: meal.calories ? Number(meal.calories) : null,
        recommended_time:
          meal.recommended_time?.length === 5
            ? `${meal.recommended_time}:00`
            : meal.recommended_time || '08:30:00',
        instructions: meal.instructions || null,
        created_at: now,
        updated_at: now,
      });
    }

    db.notifications.unshift({
      id: `not-${Date.now()}`,
      recipient_profile_id: member.profile_id,
      recipient_role: 'member',
      title: 'New Diet Plan Assigned',
      message: `Your trainer assigned a new diet plan: ${title}.`,
      category: 'new_diet_plan',
      related_member_id: member.id,
      is_read: false,
      created_at: now,
      updated_at: now,
    });

    return NextResponse.json({ ok: true, plan: newPlan }, { status: 201 });
  }

  const admin = createAdminSupabaseClient();
  const { data: member } = await admin.from('members').select('*').eq('id', member_id).single();
  if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  if (user.role === 'trainer' && member.assigned_trainer_id !== user.trainerId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await admin.from('diet_plans').update({ is_active: false }).eq('member_id', member_id);

  const { data: plan, error: planErr } = await admin
    .from('diet_plans')
    .insert({
      member_id,
      trainer_id: member.assigned_trainer_id ?? user.trainerId ?? null,
      title,
      goal: goal || null,
      daily_calories_target: daily_calories_target ? Number(daily_calories_target) : null,
      instructions: instructions || null,
      effective_from: effectiveFrom,
      is_active: true,
      created_by: user.id,
    })
    .select()
    .single();

  if (planErr || !plan) {
    return NextResponse.json({ error: planErr?.message || 'Failed to create plan' }, { status: 500 });
  }

  const mealRows = meals.map((meal: {
    meal_category: string;
    meal_name: string;
    food_items: string[];
    quantity?: string;
    calories?: number;
    recommended_time?: string;
    instructions?: string;
  }) => ({
    diet_plan_id: plan.id,
    meal_category: meal.meal_category,
    meal_name: meal.meal_name,
    food_items: meal.food_items || [],
    quantity: meal.quantity || null,
    calories: meal.calories ? Number(meal.calories) : null,
    recommended_time:
      meal.recommended_time?.length === 5
        ? `${meal.recommended_time}:00`
        : meal.recommended_time || '08:30:00',
    instructions: meal.instructions || null,
  }));

  await admin.from('diet_meals').insert(mealRows);

  if (member.profile_id) {
    await admin.from('notifications').insert({
      recipient_profile_id: member.profile_id,
      recipient_role: 'member',
      title: 'New Diet Plan Assigned',
      message: `A new diet plan "${title}" has been assigned to you.`,
      category: 'new_diet_plan',
      related_member_id: member.id,
    });
  }

  return NextResponse.json({ ok: true, plan }, { status: 201 });
}
