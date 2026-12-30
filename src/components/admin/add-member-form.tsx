'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import { Button, Card, Input, Select, Textarea } from '@/components/ui/primitives';
import { getTodayIST } from '@/lib/utils';
import type { Trainer } from '@/types/database';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function AddMemberForm({
  trainers,
  defaultMonthlyFee,
  defaultPtFee,
}: {
  trainers: Trainer[];
  defaultMonthlyFee: number;
  defaultPtFee: number;
}) {
  const router = useRouter();
  const today = getTodayIST();
  const nextMonthDate = new Date(`${today}T00:00:00+05:30`);
  nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);
  const defaultExpiry = nextMonthDate.toISOString().slice(0, 10);

  const [saving, setSaving] = useState(false);
  const [trainingType, setTrainingType] = useState<'personal' | 'regular'>('regular');
  const [feeAmount, setFeeAmount] = useState(String(defaultMonthlyFee));
  const [daysOfWeek, setDaysOfWeek] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    whatsapp_number: '',
    email: '',
    age: '',
    gender: 'male',
    joining_date: today,
    assigned_trainer_id: '',
    start_time: '06:00',
    end_time: '07:00',
    batch_name: 'Morning Batch',
    plan_name: 'Monthly Membership',
    duration_months: '1',
    payment_status: 'paid',
    start_date: today,
    expiry_date: defaultExpiry,
    emergency_contact_name: '',
    emergency_contact_phone: '',
    notes: '',
  });

  function toggleDay(day: string) {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function handleTrainingChange(val: 'personal' | 'regular') {
    setTrainingType(val);
    setFeeAmount(String(val === 'personal' ? defaultPtFee : defaultMonthlyFee));
    setForm((f) => ({
      ...f,
      plan_name: val === 'personal' ? 'Personal Training Pro (Monthly)' : 'Regular Floor Access (Monthly)',
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          age: form.age ? Number(form.age) : null,
          training_type: trainingType,
          fee_amount: Number(feeAmount),
          days_of_week: daysOfWeek,
          whatsapp_number: form.whatsapp_number || form.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to add member');
        setSaving(false);
        return;
      }
      toast.success(`Member ${data.member.full_name} (${data.member.member_code}) created!`);
      router.push('/admin/members');
      router.refresh();
    } catch {
      toast.error('Network error while saving member');
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-white">1. Personal Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-zinc-400">Full Name *</label>
            <Input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Rahul Sharma"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Phone Number *</label>
            <Input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 9845012345"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">WhatsApp Number *</label>
            <Input
              required
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              placeholder="919845012345"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Email</label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="rahul@example.com"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Age</label>
            <Input
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              placeholder="27"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Gender</label>
            <Select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="mt-1"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </Select>
          </div>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-white">2. Training & Custom Gym Timing</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-zinc-400">Training Type *</label>
            <Select
              value={trainingType}
              onChange={(e) => handleTrainingChange(e.target.value as 'personal' | 'regular')}
              className="mt-1"
            >
              <option value="regular">Regular Training</option>
              <option value="personal">Personal Training (Diet Enabled)</option>
            </Select>
          </div>
          <div>
            <label className="text-xs text-zinc-400">Assigned Trainer</label>
            <Select
              value={form.assigned_trainer_id}
              onChange={(e) => setForm({ ...form, assigned_trainer_id: e.target.value })}
              className="mt-1"
            >
              <option value="">No Trainer Assigned</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name} ({t.specialization})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-xs text-zinc-400">Batch Name</label>
            <Input
              value={form.batch_name}
              onChange={(e) => setForm({ ...form, batch_name: e.target.value })}
              placeholder="Early Bird PT"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Start Time *</label>
            <Input
              type="time"
              required
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">End Time *</label>
            <Input
              type="time"
              required
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="mt-1"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-zinc-400 block mb-2">Workout Days</label>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => {
              const active = daysOfWeek.includes(day);
              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                      : 'bg-[#141820] border-white/10 text-zinc-400'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-white">3. Membership Plan & Emergency</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-zinc-400">Plan Name</label>
            <Input
              value={form.plan_name}
              onChange={(e) => setForm({ ...form, plan_name: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Membership Fee (₹) *</label>
            <Input
              type="number"
              required
              value={feeAmount}
              onChange={(e) => setFeeAmount(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Payment Status</label>
            <Select
              value={form.payment_status}
              onChange={(e) => setForm({ ...form, payment_status: e.target.value })}
              className="mt-1"
            >
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
            </Select>
          </div>
          <div>
            <label className="text-xs text-zinc-400">Start Date *</label>
            <Input
              type="date"
              required
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Expiry Date *</label>
            <Input
              type="date"
              required
              value={form.expiry_date}
              onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Emergency Contact Name</label>
            <Input
              value={form.emergency_contact_name}
              onChange={(e) => setForm({ ...form, emergency_contact_name: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Emergency Contact Phone</label>
            <Input
              value={form.emergency_contact_phone}
              onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })}
              className="mt-1"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-zinc-400">Additional Notes</label>
          <Textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Medical history, goals, or preferences..."
            className="mt-1"
          />
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Creating Member...' : 'Save Member'}
        </Button>
      </div>
    </form>
  );
}
