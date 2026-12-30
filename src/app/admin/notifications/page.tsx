import { requirePageAuth } from '@/lib/auth';
import { getNotifications } from '@/lib/data-service';
import { NotificationsClient } from '@/components/shared/notifications-client';

export default async function AdminNotificationsPage() {
  const user = await requirePageAuth(['admin']);
  const notifications = await getNotifications({ role: 'admin', profileId: user.id });
  return <NotificationsClient initialNotifications={notifications} />;
}
