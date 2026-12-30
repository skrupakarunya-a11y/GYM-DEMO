'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Save, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import type { GymSettings } from '@/types/database';

export function SettingsClient({
  initialSettings,
  supabaseReady,
  whatsappReady,
}: {
  initialSettings: GymSettings;
  supabaseReady: boolean;
  whatsappReady: boolean;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gymSettings: settings }),
    });
    setSaving(false);
    if (!res.ok) return toast.error('Failed to save settings');
    toast.success('Gym settings updated');
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Gym Branding & Settings</h1>
        <p className="text-sm text-zinc-400">
          Edit gym name, UPI billing configuration, default fees, and inspect integration status.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-white">Branding & Fees</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-zinc-400">Gym Name *</label>
              <Input
                required
                value={settings.gym_name}
                onChange={(e) => setSettings({ ...settings, gym_name: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Tagline</label>
              <Input
                value={settings.tagline || ''}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Default Regular Monthly Fee (₹)</label>
              <Input
                type="number"
                value={settings.default_monthly_fee}
                onChange={(e) =>
                  setSettings({ ...settings, default_monthly_fee: Number(e.target.value) })
                }
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Default Personal Training Fee (₹)</label>
              <Input
                type="number"
                value={settings.default_pt_fee}
                onChange={(e) =>
                  setSettings({ ...settings, default_pt_fee: Number(e.target.value) })
                }
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">UPI ID</label>
              <Input
                value={settings.upi_id || ''}
                onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Custom UPI QR Image URL (optional)</label>
              <Input
                value={settings.upi_qr_url || ''}
                onChange={(e) => setSettings({ ...settings, upi_qr_url: e.target.value })}
                placeholder="https://..."
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Support Phone</label>
              <Input
                value={settings.support_phone || ''}
                onChange={(e) => setSettings({ ...settings, support_phone: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Gym Address</label>
              <Input
                value={settings.address || ''}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-zinc-300 pt-2">
            <input
              type="checkbox"
              checked={settings.razorpay_enabled}
              onChange={(e) => setSettings({ ...settings, razorpay_enabled: e.target.checked })}
              className="h-4 w-4 accent-rose-500"
            />
            Enable Razorpay Payment Links (requires RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET)
          </label>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </Card>
      </form>

      <Card className="space-y-3">
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <ShieldCheck className="h-4 w-4 text-rose-500" />
          Environment & Integration Status
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-[#141820] p-3 border border-white/[0.06]">
            <span>Supabase PostgreSQL & Auth</span>
            <Badge variant={supabaseReady ? 'success' : 'warning'}>
              {supabaseReady ? 'Configured' : 'Missing .env.local'}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[#141820] p-3 border border-white/[0.06]">
            <span>WhatsApp Business Cloud API</span>
            <Badge variant={whatsappReady ? 'success' : 'warning'}>
              {whatsappReady ? 'Configured' : 'Demo Mode'}
            </Badge>
          </div>
        </div>
        <p className="text-xs text-zinc-400">
          Required keys in <code>.env.local</code>: <code>NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code>,{' '}
          <code>WHATSAPP_ACCESS_TOKEN</code>, <code>WHATSAPP_PHONE_NUMBER_ID</code>,{' '}
          <code>WHATSAPP_VERIFY_TOKEN</code>, and <code>CRON_SECRET</code>.
        </p>
      </Card>
    </div>
  );
}
