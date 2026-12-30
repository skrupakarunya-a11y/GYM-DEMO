import { CalendarCheck, Clock } from 'lucide-react';
import { requirePageAuth } from '@/lib/auth';
import { getAllAttendance, getMemberById } from '@/lib/data-service';
import { Badge, Card } from '@/components/ui/primitives';
import { formatDateIST, formatTime12h } from '@/lib/utils';

export default async function MemberTimingPage() {
  const user = await requirePageAuth(['member']);
  const [member, allAttendance] = await Promise.all([
    user.memberId ? getMemberById(user.memberId) : null,
    getAllAttendance(),
  ]);

  const myAttendance = allAttendance.filter((a) => a.member_id === user.memberId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Gym Timing & Attendance</h1>
        <p className="text-sm text-zinc-400">Your assigned workout slot and attendance history.</p>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <Clock className="h-4 w-4 text-rose-500" />
          Assigned Slot
        </div>
        {member?.timing ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-[#141820] p-4 border border-white/[0.06] text-sm">
            <div>
              <span className="text-xs text-zinc-500 block">Time</span>
              <strong className="text-white">
                {formatTime12h(member.timing.start_time)} – {formatTime12h(member.timing.end_time)}
              </strong>
            </div>
            <div>
              <span className="text-xs text-zinc-500 block">Batch</span>
              <strong className="text-white">{member.timing.batch_name}</strong>
            </div>
            <div>
              <span className="text-xs text-zinc-500 block">Days</span>
              <strong className="text-rose-500">{member.timing.days_of_week.join(', ')}</strong>
            </div>
          </div>
        ) : (
          <p className="text-sm text-zinc-500">No custom gym timing assigned yet.</p>
        )}
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <CalendarCheck className="h-4 w-4 text-rose-500" />
          Attendance History
        </div>
        {myAttendance.length === 0 ? (
          <p className="text-xs text-zinc-500">No attendance records yet.</p>
        ) : (
          <div className="space-y-2">
            {myAttendance.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl bg-[#141820] px-4 py-2.5 text-xs border border-white/[0.06]"
              >
                <span className="text-zinc-200">{formatDateIST(a.attendance_date)}</span>
                <Badge
                  variant={
                    a.status === 'present' ? 'success' : a.status === 'absent' ? 'danger' : 'warning'
                  }
                  className="capitalize"
                >
                  {a.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
