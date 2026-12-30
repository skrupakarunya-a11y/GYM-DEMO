import { requirePageAuth } from '@/lib/auth';
import { getGymSettings } from '@/lib/data-service';
import { AppShell } from '@/components/layout/app-shell';

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageAuth(['member']);
  const settings = await getGymSettings();

  return (
    <AppShell user={user} gymName={settings.gym_name}>
      {children}
    </AppShell>
  );
}
