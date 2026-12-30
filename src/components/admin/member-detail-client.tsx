'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CalendarPlus, Clock, CreditCard, Save, Utensils } from 'lucide-react';
import { Badge, Button, Card, Input, Select, Textarea } from '@/components/ui/primitives';
import { formatCurrencyINR, formatDateIST, formatTime12h } from '@/lib/utils';
import type {
  DietPlanWithMeals,
  MemberWithDetails,
  MembershipPayment,
  Trainer,
} from '@/types/database';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function MemberDetailClient({
  member,
  trainers,
  payments,
  dietPlans,
}: {
  member: MemberWithDetails;
  trainers: Trainer[];
  payments: MembershipPayment[];
  dietPlans: DietPlanWithMeals[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(member.full_name);
  const [phone, setPhone] = useState(member.phone);
  const [waNumber, setWaNumber] = useState(member.whatsapp_number);
  const [trainingType, setTrainingType] = useState(member.training_type);
  const [trainerId, setTrainerId] = useState(member.assigned_trainer_id || '');
  const [status, setStatus] = useState(member.status);
  const [notes, setNotes] = useState(member.notes || '');

  // Timing
  const [startTime, setStartTime] = useState(member.timing?.start_time?.slice(0, 5) || '06:00');
  const [endTime, setEndTime] = useState(member.timing?.end_time?.slice(0, 5) || '07:00');
  const [batchName, setBatchName] = useState(member.timing?.batch_name || 'Morning Batch');
  const [days, setDays] = useState<string[]>(
    member.timing?.days_of_week || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  );

  // Membership extension
  const [expiryDate, setExpiryDate] = useState(member.membership?.expiry_date || '');
  const [paymentStatus, setPaymentStatus] = useState(
    member.membership?.payment_status || 'pending'
  );

  function toggleDay(d: string) {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  function extendByMonths(months: number) {
    const base = expiryDate ? new Date(`${expiryDate}T00:00:00+05:30`) : new Date();
    base.setMonth(base.getMonth() + months);
    setExpiryDate(base.toISOString().slice(0, 10));
    toast.info(`Expiry date staged +${months} month(s). Click Save Changes to apply.`);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/members/${member.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          whatsapp_number: waNumber,
          training_type: trainingType,
          assigned_trainer_id: trainerId || null,
          diet_enabled: trainingType === 'personal',
          status,
          notes,
          timing: {
            start_time: `${startTime}:00`,
            end_time: `${endTime}:00`,
            batch_name: batchName,
            days_of_week: days,
          },
          membership: member.membership
            ? {
                expiry_date: expiryDate,
                payment_status: paymentStatus,
              }
            : undefined,
        }),
      });
      if (!res.ok) {
        toast.error('Failed to update member');
        setSaving(false);
        return;
      }
      toast.success('Member profile & timing updated');
      router.refresh();
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{member.full_name}</h1>
            <Badge variant="lime">{member.member_code}</Badge>
          </div>
          <p className="text-sm text-zinc-400">
            Joined {formatDateIST(member.joining_date)} • {member.phone}
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-white">Profile & Training</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400">Full Name</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Phone</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs text-zinc-400">WhatsApp Number</label>
              <Input value={waNumber} onChange={(e) => setWaNumber(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Training Type</label>
              <Select
                value={trainingType}
                onChange={(e) => setTrainingType(e.target.value as 'personal' | 'regular')}
                className="mt-1"
              >
                <option value="regular">Regular Training</option>
                <option value="personal">Personal Training (Diet Enabled)</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-zinc-400">Assigned Trainer</label>
              <Select
                value={trainerId}
                onChange={(e) => setTrainerId(e.target.value)}
                className="mt-1"
              >
                <option value="">None</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-xs text-zinc-400">Account Status</label>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'inactive' | 'suspended')}
                className="mt-1"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-400">Notes</label>
            <Textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1"
            />
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-rose-500" />
            <h2 className="text-base font-semibold text-white">Custom Gym Timing</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-400">Start Time</label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">End Time</label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Batch</label>
              <Input
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-2">Days of Week</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => toggleDay(d)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                    days.includes(d)
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                      : 'bg-[#141820] border-white/10 text-zinc-400'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-zinc-400">
            Current slot: {formatTime12h(startTime)} – {formatTime12h(endTime)} ({batchName})
          </p>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarPlus className="h-4 w-4 text-rose-500" />
              <h2 className="text-base font-semibold text-white">Membership & Renewal</h2>
            </div>
            {member.membership && (
              <Badge
                variant={
                  member.membership.membership_status === 'active'
                    ? 'success'
                    : member.membership.membership_status === 'expired'
                    ? 'danger'
                    : 'warning'
                }
              >
                {member.membership.membership_status.replace('_', ' ')}
              </Badge>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400">Expiry Date</label>
              <Input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Payment Status</label>
              <Select
                value={paymentStatus}
                onChange={(e) =>
                  setPaymentStatus(e.target.value as 'paid' | 'pending' | 'partial' | 'overdue')
                }
                className="mt-1"
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
                <option value="overdue">Overdue</option>
              </Select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => extendByMonths(1)}>
              +1 Month
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => extendByMonths(3)}>
              +3 Months
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => extendByMonths(6)}>
              +6 Months
            </Button>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-rose-500" />
            <h2 className="text-base font-semibold text-white">Payment History</h2>
          </div>
          {payments.length === 0 ? (
            <p className="text-xs text-zinc-500">No payments recorded for this member.</p>
          ) : (
            <div className="space-y-2">
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#141820] p-3 text-xs"
                >
                  <div>
                    <p className="font-medium text-white">
                      {formatCurrencyINR(p.amount)} • {p.payment_method.toUpperCase()}
                    </p>
                    <p className="text-zinc-400">
                      {formatDateIST(p.payment_date)} • Ref: {p.transaction_reference || '—'}
                    </p>
                  </div>
                  <Badge
                    variant={
                      p.payment_status === 'verified'
                        ? 'success'
                        : p.payment_status === 'rejected'
                        ? 'danger'
                        : 'warning'
                    }
                  >
                    {p.payment_status}
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {member.training_type === 'personal' && (
            <div className="pt-3 border-t border-white/[0.06]">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-300 mb-2">
                <Utensils className="h-3.5 w-3.5 text-rose-500" />
                Active Diet Plans ({dietPlans.length})
              </div>
              {dietPlans.map((dp) => (
                <div key={dp.id} className="text-xs text-zinc-400">
                  • {dp.title} ({dp.is_active ? 'Active' : 'Archived'})
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
