'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui/primitives';
import type { MemberWithDetails } from '@/types/database';

export function MemberProfileForm({ member }: { member: MemberWithDetails }) {
  const router = useRouter();
  const [phone, setPhone] = useState(member.phone);
  const [waNumber, setWaNumber] = useState(member.whatsapp_number);
  const [emName, setEmName] = useState(member.emergency_contact_name || '');
  const [emPhone, setEmPhone] = useState(member.emergency_contact_phone || '');
  const [optOut, setOptOut] = useState(member.whatsapp_opt_out);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`/api/members/${member.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        whatsapp_number: waNumber,
        emergency_contact_name: emName,
        emergency_contact_phone: emPhone,
        whatsapp_opt_out: optOut,
      }),
    });
    setSaving(false);
    if (!res.ok) return toast.error('Failed to update profile');
    toast.success('Profile updated');
    router.refresh();
  }

  return (
    <form onSubmit={handleSave}>
      <Card className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-zinc-400">Full Name</label>
            <Input value={member.full_name} disabled className="mt-1 opacity-70" />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Email</label>
            <Input value={member.email || ''} disabled className="mt-1 opacity-70" />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Phone Number</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs text-zinc-400">WhatsApp Number</label>
            <Input
              value={waNumber}
              onChange={(e) => setWaNumber(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Emergency Contact Name</label>
            <Input value={emName} onChange={(e) => setEmName(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Emergency Contact Phone</label>
            <Input value={emPhone} onChange={(e) => setEmPhone(e.target.value)} className="mt-1" />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-zinc-300 pt-2">
          <input
            type="checkbox"
            checked={optOut}
            onChange={(e) => setOptOut(e.target.checked)}
            className="h-4 w-4 accent-rose-500"
          />
          Opt out of daily promotional/motivational WhatsApp messages
        </label>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Contact Details'}
          </Button>
        </div>
      </Card>
    </form>
  );
}
