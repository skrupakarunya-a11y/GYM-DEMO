import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  getAutomationSettings,
  getGymSettings,
  getMealSubmissions,
  getMembersWithDetails,
  getWhatsAppTemplates,
} from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { renderTemplateBody, sendWhatsAppMessage } from '@/lib/whatsapp';
import { daysUntil, formatDateIST, formatTime12h, getTodayIST } from '@/lib/utils';
import type { MealCategory } from '@/types/database';

async function authorizeCronOrAdmin(request: Request): Promise<boolean> {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }
  const user = await getSessionUser();
  return Boolean(user && user.role === 'admin');
}

export async function POST(request: Request) {
  const authorized = await authorizeCronOrAdmin(request);
  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const job = (body.job as string) || 'all';
  const mealOverride = (body.meal as MealCategory) || 'breakfast';

  const today = getTodayIST();
  const [gymSettings, automation, members, templates, todaySubmissions] = await Promise.all([
    getGymSettings(),
    getAutomationSettings(),
    getMembersWithDetails(),
    getWhatsAppTemplates(),
    getMealSubmissions({ date: today }),
  ]);

  const summary = {
    job,
    date: today,
    sent: 0,
    demo: 0,
    failed: 0,
    skipped: 0,
  };

  const track = (status: string) => {
    if (status === 'sent') summary.sent++;
    else if (status === 'demo') summary.demo++;
    else if (status === 'failed') summary.failed++;
    else summary.skipped++;
  };

  const activeMembers = members.filter((m) => m.status === 'active' && !m.whatsapp_opt_out);

  // 1. Daily Motivation
  if ((job === 'all' || job === 'daily_motivation') && automation.daily_motivation_enabled) {
    const regTpl = templates.find((t) => t.template_key === 'daily_motivation_regular');
    const ptTpl = templates.find((t) => t.template_key === 'daily_motivation_personal');

    for (const m of activeMembers) {
      const tpl = m.training_type === 'personal' ? ptTpl : regTpl;
      if (!tpl) continue;
      const timingStr = m.timing
        ? `${formatTime12h(m.timing.start_time)} - ${formatTime12h(m.timing.end_time)}`
        : 'Your scheduled slot';
      const msgBody = renderTemplateBody(tpl.body_template, {
        name: m.full_name,
        gym_timing: timingStr,
        gym_name: gymSettings.gym_name,
      });
      const res = await sendWhatsAppMessage({
        memberId: m.id,
        toPhone: m.whatsapp_number,
        body: msgBody,
        templateName: tpl.meta_template_name,
        jobKey: `motivation:${today}:${m.id}`,
      });
      track(res.status);
    }
  }

  // 2. Membership Expiry Reminders (within configured days, default 3)
  if ((job === 'all' || job === 'expiry_check') && automation.expiry_reminder_enabled) {
    const expTpl = templates.find((t) => t.template_key === 'membership_expiry_reminder');
    if (expTpl) {
      for (const m of activeMembers) {
        if (!m.membership) continue;
        const remaining = daysUntil(m.membership.expiry_date);
        if (remaining >= 0 && remaining <= automation.expiry_reminder_days) {
          const msgBody = renderTemplateBody(expTpl.body_template, {
            name: m.full_name,
            expiry_date: formatDateIST(m.membership.expiry_date),
            fee: m.membership.fee_amount,
            upi_id: gymSettings.upi_id || 'ironcore@upi',
            gym_name: gymSettings.gym_name,
          });
          const res = await sendWhatsAppMessage({
            memberId: m.id,
            toPhone: m.whatsapp_number,
            body: msgBody,
            templateName: expTpl.meta_template_name,
            jobKey: `expiry:${today}:${m.id}`,
          });
          track(res.status);
        }
      }
    }
  }

  // 3. Meal Photo Requests (Personal Training + diet_enabled)
  if (job === 'all' || job === 'meal_requests') {
    const mealTpl = templates.find((t) => t.template_key === 'meal_photo_request');
    const ptMembers = activeMembers.filter((m) => m.training_type === 'personal' && m.diet_enabled);
    if (mealTpl) {
      for (const m of ptMembers) {
        const msgBody = renderTemplateBody(mealTpl.body_template, {
          name: m.full_name,
          meal_type: mealOverride,
          gym_name: gymSettings.gym_name,
        });
        const res = await sendWhatsAppMessage({
          memberId: m.id,
          toPhone: m.whatsapp_number,
          body: msgBody,
          templateName: mealTpl.meta_template_name,
          jobKey: `meal_req:${today}:${mealOverride}:${m.id}`,
        });
        track(res.status);
      }
    }
  }

  // 4. Missing Meal Reminders
  if ((job === 'all' || job === 'missing_meal_check') && automation.missing_meal_reminder_enabled) {
    const missTpl = templates.find((t) => t.template_key === 'missing_meal_reminder');
    const ptMembers = activeMembers.filter((m) => m.training_type === 'personal' && m.diet_enabled);
    if (missTpl) {
      for (const m of ptMembers) {
        const hasSubmitted = todaySubmissions.some(
          (s) =>
            s.member_id === m.id &&
            s.meal_category === mealOverride &&
            s.status === 'submitted'
        );
        if (!hasSubmitted) {
          const msgBody = renderTemplateBody(missTpl.body_template, {
            name: m.full_name,
            meal_type: mealOverride,
            gym_name: gymSettings.gym_name,
          });
          const res = await sendWhatsAppMessage({
            memberId: m.id,
            toPhone: m.whatsapp_number,
            body: msgBody,
            templateName: missTpl.meta_template_name,
            jobKey: `missing_meal:${today}:${mealOverride}:${m.id}`,
          });
          track(res.status);
        }
      }
    }
  }

  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    getDemoDb().automationSettings.last_automation_run_at = now;
  } else {
    const admin = createAdminSupabaseClient();
    await admin
      .from('automation_settings')
      .update({ last_automation_run_at: now })
      .neq('id', '00000000-0000-0000-0000-000000000000');
  }

  return NextResponse.json({ ok: true, summary });
}

export async function GET(request: Request) {
  return POST(request);
}
