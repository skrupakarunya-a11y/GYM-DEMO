'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Bell, CheckCheck } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { formatDateIST } from '@/lib/utils';
import type { AppNotification } from '@/types/database';

export function NotificationsClient({
  initialNotifications,
}: {
  initialNotifications: AppNotification[];
}) {
  const [items, setItems] = useState(initialNotifications);

  async function markAllRead() {
    const res = await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toast.success('All notifications marked read');
    }
  }

  async function markOne(id: string) {
    const res = await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Notification Center</h1>
          <p className="text-sm text-zinc-400">Alerts for expiries, payments, and meal compliance.</p>
        </div>
        <Button variant="outline" onClick={markAllRead}>
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </Button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <Card className="py-10 text-center text-sm text-zinc-500">No notifications yet.</Card>
        ) : (
          items.map((n) => (
            <Card
              key={n.id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.is_read ? 'opacity-70' : 'border-rose-500/25'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-rose-500/15 p-2 text-rose-500">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white text-sm">{n.title}</h3>
                    {!n.is_read && <Badge variant="lime">New</Badge>}
                  </div>
                  <p className="text-xs text-zinc-300 mt-1">{n.message}</p>
                  <p className="text-[11px] text-zinc-500 mt-1">{formatDateIST(n.created_at)}</p>
                </div>
              </div>
              {!n.is_read && (
                <Button size="sm" variant="outline" onClick={() => markOne(n.id)}>
                  Mark Read
                </Button>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
