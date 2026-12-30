import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { downloadWhatsAppMedia, verifyWhatsAppSignature } from '@/lib/whatsapp';
import { getNowTimeIST, getTodayIST, normalizeWhatsAppNumber } from '@/lib/utils';
import type { MealCategory } from '@/types/database';

function inferMealCategoryFromTextOrTime(caption?: string): MealCategory {
  const text = (caption || '').toLowerCase();
  if (text.includes('breakfast') || text.includes('bf')) return 'breakfast';
  if (text.includes('lunch')) return 'lunch';
  if (text.includes('dinner')) return 'dinner';

  const nowIst = getNowTimeIST();
  const [h] = nowIst.split(':').map(Number);
  if (h < 12) return 'breakfast';
  if (h < 17) return 'lunch';
  return 'dinner';
}

// Meta Webhook Verification
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || 'ironcore-webhook-verify-token';
  if (mode === 'subscribe' && token === expectedToken && challenge) {
    return new Response(challenge, { status: 200 });
  }
  return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
}

// Incoming WhatsApp Messages & Image Submissions
export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-hub-signature-256');
  if (!verifyWhatsAppSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const entries = (payload.entry as Array<Record<string, unknown>>) || [];
  const today = getTodayIST();
  const now = new Date().toISOString();

  for (const entry of entries) {
    const changes = (entry.changes as Array<Record<string, unknown>>) || [];
    for (const change of changes) {
      const value = change.value as Record<string, unknown> | undefined;
      const messages = (value?.messages as Array<Record<string, unknown>>) || [];

      for (const msg of messages) {
        const fromPhone = normalizeWhatsAppNumber(String(msg.from || ''));
        const msgType = String(msg.type || 'text');
        const imageObj = msg.image as { id?: string; caption?: string } | undefined;
        const textObj = msg.text as { body?: string } | undefined;

        if (msgType !== 'image' || !imageObj?.id) {
          // Log inbound text message if needed
          continue;
        }

        const mealCategory = inferMealCategoryFromTextOrTime(imageObj.caption || textObj?.body);

        if (!isSupabaseConfigured()) {
          const db = getDemoDb();
          const member = db.members.find(
            (m) => normalizeWhatsAppNumber(m.whatsapp_number) === fromPhone
          );
          if (!member) continue;

          const existingIdx = db.mealSubmissions.findIndex(
            (s) =>
              s.member_id === member.id &&
              s.submission_date === today &&
              s.meal_category === mealCategory
          );
          const record = {
            id: existingIdx >= 0 ? db.mealSubmissions[existingIdx].id : `sub-${Date.now()}`,
            member_id: member.id,
            diet_plan_id:
              db.dietPlans.find((p) => p.member_id === member.id && p.is_active)?.id ?? null,
            meal_category: mealCategory,
            submission_date: today,
            submitted_at: now,
            photo_url: null, // Only real downloaded media gets a URL
            source: 'whatsapp' as const,
            status: 'submitted' as const,
            whatsapp_media_id: imageObj.id,
            trainer_feedback: null,
            reviewed_by: null,
            reviewed_at: null,
            created_at: now,
            updated_at: now,
          };
          if (existingIdx >= 0) db.mealSubmissions[existingIdx] = record;
          else db.mealSubmissions.unshift(record);
          continue;
        }

        const admin = createAdminSupabaseClient();
        const { data: member } = await admin
          .from('members')
          .select('id, full_name, assigned_trainer_id, whatsapp_number')
          .or(`whatsapp_number.eq.${fromPhone},whatsapp_number.eq.+${fromPhone}`)
          .maybeSingle();

        if (!member) continue;

        let photoUrl: string | null = null;
        const media = await downloadWhatsAppMedia(imageObj.id);
        if (media) {
          const ext = media.mimeType.includes('png') ? 'png' : 'jpg';
          const path = `${member.id}/${today}/${mealCategory}-wa-${Date.now()}.${ext}`;
          const { error: upErr } = await admin.storage
            .from('meal-photos')
            .upload(path, media.buffer, { contentType: media.mimeType, upsert: true });
          if (!upErr) {
            const { data: pub } = admin.storage.from('meal-photos').getPublicUrl(path);
            photoUrl = pub.publicUrl;
          }
        }

        const { data: activePlan } = await admin
          .from('diet_plans')
          .select('id')
          .eq('member_id', member.id)
          .eq('is_active', true)
          .maybeSingle();

        await admin.from('meal_submissions').upsert(
          {
            member_id: member.id,
            diet_plan_id: activePlan?.id ?? null,
            meal_category: mealCategory,
            submission_date: today,
            submitted_at: now,
            photo_url: photoUrl,
            source: 'whatsapp',
            status: 'submitted',
            whatsapp_media_id: imageObj.id,
          },
          { onConflict: 'member_id,submission_date,meal_category' }
        );

        await admin.from('whatsapp_message_logs').insert({
          member_id: member.id,
          recipient_phone: fromPhone,
          direction: 'inbound',
          message_type: 'image',
          message_body: `Inbound ${mealCategory} photo`,
          media_url: photoUrl,
          whatsapp_message_id: String(msg.id || ''),
          status: 'delivered',
        });

        await admin.from('notifications').insert({
          recipient_role: 'trainer',
          title: 'WhatsApp Meal Photo Received',
          message: `${member.full_name} submitted their ${mealCategory} photo via WhatsApp.`,
          category: 'new_diet_submission',
          related_member_id: member.id,
        });
      }
    }
  }

  return NextResponse.json({ ok: true });
}
