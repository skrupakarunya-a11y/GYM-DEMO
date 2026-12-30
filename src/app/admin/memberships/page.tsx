import Link from 'next/link';
import { getMembersWithDetails } from '@/lib/data-service';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { MembershipTimelineRing } from '@/components/cinematic/progress-rings';
import { daysUntil, formatCurrencyINR, formatDateIST } from '@/lib/utils';

export default async function AdminMembershipsPage() {
  const members = await getMembersWithDetails();

  const sorted = [...members].sort((a, b) => {
    const da = a.membership?.expiry_date ? daysUntil(a.membership.expiry_date) : 9999;
    const db = b.membership?.expiry_date ? daysUntil(b.membership.expiry_date) : 9999;
    return da - db;
  });

  const featured = sorted[0]?.membership;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Memberships &amp; Expiry Timeline</h1>
        <p className="text-sm text-zinc-400">
          Automatic expiry detection sorted by nearest renewal date.
        </p>
      </div>

      {featured && (
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Nearest Renewal Focus: {sorted[0].full_name}
          </div>
          <MembershipTimelineRing
            startDate={featured.start_date}
            expiryDate={featured.expiry_date}
            status={featured.membership_status}
            paymentStatus={featured.payment_status}
          />
        </div>
      )}

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-[#12161f] text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Plan</th>
                <th className="px-4 py-3.5">Start Date</th>
                <th className="px-4 py-3.5">Expiry Date</th>
                <th className="px-4 py-3.5">Fee</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {sorted.map((m) => {
                const ms = m.membership;
                const rem = ms ? daysUntil(ms.expiry_date) : null;
                const status = ms?.membership_status || 'expired';
                const variant =
                  status === 'active'
                    ? 'success'
                    : status === 'expiring_soon' || status === 'payment_pending'
                    ? 'warning'
                    : 'danger';
                return (
                  <tr key={m.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-white">{m.full_name}</div>
                      <div className="text-xs text-zinc-400">{m.member_code}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-zinc-300">
                      {ms?.plan_name || 'No Plan'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-zinc-400">
                      {formatDateIST(ms?.start_date)}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="text-white">{formatDateIST(ms?.expiry_date)}</div>
                      {rem !== null && (
                        <div className="text-[11px] text-zinc-400">
                          {rem < 0 ? `${Math.abs(rem)}d overdue` : `${rem}d left`}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-white">
                      {formatCurrencyINR(ms?.fee_amount || 0)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={variant} className="capitalize">
                        {status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link href={`/admin/members/${m.id}`}>
                        <Button size="sm" variant="outline">
                          Manage / Extend
                        </Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
