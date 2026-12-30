import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getAutomationSettings, getGymSettings, getWhatsAppTemplates } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const [gymSettings, automationSettings, templates] = await Promise.all([
    getGymSettings(),
    getAutomationSettings(),
    getWhatsAppTemplates(),
  ]);
  return NextResponse.json({ gymSettings, automationSettings, templates });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = await request.json();
  const now = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    if (body.gymSettings) {
      db.gymSettings = { ...db.gymSettings, ...body.gymSettings, updated_at: now };
    }
    if (body.automationSettings) {
      db.automationSettings = {
        ...db.automationSettings,
        ...body.automationSettings,
        updated_at: now,
      };
    }
    if (body.template) {
      const idx = db.whatsappTemplates.findIndex((t) => t.id === body.template.id);
      if (idx >= 0) {
        db.whatsappTemplates[idx] = {
          ...db.whatsappTemplates[idx],
          ...body.template,
          updated_at: now,
        };
      }
    }
    return NextResponse.json({
      ok: true,
      gymSettings: db.gymSettings,
      automationSettings: db.automationSettings,
    });
  }

  const admin = createAdminSupabaseClient();
  if (body.gymSettings) {
    const { id, ...fields } = body.gymSettings;
    if (id && id !== 'default') {
      await admin.from('gym_settings').update(fields).eq('id', id);
    } else {
      const { data: existing } = await admin.from('gym_settings').select('id').limit(1).maybeSingle();
      if (existing) await admin.from('gym_settings').update(fields).eq('id', existing.id);
    }
  }
  if (body.automationSettings) {
    const { id, ...fields } = body.automationSettings;
    if (id && id !== 'default') {
      await admin.from('automation_settings').update(fields).eq('id', id);
    } else {
      const { data: existing } = await admin
        .from('automation_settings')
        .select('id')
        .limit(1)
        .maybeSingle();
      if (existing) await admin.from('automation_settings').update(fields).eq('id', existing.id);
    }
  }
  if (body.template) {
    const { id, ...fields } = body.template;
    await admin.from('whatsapp_templates').update(fields).eq('id', id);
  }

  return NextResponse.json({ ok: true });
}
