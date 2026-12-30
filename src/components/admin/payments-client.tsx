'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { toast } from 'sonner';
import { CheckCircle2, CreditCard, Plus, QrCode, XCircle } from 'lucide-react';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';
import { buildUpiLink, formatCurrencyINR, formatDateIST } from '@/lib/utils';
import type { GymSettings, Member, MemberWithDetails, MembershipPayment } from '@/types/database';

type PaymentRow = MembershipPayment & { member?: Member | null };

export function PaymentsClient({
  initialPayments,
  members,
  gymSettings,
}: {
  initialPayments: PaymentRow[];
  members: MemberWithDetails[];
  gymSettings: GymSettings;
}) {
  const router = useRouter();
  const [payments, setPayments] = useState(initialPayments);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showRecord, setShowRecord] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    member_id: members[0]?.id || '',
    amount: String(gymSettings.default_monthly_fee || 1500),
    payment_method: 'upi',
    transaction_reference: '',
    notes: '',
    verify_immediately: true,
  });

  useEffect(() => {
    const upiId = gymSettings.upi_id || 'ironcore@upi';
    const link = buildUpiLink(upiId, gymSettings.gym_name, Number(form.amount) || 1500);
    QRCode.toDataURL(link, { width: 220, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [gymSettings.upi_id, gymSettings.gym_name, form.amount]);

  async function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to record payment');
        setSaving(false);
        return;
      }
      const member = members.find((m) => m.id === form.member_id) ?? null;
      setPayments((prev) => [{ ...data.payment, member }, ...prev]);
      setShowRecord(false);
      setForm((f) => ({ ...f, transaction_reference: '', notes: '' }));
      toast.success('Payment recorded');
      router.refresh();
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  }

  async function handleVerify(id: string, action: 'verify' | 'reject') {
    const res = await fetch('/api/payments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action, extend_days: action === 'verify' ? 30 : 0 }),
    });
    if (!res.ok) {
      toast.error('Verification failed');
      return;
    }
    setPayments((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, payment_status: action === 'verify' ? 'verified' : 'rejected' } : p
      )
    );
    toast.success(
      action === 'verify'
        ? 'Payment verified & membership extended by 30 days'
        : 'Payment rejected'
    );
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Payments & UPI Billing</h1>
          <p className="text-sm text-zinc-400">
            UPI QR collection, manual fee entry, and strict admin payment verification.
          </p>
        </div>
        <Button onClick={() => setShowRecord(!showRecord)}>
          <Plus className="h-4 w-4" />
          Record Manual Payment
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="flex flex-col items-center justify-center text-center space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <QrCode className="h-4 w-4 text-rose-500" />
            Gym UPI Payment QR
          </div>
          {gymSettings.upi_qr_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={gymSettings.upi_qr_url}
              alt="Gym UPI QR"
              className="h-48 w-48 rounded-xl border border-white/10 bg-white p-2 object-contain"
            />
          ) : qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt="Dynamic UPI QR"
              className="h-48 w-48 rounded-xl border border-white/10 bg-white p-2"
            />
          ) : null}
          <div className="text-xs text-zinc-400">
            UPI ID: <strong className="text-rose-300">{gymSettings.upi_id || 'ironcore@upi'}</strong>
          </div>
          <p className="text-[11px] text-zinc-500">
            Razorpay Payment Links: {gymSettings.razorpay_enabled ? 'Enabled' : 'Ready in Settings'}
          </p>
        </Card>

        <Card className="lg:col-span-2">
          {showRecord ? (
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <h2 className="text-base font-semibold text-white">Record Member Payment</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400">Member</label>
                  <Select
                    value={form.member_id}
                    onChange={(e) => setForm({ ...form, member_id: e.target.value })}
                    className="mt-1"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.full_name} ({m.member_code})
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Amount (₹)</label>
                  <Input
                    type="number"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Method</label>
                  <Select
                    value={form.payment_method}
                    onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                    className="mt-1"
                  >
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="razorpay">Razorpay</option>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-zinc-400">Transaction Reference / UTR</label>
                  <Input
                    value={form.transaction_reference}
                    onChange={(e) => setForm({ ...form, transaction_reference: e.target.value })}
                    placeholder="UTR / Ref ID"
                    className="mt-1"
                  />
                </div>
              </div>
              <Input
                placeholder="Notes (optional)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowRecord(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Verified Payment'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex h-full flex-col justify-center space-y-2 text-sm text-zinc-400">
              <div className="flex items-center gap-2 text-white font-semibold">
                <CreditCard className="h-4 w-4 text-rose-500" />
                Payment Verification Policy
              </div>
              <p>
                Members who submit a UPI transaction reference from their portal are marked{' '}
                <strong className="text-amber-300">Pending</strong>. Their membership is{' '}
                <strong>never auto-activated</strong> until an Admin verifies the UTR/reference
                below.
              </p>
            </div>
          )}
        </Card>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-[#141820] text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Method / Ref</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3.5 font-medium text-white">
                    {p.member?.full_name || 'Member'}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-zinc-400">
                    {formatDateIST(p.payment_date)}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-white">
                    {formatCurrencyINR(p.amount)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-zinc-300">
                    <span className="uppercase">{p.payment_method}</span>
                    {p.transaction_reference ? ` • ${p.transaction_reference}` : ''}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        p.payment_status === 'verified'
                          ? 'success'
                          : p.payment_status === 'rejected'
                          ? 'danger'
                          : 'warning'
                      }
                      className="capitalize"
                    >
                      {p.payment_status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {p.payment_status === 'pending' ? (
                      <div className="inline-flex gap-2">
                        <Button size="sm" onClick={() => handleVerify(p.id, 'verify')}>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verify
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleVerify(p.id, 'reject')}>
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-500">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
