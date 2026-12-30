import { redirect } from 'next/navigation';
import { getDashboardPathForRole, getSessionUser } from '@/lib/auth';

export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }
  redirect(getDashboardPathForRole(user.role));
}
