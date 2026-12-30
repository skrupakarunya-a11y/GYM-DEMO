import Link from 'next/link';
import { AlertTriangle, Camera, Clock, UserPlus, XCircle } from 'lucide-react';
import { requirePageAuth } from '@/lib/auth';
import { getAdminDashboardSummary } from '@/lib/data-service';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { AdminHero } from '@/components/admin/admin-hero';
import { CrunchedRecap } from '@/components/cinematic/crunched-recap';
import { AdminDashboardSuite } from '@/components/admin/admin-dashboard-suite';
import { formatCurrencyINR, formatDateIST, formatTime12h } from '@/lib/utils';

export default async function AdminDashboardPage() {
  const [user, data] = await Promise.all([
    requirePageAuth(['admin']),
    getAdminDashboardSummary(),
  ]);

  return (
    <div className="space-y-6">
      <AdminHero adminName={user.fullName} />

      {/* 6-Scene Kinetic Video Recap synced with live member data */}
      <CrunchedRecap
        memberNames={data.recentRegistrations.map((m) => m.full_name)}
        totalMembers={data.stats.totalMembers}
        activeMembers={data.stats.activeMembers}
      />

      {/* Integrated 21st.dev SaaS Suite: StatCard, RevenueOverviewCard, CustomerGrowthCard, RecentActivityCard */}
      <AdminDashboardSuite
        stats={data.stats}
        revenueChart={data.revenueChart}
        growthChart={data.growthChart}
        recentRegistrations={data.recentRegistrations}
        recentPayments={data.recentPayments}
        recentSubmissions={data.recentSubmissions}
        recentNotifications={data.recentNotifications}
      />

      {/* Operational Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#ff7b29]" />
              <h3 className="text-base font-semibold text-white">Recent Registrations</h3>
            </div>
            <Link href="/admin/members" className="text-xs text-[#ff7b29] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentRegistrations.length === 0 ? (
              <p className="text-xs text-zinc-500">No members registered yet.</p>
            ) : (
              data.recentRegistrations.map((m) => (
                <Link
                  key={m.id}
                  href={`/admin/members/${m.id}`}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#12161f] p-3 hover:border-[#ff641a]/40 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-white">
                      {m.full_name}{' '}
                      <span className="text-xs text-zinc-500">({m.member_code})</span>
                    </p>
                    <p className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                      <Clock className="h-3 w-3" />
                      {m.timing
                        ? `${formatTime12h(m.timing.start_time)} – ${formatTime12h(
                            m.timing.end_time
                          )}`
                        : 'Timing not set'}
                    </p>
                  </div>
                  <Badge variant={m.training_type === 'personal' ? 'lime' : 'info'}>
                    {m.training_type === 'personal' ? 'PT' : 'Regular'}
                  </Badge>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h3 className="text-base font-semibold text-white">Upcoming Expiries (≤ 3 Days)</h3>
            </div>
            <Link href="/admin/memberships" className="text-xs text-[#ff7b29] hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-3">
            {data.upcomingExpiries.length === 0 ? (
              <p className="text-xs text-zinc-500">No memberships expiring in the next 3 days.</p>
            ) : (
              data.upcomingExpiries.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{m.full_name}</p>
                    <p className="text-xs text-amber-300">
                      Expires {formatDateIST(m.membership?.expiry_date)} •{' '}
                      {formatCurrencyINR(m.membership?.fee_amount || 0)}
                    </p>
                  </div>
                  <Link href={`/admin/members/${m.id}`}>
                    <Button size="sm" variant="outline">
                      Renew
                    </Button>
                  </Link>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-400" />
              <h3 className="text-base font-semibold text-white">Recently Expired Memberships</h3>
            </div>
            <Link href="/admin/memberships" className="text-xs text-[#ff7b29] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentlyExpired.length === 0 ? (
              <p className="text-xs text-zinc-500">No expired memberships.</p>
            ) : (
              data.recentlyExpired.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/5 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{m.full_name}</p>
                    <p className="text-xs text-red-300">
                      Expired on {formatDateIST(m.membership?.expiry_date)}
                    </p>
                  </div>
                  <Link href={`/admin/members/${m.id}`}>
                    <Button size="sm" variant="danger">
                      Follow Up
                    </Button>
                  </Link>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-[#ff7b29]" />
              <h3 className="text-base font-semibold text-white">Today&apos;s Diet Submissions</h3>
            </div>
            <Link href="/admin/submissions" className="text-xs text-[#ff7b29] hover:underline">
              Review all
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentSubmissions.length === 0 ? (
              <p className="text-xs text-zinc-500">No diet submissions tracked today yet.</p>
            ) : (
              data.recentSubmissions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#12161f] p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-white">
                      {s.member?.full_name || 'Member'}
                    </p>
                    <p className="text-xs text-zinc-400 capitalize">
                      {s.meal_category} • {s.source}
                    </p>
                  </div>
                  <Badge
                    variant={
                      s.status === 'submitted'
                        ? 'success'
                        : s.status === 'late'
                        ? 'warning'
                        : s.status === 'missed'
                        ? 'danger'
                        : 'default'
                    }
                  >
                    {s.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
