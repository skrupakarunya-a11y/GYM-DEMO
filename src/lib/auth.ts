import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { SessionUser, UserRole } from '@/types/database';

export const DEMO_COOKIE_NAME = 'ironcore_demo_role';

const DEMO_USERS: Record<UserRole, SessionUser> = {
  admin: {
    id: 'demo-admin-1',
    email: 'admin@teammusclefitness.com',
    fullName: 'Mohammed Rahemathkhan (Owner)',
    role: 'admin',
    avatarUrl: null,
    isDemo: true,
  },
  trainer: {
    id: 'demo-trainer-1',
    email: 'coach@teammusclefitness.com',
    fullName: 'Mohammed Rahemathkhan',
    role: 'trainer',
    trainerId: 'trn-1',
    avatarUrl: null,
    isDemo: true,
  },
  member: {
    id: 'demo-member-1',
    email: 'rahul@ironcore.fit',
    fullName: 'Rahul Sharma',
    role: 'member',
    memberId: 'mem-1',
    avatarUrl: null,
    isDemo: true,
  },
};

export async function getSessionUser(): Promise<SessionUser | null> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const demoRole = cookieStore.get(DEMO_COOKIE_NAME)?.value as UserRole | undefined;
    if (demoRole && DEMO_USERS[demoRole]) {
      return DEMO_USERS[demoRole];
    }
    return null;
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, avatar_url, is_active')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.is_active) return null;

    let trainerId: string | null = null;
    let memberId: string | null = null;

    if (profile.role === 'trainer') {
      const { data: trainer } = await supabase
        .from('trainers')
        .select('id')
        .eq('profile_id', user.id)
        .maybeSingle();
      trainerId = trainer?.id ?? null;
    } else if (profile.role === 'member') {
      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('profile_id', user.id)
        .maybeSingle();
      memberId = member?.id ?? null;
    }

    return {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      role: profile.role as UserRole,
      avatarUrl: profile.avatar_url,
      trainerId,
      memberId,
      isDemo: false,
    };
  } catch {
    return null;
  }
}

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'trainer':
      return '/trainer/dashboard';
    case 'member':
      return '/member/dashboard';
  }
}

export async function requirePageAuth(allowedRoles: UserRole[]): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }
  if (!allowedRoles.includes(user.role)) {
    redirect(getDashboardPathForRole(user.role));
  }
  return user;
}
