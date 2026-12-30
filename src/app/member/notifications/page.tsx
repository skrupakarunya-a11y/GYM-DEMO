import { requirePageAuth } from '@/lib/auth';
import { getNotifications } from '@/lib/data-service';
import { NotificationsClient } from '@/components/shared/notifications-client';

export default async function MemberNotificationsPage() {
  const user = await requirePageAuth(['member']);
  const notifications = await getNotifications({ role: 'member', profileId: user.id });
  return <NotificationsClient initialNotifications={notifications} />;
}
