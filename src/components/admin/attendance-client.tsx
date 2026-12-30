'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { CalendarCheck, Check, Clock, X } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { formatTime12h, getTodayIST } from '@/lib/utils';
import type { AttendanceRecord, AttendanceStatus, MemberWithDetails } from '@/types/database';

export function AttendanceClient({
  members,
  initialRecords,
}: {
  members: MemberWithDetails[];
  initialRecords: AttendanceRecord[];
}) {
  const [date, setDate] = useState(getTodayIST());
  const [records, setRecords] = useState<AttendanceRecord[]>(initialRecords);
  const [loadingDate, setLoadingDate] = useState(false);

  async function handleDateChange(nextDate: string) {
    setDate(nextDate);
    setLoadingDate(true);
    try {
      const res = await fetch(`/api/attendance?date=${nextDate}`);
      const data = await res.json();
      if (res.ok) setRecords(data.attendance || []);
    } finally {
      setLoadingDate(false);
    }
  }

  async function markStatus(memberId: string, status: AttendanceStatus) {
    const res = await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ member_id: memberId, attendance_date: date, status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Failed to mark attendance');
      return;
    }
    setRecords((prev) => {
      const idx = prev.findIndex((r) => r.member_id === memberId && r.attendance_date === date);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = data.record;
        return copy;
      }
      return [...prev, data.record];
    });
    toast.success(`Marked ${status}`);
  }

  const getStatusForMember = (memberId: string) =>
    records.find((r) => r.member_id === memberId && r.attendance_date === date)?.status;

  const presentCount = records.filter((r) => r.status === 'present').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;
  const leaveCount = records.filter((r) => r.status === 'leave').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Attendance & Gym Timings</h1>
          <p className="text-sm text-zinc-400">
            Mark daily Present / Absent / Leave against each member&apos;s custom gym slot.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Input
            type="date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            className="w-auto"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Present</span>
          <p className="text-2xl font-bold text-rose-500 mt-1">{presentCount}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Absent</span>
          <p className="text-2xl font-bold text-red-400 mt-1">{absentCount}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">On Leave</span>
          <p className="text-2xl font-bold text-amber-400 mt-1">{leaveCount}</p>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-[#141820] text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Scheduled Timing</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Mark Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {loadingDate ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                    Loading attendance...
                  </td>
                </tr>
              ) : (
                members.map((m) => {
                  const st = getStatusForMember(m.id);
                  return (
                    <tr key={m.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-white">{m.full_name}</div>
                        <div className="text-xs text-zinc-400">
                          {m.member_code} • {m.training_type === 'personal' ? 'PT' : 'Regular'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-300">
                        <div className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-rose-500" />
                          {m.timing
                            ? `${formatTime12h(m.timing.start_time)} – ${formatTime12h(
                                m.timing.end_time
                              )} (${m.timing.batch_name})`
                            : 'No slot set'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {st ? (
                          <Badge
                            variant={
                              st === 'present' ? 'success' : st === 'absent' ? 'danger' : 'warning'
                            }
                            className="capitalize"
                          >
                            {st}
                          </Badge>
                        ) : (
                          <Badge>Unmarked</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex gap-1.5">
                          <Button
                            size="sm"
                            variant={st === 'present' ? 'primary' : 'outline'}
                            onClick={() => markStatus(m.id, 'present')}
                          >
                            <Check className="h-3.5 w-3.5" />
                            Present
                          </Button>
                          <Button
                            size="sm"
                            variant={st === 'absent' ? 'danger' : 'outline'}
                            onClick={() => markStatus(m.id, 'absent')}
                          >
                            <X className="h-3.5 w-3.5" />
                            Absent
                          </Button>
                          <Button
                            size="sm"
                            variant={st === 'leave' ? 'secondary' : 'outline'}
                            onClick={() => markStatus(m.id, 'leave')}
                          >
                            <CalendarCheck className="h-3.5 w-3.5" />
                            Leave
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
