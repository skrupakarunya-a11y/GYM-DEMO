'use client';

import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui/primitives';
import { downloadCsv, formatCurrencyINR } from '@/lib/utils';
import type {
  AttendanceRecord,
  MealSubmission,
  MemberWithDetails,
  MembershipPayment,
  Trainer,
} from '@/types/database';

export function ReportsClient({
  members,
  trainers,
  payments,
  attendance,
  submissions,
}: {
  members: MemberWithDetails[];
  trainers: Trainer[];
  payments: MembershipPayment[];
  attendance: AttendanceRecord[];
  submissions: MealSubmission[];
}) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const inRange = (d: string) => {
    const day = d.slice(0, 10);
    if (fromDate && day < fromDate) return false;
    if (toDate && day > toDate) return false;
    return true;
  };

  const metrics = useMemo(() => {
    const activeMembers = members.filter(
      (m) => m.status === 'active' && m.membership?.membership_status !== 'expired'
    ).length;
    const ptCount = members.filter((m) => m.training_type === 'personal').length;
    const regCount = members.filter((m) => m.training_type === 'regular').length;
    const expiredCount = members.filter((m) => m.membership?.membership_status === 'expired').length;

    const filteredPayments = payments.filter((p) => inRange(p.payment_date));
    const verifiedRevenue = filteredPayments
      .filter((p) => p.payment_status === 'verified')
      .reduce((acc, p) => acc + Number(p.amount), 0);
    const pendingPayments = filteredPayments.filter((p) => p.payment_status === 'pending').length;

    const filteredAtt = attendance.filter((a) => inRange(a.attendance_date));
    const attPct =
      filteredAtt.length > 0
        ? Math.round(
            (filteredAtt.filter((a) => a.status === 'present').length / filteredAtt.length) * 100
          )
        : 0;

    const filteredSubs = submissions.filter((s) => inRange(s.submission_date));
    const dietPct =
      filteredSubs.length > 0
        ? Math.round(
            (filteredSubs.filter((s) => s.status === 'submitted').length / filteredSubs.length) *
              100
          )
        : 0;

    return {
      activeMembers,
      ptCount,
      regCount,
      expiredCount,
      verifiedRevenue,
      pendingPayments,
      attPct,
      dietPct,
    };
  }, [members, payments, attendance, submissions, fromDate, toDate]);

  function exportMembersCsv() {
    downloadCsv(
      'ironcore-members-report.csv',
      ['Member ID', 'Name', 'Phone', 'Training Type', 'Trainer', 'Expiry', 'Status'],
      members.map((m) => [
        m.member_code,
        m.full_name,
        m.phone,
        m.training_type,
        m.trainer?.full_name || 'None',
        m.membership?.expiry_date || '',
        m.membership?.membership_status || '',
      ])
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
          <p className="text-sm text-zinc-400">Filter by date range and export CSV reports.</p>
        </div>
        <Button onClick={exportMembersCsv}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <Card className="p-4 flex flex-wrap items-center gap-3">
        <span className="text-xs text-zinc-400">Date Filter:</span>
        <Input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="w-auto"
        />
        <span className="text-xs text-zinc-500">to</span>
        <Input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="w-auto"
        />
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Active Members</span>
          <p className="text-2xl font-bold text-rose-500 mt-1">{metrics.activeMembers}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">PT vs Regular</span>
          <p className="text-2xl font-bold text-white mt-1">
            {metrics.ptCount} / {metrics.regCount}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Verified Revenue</span>
          <p className="text-2xl font-bold text-rose-400 mt-1">
            {formatCurrencyINR(metrics.verifiedRevenue)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Pending Payments</span>
          <p className="text-2xl font-bold text-amber-400 mt-1">{metrics.pendingPayments}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Expired Memberships</span>
          <p className="text-2xl font-bold text-red-400 mt-1">{metrics.expiredCount}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Attendance %</span>
          <p className="text-2xl font-bold text-sky-400 mt-1">{metrics.attPct}%</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Diet Photo Submission %</span>
          <p className="text-2xl font-bold text-rose-300 mt-1">{metrics.dietPct}%</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Active Trainers</span>
          <p className="text-2xl font-bold text-white mt-1">
            {trainers.filter((t) => t.is_active).length}
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-semibold text-white mb-4">Trainer-wise Member Statistics</h2>
        <div className="space-y-3">
          {trainers.map((t) => {
            const assigned = members.filter((m) => m.assigned_trainer_id === t.id);
            return (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#141820] p-3 text-sm"
              >
                <div>
                  <p className="font-medium text-white">{t.full_name}</p>
                  <p className="text-xs text-zinc-400">{t.specialization}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-rose-500">{assigned.length} Members</p>
                  <p className="text-xs text-zinc-400">
                    {assigned.filter((m) => m.training_type === 'personal').length} PT
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
