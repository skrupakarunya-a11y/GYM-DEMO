'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { toast } from 'sonner';
import { QrCode, Send } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { buildUpiLink, formatCurrencyINR, formatDateIST } from '@/lib/utils';
import type { GymSettings, MemberWithDetails, MembershipPayment } from '@/types/database';

export function MemberPaymentsClient({
  member,
  gymSettings,
  initialPayments,
}: {
  member: MemberWithDetails;
  gymSettings: GymSettings;
  initialPayments: MembershipPayment[];
}) {
  const router = useRouter();
  const [payments, setPayments] = useState(initialPayments);
  const [qrUrl, setQrUrl] = useState('');
  const [utr, setUtr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const feeAmount =
    member.membership?.fee_amount ||
    (member.training_type === 'personal'
      ? gymSettings.default_pt_fee
      : gymSettings.default_monthly_fee);

  useEffect(() => {
    const link = buildUpiLink(
      gymSettings.upi_id || 'ironcore@upi',
      gymSettings.gym_name,
      feeAmount,
      `${member.member_code} Renewal`
    );
    QRCode.toDataURL(link, { width: 220, margin: 1 })
      .then(setQrUrl)
      .catch(() => {});
  }, [gymSettings.upi_id, gymSettings.gym_name, feeAmount, member.member_code]);

  async function submitUtr(e: React.FormEvent) {
    e.preventDefault();
    if (!utr.trim()) return toast.error('Enter your UPI transaction reference / UTR');
    setSubmitting(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: member.id,
          amount: feeAmount,
          payment_method: 'upi',
          transaction_reference: utr.trim(),
          notes: 'Submitted by member via portal — awaiting admin verification',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Submission failed');
        return;
      }
      setPayments((prev) => [data.payment, ...prev]);
      setUtr('');
      toast.success('Payment reference submitted! Admin will verify and activate.');
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Membership & UPI Payments</h1>
        <p className="text-sm text-zinc-400">
          Scan the UPI QR code and submit your transaction reference for admin verification.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col items-center text-center space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <QrCode className="h-4 w-4 text-rose-500" />
            Pay {formatCurrencyINR(feeAmount)} via UPI
          </div>
          {gymSettings.upi_qr_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={gymSettings.upi_qr_url}
              alt="UPI QR"
              className="h-48 w-48 rounded-xl bg-white p-2 object-contain"
            />
          ) : qrUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrUrl} alt="UPI QR" className="h-48 w-48 rounded-xl bg-white p-2" />
          ) : null}
          <p className="text-xs text-zinc-300">
            UPI ID: <strong className="text-rose-500">{gymSettings.upi_id || 'ironcore@upi'}</strong>
          </p>
          <p className="text-xs text-zinc-400">
            Current Expiry: <strong className="text-white">{formatDateIST(member.membership?.expiry_date)}</strong>
          </p>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-white">Submit UPI Transaction Reference</h2>
          <p className="text-xs text-zinc-400">
            After paying via GPay, PhonePe, or Paytm, paste your 12-digit UTR / reference number
            below. Your membership will be renewed once the Admin verifies the payment.
          </p>
          <form onSubmit={submitUtr} className="space-y-3">
            <Input
              required
              placeholder="Enter 12-digit UPI UTR / Reference ID"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
            />
            <Button type="submit" disabled={submitting} className="w-full">
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit for Verification'}
            </Button>
          </form>
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-white">My Payment History</h2>
        {payments.length === 0 ? (
          <p className="text-xs text-zinc-500">No payments recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl bg-[#141820] px-4 py-3 text-xs border border-white/[0.06]"
              >
                <div>
                  <span className="font-semibold text-white">{formatCurrencyINR(p.amount)}</span>
                  <span className="text-zinc-400 ml-2">
                    {formatDateIST(p.payment_date)} • Ref: {p.transaction_reference || '—'}
                  </span>
                </div>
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
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
