import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { DEMO_COOKIE_NAME, getDashboardPathForRole } from '@/lib/auth';
import type { UserRole } from '@/types/database';

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Demo login is disabled when Supabase is configured.' },
      { status: 403 }
    );
  }

  const body = await request.json();
  const role = body?.role as UserRole;
  if (!['admin', 'trainer', 'member'].includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  const response = NextResponse.json({
    ok: true,
    redirectTo: getDashboardPathForRole(role),
  });

  response.cookies.set(DEMO_COOKIE_NAME, role, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
