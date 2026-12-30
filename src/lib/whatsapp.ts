import crypto from 'node:crypto';
import { isSupabaseConfigured, isWhatsAppConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';
import { normalizeWhatsAppNumber } from '@/lib/utils';

export interface SendWhatsAppParams {
  memberId?: string | null;
  toPhone: string;
  body: string;
  templateName?: string | null;
  jobKey?: string | null;
}

export interface SendWhatsAppResult {
  ok: boolean;
  status: 'sent' | 'failed' | 'demo' | 'skipped_duplicate';
  whatsappMessageId?: string | null;
  error?: string | null;
}

export function renderTemplateBody(
  template: string,
  variables: Record<string, string | number | null | undefined>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    const val = variables[key];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

export function verifyWhatsAppSignature(rawBody: string, signatureHeader: string | null): boolean {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret) return true; // If secret not set, skip HMAC check
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) return false;
  const expected =
    'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch {
    return false;
  }
}

async function hasDuplicateJobKey(jobKey: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    return db.whatsappLogs.some((l) => l.job_key === jobKey);
  }
  const admin = createAdminSupabaseClient();
  const { data } = await admin
    .from('whatsapp_message_logs')
    .select('id')
    .eq('job_key', jobKey)
    .maybeSingle();
  return Boolean(data);
}

async function logWhatsAppMessage(entry: {
  member_id: string | null;
  recipient_phone: string;
  direction: 'outbound' | 'inbound';
  message_type: 'template' | 'text' | 'image' | 'interactive';
  template_name: string | null;
  message_body: string | null;
  media_url?: string | null;
  whatsapp_message_id: string | null;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed' | 'demo';
  retry_count: number;
  error_message: string | null;
  job_key: string | null;
}) {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    db.whatsappLogs.unshift({
      id: `wa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      media_url: entry.media_url ?? null,
      sent_at: entry.status === 'sent' ? now : null,
      created_at: now,
      updated_at: now,
      ...entry,
    });
    return;
  }

  const admin = createAdminSupabaseClient();
  await admin.from('whatsapp_message_logs').insert({
    ...entry,
    media_url: entry.media_url ?? null,
    sent_at: entry.status === 'sent' ? now : null,
  });
}

export async function sendWhatsAppMessage(params: SendWhatsAppParams): Promise<SendWhatsAppResult> {
  const normalizedPhone = normalizeWhatsAppNumber(params.toPhone);

  if (params.jobKey) {
    const exists = await hasDuplicateJobKey(params.jobKey);
    if (exists) {
      return { ok: true, status: 'skipped_duplicate' };
    }
  }

  // Honest Demo Mode: never fake a 'sent' status when credentials are absent
  if (!isWhatsAppConfigured()) {
    await logWhatsAppMessage({
      member_id: params.memberId ?? null,
      recipient_phone: normalizedPhone,
      direction: 'outbound',
      message_type: params.templateName ? 'template' : 'text',
      template_name: params.templateName ?? null,
      message_body: params.body,
      whatsapp_message_id: null,
      status: 'demo',
      retry_count: 0,
      error_message: 'WhatsApp Cloud API credentials not configured (Demo Mode)',
      job_key: params.jobKey ?? null,
    });
    return {
      ok: true,
      status: 'demo',
      error: 'WhatsApp credentials missing — logged in Demo Mode.',
    };
  }

  const version = process.env.WHATSAPP_API_VERSION || 'v21.0';
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!;
  const endpoint = `https://graph.facebook.com/${version}/${phoneNumberId}/messages`;

  let lastError = 'Unknown WhatsApp API error';
  for (let attempt = 0; attempt <= 2; attempt++) {
    try {
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: normalizedPhone,
        type: 'text',
        text: { preview_url: false, body: params.body },
      };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data?.messages?.[0]?.id) {
        const waId = data.messages[0].id as string;
        await logWhatsAppMessage({
          member_id: params.memberId ?? null,
          recipient_phone: normalizedPhone,
          direction: 'outbound',
          message_type: params.templateName ? 'template' : 'text',
          template_name: params.templateName ?? null,
          message_body: params.body,
          whatsapp_message_id: waId,
          status: 'sent',
          retry_count: attempt,
          error_message: null,
          job_key: params.jobKey ?? null,
        });
        return { ok: true, status: 'sent', whatsappMessageId: waId };
      }

      lastError = data?.error?.message || `HTTP ${res.status}`;
      if (res.status < 500 && res.status !== 429) break; // Don't retry client errors
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error';
    }
  }

  await logWhatsAppMessage({
    member_id: params.memberId ?? null,
    recipient_phone: normalizedPhone,
    direction: 'outbound',
    message_type: params.templateName ? 'template' : 'text',
    template_name: params.templateName ?? null,
    message_body: params.body,
    whatsapp_message_id: null,
    status: 'failed',
    retry_count: 2,
    error_message: lastError,
    job_key: params.jobKey ?? null,
  });

  return { ok: false, status: 'failed', error: lastError };
}

export async function downloadWhatsAppMedia(mediaId: string): Promise<{
  buffer: Buffer;
  mimeType: string;
} | null> {
  if (!isWhatsAppConfigured()) return null;
  const version = process.env.WHATSAPP_API_VERSION || 'v21.0';
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!;

  const metaRes = await fetch(`https://graph.facebook.com/${version}/${mediaId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!metaRes.ok) return null;
  const meta = await metaRes.json();
  if (!meta?.url) return null;

  const fileRes = await fetch(meta.url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!fileRes.ok) return null;
  const arrayBuffer = await fileRes.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    mimeType: (meta.mime_type as string) || 'image/jpeg',
  };
}
