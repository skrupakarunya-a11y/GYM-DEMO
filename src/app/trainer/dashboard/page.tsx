import Link from 'next/link';
import { Camera, Clock, Users, Utensils } from 'lucide-react';
import { requirePageAuth } from '@/lib/auth';
import {
  getDietPlansWithMeals,
  getMealSubmissions,
  getMembersWithDetails,
  getNotifications,
} from '@/lib/data-service';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { formatDateIST, formatTime12h, getTodayIST } from '@/lib/utils';

export default async function TrainerDashboardPage() {
  const user = await requirePageAuth(['trainer']);
  const today = getTodayIST();

  const [members, plans, submissions, notifications] = await Promise.all([
    getMembersWithDetails({ trainerId: user.trainerId }),
    getDietPlansWithMeals({ trainerId: user.trainerId }),
    getMealSubmissions({ trainerId: user.trainerId, date: today }),
    getNotifications({ role: 'trainer', profileId: user.id }),
  ]);

  const ptMembers = members.filter((m) => m.training_type === 'personal');
  const pendingPhotos = submissions.filter((s) => s.status !== 'submitted').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Trainer Dashboard</h1>
        <p className="text-sm text-zinc-400">
          Welcome, {user.fullName}. Manage your assigned clients, diet plans, and food photos.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Assigned Members</span>
            <Users className="h-4 w-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{members.length}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>PT Diet Clients</span>
            <Utensils className="h-4 w-4 text-rose-300" />
          </div>
          <p className="text-2xl font-bold text-rose-500 mt-2">{ptMembers.length}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Active Diet Plans</span>
            <Utensils className="h-4 w-4 text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {plans.filter((p) => p.is_active).length}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Pending Photos Today</span>
            <Camera className="h-4 w-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-amber-400 mt-2">{pendingPhotos}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Assigned Clients</h2>
            <Link href="/trainer/members" className="text-xs text-rose-500 hover:underline">
              View all
            </Link>
          </div>
          {members.length === 0 ? (
            <p className="text-xs text-zinc-500">No members assigned yet.</p>
          ) : (
            members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#141820] p-3"
              >
                <div>
                  <p className="text-sm font-medium text-white">{m.full_name}</p>
                  <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                    <Clock className="h-3 w-3" />
                    {m.timing
                      ? `${formatTime12h(m.timing.start_time)} – ${formatTime12h(m.timing.end_time)}`
                      : 'No slot'}{' '}
                    • Exp: {formatDateIST(m.membership?.expiry_date)}
                  </p>
                </div>
                <Badge variant={m.training_type === 'personal' ? 'lime' : 'info'}>
                  {m.training_type === 'personal' ? 'PT' : 'Regular'}
                </Badge>
              </div>
            ))
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Trainer Alerts</h2>
            <Link href="/trainer/submissions">
              <Button size="sm" variant="outline">
                Review Photos
              </Button>
            </Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-zinc-500">No new trainer notifications.</p>
          ) : (
            notifications.slice(0, 5).map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-white/[0.06] bg-[#141820] p-3 text-xs"
              >
                <p className="font-semibold text-white">{n.title}</p>
                <p className="text-zinc-400 mt-1">{n.message}</p>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
}
