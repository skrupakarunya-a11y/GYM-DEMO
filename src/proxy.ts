import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { isSupabaseConfigured } from '@/lib/supabase/config';

const DEMO_COOKIE_NAME = 'ironcore_demo_role';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith('/admin');
  const isTrainerRoute = pathname.startsWith('/trainer');
  const isMemberRoute = pathname.startsWith('/member');
  const isProtected = isAdminRoute || isTrainerRoute || isMemberRoute;

  if (!isProtected) {
    return NextResponse.next();
  }

  // Demo Mode cookie check when Supabase is not yet configured
  if (!isSupabaseConfigured()) {
    const demoRole = request.cookies.get(DEMO_COOKIE_NAME)?.value;
    if (!demoRole) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isAdminRoute && demoRole !== 'admin') {
      return NextResponse.redirect(new URL(`/${demoRole}/dashboard`, request.url));
    }
    if (isTrainerRoute && demoRole !== 'trainer') {
      return NextResponse.redirect(new URL(`/${demoRole}/dashboard`, request.url));
    }
    if (isMemberRoute && demoRole !== 'member') {
      return NextResponse.redirect(new URL(`/${demoRole}/dashboard`, request.url));
    }

    return NextResponse.next();
  }

  // Real Supabase session check
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/trainer/:path*', '/member/:path*'],
};
