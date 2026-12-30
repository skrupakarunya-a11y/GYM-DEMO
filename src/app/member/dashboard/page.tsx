import Link from 'next/link';
import { Bell, Calendar, Camera, Clock, CreditCard, Sparkles, Utensils } from 'lucide-react';
import { requirePageAuth } from '@/lib/auth';
import {
  getDietPlansWithMeals,
  getMealSubmissions,
  getMemberById,
  getNotifications,
} from '@/lib/data-service';
import { Badge, Button, Card } from '@/components/ui/primitives';
import {
  DietProgressRings,
  MembershipTimelineRing,
} from '@/components/cinematic/progress-rings';
import { daysUntil, formatDateIST, formatTime12h, getTodayIST } from '@/lib/utils';

export default async function MemberDashboardPage() {
  const user = await requirePageAuth(['member']);
  const today = getTodayIST();

  const [member, plans, submissions, notifications] = await Promise.all([
    user.memberId ? getMemberById(user.memberId) : null,
    user.memberId ? getDietPlansWithMeals({ memberId: user.memberId }) : [],
    user.memberId ? getMealSubmissions({ memberId: user.memberId, date: today }) : [],
    getNotifications({ role: 'member', profileId: user.id }),
  ]);

  const activePlan = plans.find((p) => p.is_active) ?? null;
  const expiryDays = member?.membership ? daysUntil(member.membership.expiry_date) : null;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <Badge variant="lime" className="uppercase tracking-widest">
            <Sparkles className="h-3 w-3" />
            {member?.training_type === 'personal' ? 'Personal Training Athlete' : 'Gym Member'}
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            WELCOME BACK, {user.fullName.toUpperCase()}
          </h1>
          <p className="text-xs text-zinc-400">
            Member ID: {member?.member_code || '—'} • Stay consistent every single day.
          </p>
        </div>
        {member?.diet_enabled && (
          <Link href="/member/submissions">
            <Button>
              <Camera className="h-4 w-4" />
              Upload Meal Photo
            </Button>
          </Link>
        )}
      </div>

      {/* Membership Expiry Circular Timeline */}
      {member?.membership && (
        <MembershipTimelineRing
          startDate={member.membership.start_date}
          expiryDate={member.membership.expiry_date}
          status={member.membership.membership_status}
          paymentStatus={member.membership.payment_status}
        />
      )}

      {/* Interactive 3D Diet Rings for Personal Training Members */}
      {member?.diet_enabled && <DietProgressRings todaySubmissions={submissions} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Today&apos;s Gym Timing</span>
            <Clock className="h-4 w-4 text-rose-500" />
          </div>
          <p className="text-lg font-bold text-white mt-2">
            {member?.timing
              ? `${formatTime12h(member.timing.start_time)} – ${formatTime12h(
                  member.timing.end_time
                )}`
              : 'Not Assigned'}
          </p>
          <p className="text-xs text-zinc-400 mt-1">{member?.timing?.batch_name || ''}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Membership Expiry</span>
            <Calendar className="h-4 w-4 text-amber-400" />
          </div>
          <p className="text-lg font-bold text-white mt-2">
            {formatDateIST(member?.membership?.expiry_date)}
          </p>
          {expiryDays !== null && (
            <Badge variant={expiryDays <= 3 ? 'warning' : 'success'} className="mt-1">
              {expiryDays < 0 ? 'Expired' : `${expiryDays} days left`}
            </Badge>
          )}
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Today&apos;s Meal Photos</span>
            <Camera className="h-4 w-4 text-sky-400" />
          </div>
          <p className="text-lg font-bold text-white mt-2">
            {submissions.filter((s) => s.status === 'submitted').length} / 3 Submitted
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            {member?.diet_enabled ? 'Breakfast, Lunch, Dinner' : 'PT Diet Not Enabled'}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Unread Alerts</span>
            <Bell className="h-4 w-4 text-rose-300" />
          </div>
          <p className="text-lg font-bold text-white mt-2">
            {notifications.filter((n) => !n.is_read).length}
          </p>
          <Link
            href="/member/notifications"
            className="text-xs text-rose-500 hover:underline mt-1 inline-block"
          >
            View notifications
          </Link>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Utensils className="h-4 w-4 text-rose-500" />
              <h2 className="text-base font-semibold text-white">Active Diet Plan</h2>
            </div>
            <Link href="/member/diet" className="text-xs text-rose-500 hover:underline">
              Full plan
            </Link>
          </div>
          {!activePlan ? (
            <p className="text-xs text-zinc-500">No active diet plan assigned yet.</p>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-medium text-white">{activePlan.title}</p>
              {activePlan.meals.map((meal) => (
                <div
                  key={meal.id}
                  className="flex items-center justify-between rounded-xl bg-[#12161f] p-3 text-xs border border-white/[0.06]"
                >
                  <div>
                    <span className="uppercase font-bold text-rose-500">{meal.meal_category}</span>
                    <p className="text-zinc-200 mt-0.5">{meal.food_items.join(', ')}</p>
                  </div>
                  <span className="text-zinc-400">{formatTime12h(meal.recommended_time)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-rose-500" />
            <h2 className="text-base font-semibold text-white">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/member/payments">
              <Button variant="outline" className="w-full justify-start">
                <CreditCard className="h-4 w-4 text-rose-500" />
                Pay / Renew via UPI
              </Button>
            </Link>
            <Link href="/member/submissions">
              <Button variant="outline" className="w-full justify-start">
                <Camera className="h-4 w-4 text-sky-400" />
                Submit Food Photo
              </Button>
            </Link>
            <Link href="/member/timing">
              <Button variant="outline" className="w-full justify-start">
                <Clock className="h-4 w-4 text-amber-400" />
                My Gym Schedule
              </Button>
            </Link>
            <Link href="/member/profile">
              <Button variant="outline" className="w-full justify-start">
                My Profile
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
