import Link from 'next/link';
import { requirePageAuth } from '@/lib/auth';
import { getMembersWithDetails } from '@/lib/data-service';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { formatDateIST, formatTime12h } from '@/lib/utils';

export default async function TrainerMembersPage() {
  const user = await requirePageAuth(['trainer']);
  const members = await getMembersWithDetails({ trainerId: user.trainerId });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Assigned Members</h1>
        <p className="text-sm text-zinc-400">
          View your assigned members&apos; timings, training type, and membership expiry.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {members.length === 0 ? (
          <Card className="text-sm text-zinc-500">No members assigned to you yet.</Card>
        ) : (
          members.map((m) => (
            <Card key={m.id} className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-white">{m.full_name}</h3>
                  <p className="text-xs text-zinc-400">
                    {m.member_code} • {m.phone}
                  </p>
                </div>
                <Badge variant={m.training_type === 'personal' ? 'lime' : 'info'}>
                  {m.training_type === 'personal' ? 'Personal Training' : 'Regular'}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-zinc-300 bg-[#141820] rounded-xl p-3 border border-white/[0.06]">
                <div>
                  <span className="text-zinc-500 block">Gym Timing</span>
                  {m.timing
                    ? `${formatTime12h(m.timing.start_time)} – ${formatTime12h(m.timing.end_time)}`
                    : 'Not set'}
                </div>
                <div>
                  <span className="text-zinc-500 block">Membership Expiry</span>
                  {formatDateIST(m.membership?.expiry_date)}
                </div>
              </div>
              {m.notes && <p className="text-xs text-zinc-400">{m.notes}</p>}
              {m.training_type === 'personal' && (
                <div className="flex gap-2 pt-1">
                  <Link href="/trainer/diets">
                    <Button size="sm" variant="outline">
                      Manage Diet
                    </Button>
                  </Link>
                  <Link href="/trainer/submissions">
                    <Button size="sm" variant="secondary">
                      Food Photos
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
