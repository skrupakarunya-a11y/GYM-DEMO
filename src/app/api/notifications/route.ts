import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getNotifications } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getDemoDb } from '@/lib/demo-store';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const notifications = await getNotifications({ role: user.role, profileId: user.id });
  return NextResponse.json({ notifications });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, markAll } = await request.json();

  if (!isSupabaseConfigured()) {
    const db = getDemoDb();
    db.notifications = db.notifications.map((n) => {
      if (markAll && n.recipient_role === user.role) {
        return { ...n, is_read: true };
      }
      if (id && n.id === id) {
        return { ...n, is_read: true };
      }
      return n;
    });
    return NextResponse.json({ ok: true });
  }

  const admin = createAdminSupabaseClient();
  if (markAll) {
    await admin
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_role', user.role);
  } else if (id) {
    await admin.from('notifications').update({ is_read: true }).eq('id', id);
  }
  return NextResponse.json({ ok: true });
}
