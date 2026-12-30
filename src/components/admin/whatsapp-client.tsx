'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { MessageSquare, Play, Save, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui/primitives';
import { formatDateIST, getTodayIST } from '@/lib/utils';
import type {
  AutomationSettings,
  MemberWithDetails,
  WhatsAppMessageLog,
  WhatsAppTemplate,
} from '@/types/database';

export function WhatsAppClient({
  whatsappReady,
  initialAutomation,
  initialTemplates,
  initialLogs,
  members,
}: {
  whatsappReady: boolean;
  initialAutomation: AutomationSettings;
  initialTemplates: WhatsAppTemplate[];
  initialLogs: WhatsAppMessageLog[];
  members: MemberWithDetails[];
}) {
  const router = useRouter();
  const [auto, setAuto] = useState(initialAutomation);
  const [templates, setTemplates] = useState(initialTemplates);
  const [logs, setLogs] = useState(initialLogs);
  const [saving, setSaving] = useState(false);
  const [runningJob, setRunningJob] = useState<string | null>(null);

  const today = getTodayIST();
  const todayLogs = logs.filter((l) => l.created_at.slice(0, 10) === today);
  const sentToday = todayLogs.length;
  const successCount = todayLogs.filter((l) =>
    ['sent', 'delivered', 'read'].includes(l.status)
  ).length;
  const failedCount = todayLogs.filter((l) => l.status === 'failed').length;
  const pendingCount = todayLogs.filter((l) => l.status === 'pending').length;

  async function saveAutomation() {
    setSaving(true);
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ automationSettings: auto }),
    });
    setSaving(false);
    if (!res.ok) return toast.error('Failed to save automation settings');
    toast.success('Automation settings saved');
    router.refresh();
  }

  async function saveTemplate(tpl: WhatsAppTemplate) {
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ template: tpl }),
    });
    if (!res.ok) return toast.error('Failed to save template');
    toast.success(`Template "${tpl.display_name}" updated`);
  }

  async function runJob(job: string, meal?: string) {
    setRunningJob(job + (meal || ''));
    try {
      const res = await fetch('/api/cron/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job, meal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Job failed');
        return;
      }
      const s = data.summary;
      toast.success(
        `Job "${job}" completed: ${s.sent} sent, ${s.demo} demo-logged, ${s.failed} failed, ${s.skipped} skipped`
      );
      router.refresh();
      // Refresh logs in demo mode
      window.location.reload();
    } finally {
      setRunningJob(null);
    }
  }

  const switches: {
    key: keyof AutomationSettings;
    label: string;
    timeKey?: keyof AutomationSettings;
  }[] = [
    {
      key: 'daily_motivation_enabled',
      label: '1. Daily Motivational Messages',
      timeKey: 'daily_motivation_time',
    },
    { key: 'expiry_reminder_enabled', label: '2. Membership Expiry Reminders (≤ 3 days)' },
    {
      key: 'breakfast_request_enabled',
      label: '3. Breakfast Photo Requests',
      timeKey: 'breakfast_request_time',
    },
    {
      key: 'lunch_request_enabled',
      label: '4. Lunch Photo Requests',
      timeKey: 'lunch_request_time',
    },
    {
      key: 'dinner_request_enabled',
      label: '5. Dinner Photo Requests',
      timeKey: 'dinner_request_time',
    },
    { key: 'missing_meal_reminder_enabled', label: '6. Missing Meal Reminders' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">WhatsApp Business Cloud API</h1>
          <p className="text-sm text-zinc-400">
            Official Meta Cloud API automation, webhook logs, and template management.
          </p>
        </div>
        <Badge variant={whatsappReady ? 'success' : 'warning'} className="px-3 py-1">
          {whatsappReady ? 'Connected: Meta Cloud API' : 'Demo Mode (Credentials Missing)'}
        </Badge>
      </div>

      {!whatsappReady && (
        <Card className="border-amber-500/30 bg-amber-500/5 text-xs text-amber-200 flex items-start gap-3">
          <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>WhatsApp Credentials Missing:</strong> Set{' '}
            <code>WHATSAPP_ACCESS_TOKEN</code>, <code>WHATSAPP_PHONE_NUMBER_ID</code>, and{' '}
            <code>WHATSAPP_VERIFY_TOKEN</code> in <code>.env.local</code> for live Meta Cloud API
            dispatch. In Demo Mode, messages are logged honestly with status <code>demo</code> and
            never marked as delivered.
          </div>
        </Card>
      )}

      {/* Status Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Registered Numbers</span>
          <p className="text-xl font-bold text-white mt-1">{members.length}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Logged Today</span>
          <p className="text-xl font-bold text-rose-500 mt-1">{sentToday}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Successful</span>
          <p className="text-xl font-bold text-rose-400 mt-1">{successCount}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Failed</span>
          <p className="text-xl font-bold text-red-400 mt-1">{failedCount}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Pending</span>
          <p className="text-xl font-bold text-amber-400 mt-1">{pendingCount}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-zinc-400">Last Run</span>
          <p className="text-xs font-medium text-zinc-200 mt-2">
            {auto.last_automation_run_at ? formatDateIST(auto.last_automation_run_at) : 'Never'}
          </p>
        </Card>
      </div>

      {/* 6 Automation Switches + Manual Test Runners */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Automation Switches & Schedules</h2>
            <Button size="sm" onClick={saveAutomation} disabled={saving}>
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
          <div className="space-y-3">
            {switches.map((sw) => {
              const checked = Boolean(auto[sw.key]);
              return (
                <div
                  key={sw.key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#141820] p-3"
                >
                  <label className="flex items-center gap-3 text-sm text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => setAuto({ ...auto, [sw.key]: e.target.checked })}
                      className="h-4 w-4 accent-rose-500"
                    />
                    <span>{sw.label}</span>
                  </label>
                  {sw.timeKey && (
                    <Input
                      type="time"
                      value={String(auto[sw.timeKey]).slice(0, 5)}
                      onChange={(e) =>
                        setAuto({ ...auto, [sw.timeKey!]: `${e.target.value}:00` })
                      }
                      className="w-28 h-8 text-xs"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-white">Manual Job Triggers (Server-Side)</h2>
          <p className="text-xs text-zinc-400">
            Test server-side scheduled jobs on demand. Duplicate daily runs are automatically
            prevented per member using idempotent job keys.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              variant="outline"
              onClick={() => runJob('daily_motivation')}
              disabled={runningJob !== null}
            >
              <Play className="h-3.5 w-3.5 text-rose-500" />
              Run Daily Motivation
            </Button>
            <Button
              variant="outline"
              onClick={() => runJob('expiry_check')}
              disabled={runningJob !== null}
            >
              <Play className="h-3.5 w-3.5 text-amber-400" />
              Run Expiry Reminders
            </Button>
            <Button
              variant="outline"
              onClick={() => runJob('meal_requests', 'breakfast')}
              disabled={runningJob !== null}
            >
              <Play className="h-3.5 w-3.5 text-sky-400" />
              Send Breakfast Request
            </Button>
            <Button
              variant="outline"
              onClick={() => runJob('missing_meal_check', 'breakfast')}
              disabled={runningJob !== null}
            >
              <Play className="h-3.5 w-3.5 text-rose-400" />
              Send Missing Meal Alert
            </Button>
          </div>
        </Card>
      </div>

      {/* Templates */}
      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-white">Message Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl, idx) => (
            <div
              key={tpl.id}
              className="rounded-xl border border-white/[0.07] bg-[#141820] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">{tpl.display_name}</span>
                <Badge variant="lime">{tpl.training_scope}</Badge>
              </div>
              <Textarea
                rows={4}
                value={tpl.body_template}
                onChange={(e) => {
                  const val = e.target.value;
                  setTemplates((prev) =>
                    prev.map((t, i) => (i === idx ? { ...t, body_template: val } : t))
                  );
                }}
                className="text-xs"
              />
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-zinc-500">Meta: {tpl.meta_template_name}</span>
                <Button size="sm" variant="outline" onClick={() => saveTemplate(tpl)}>
                  Save Template
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Message Logs */}
      <Card className="p-0 overflow-hidden">
        <div className="px-4 py-3.5 border-b border-white/[0.07] flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-rose-500" />
          <h2 className="text-base font-semibold text-white">WhatsApp Message Logs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#141820] text-zinc-400 uppercase">
              <tr>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Direction</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    No WhatsApp messages logged yet. Click a manual trigger above to test.
                  </td>
                </tr>
              ) : (
                logs.slice(0, 30).map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 text-white">{l.recipient_phone}</td>
                    <td className="px-4 py-3 capitalize text-zinc-300">{l.direction}</td>
                    <td className="px-4 py-3 text-zinc-300 max-w-md truncate">
                      {l.message_body}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          l.status === 'sent' || l.status === 'delivered'
                            ? 'success'
                            : l.status === 'failed'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {l.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">{formatDateIST(l.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
