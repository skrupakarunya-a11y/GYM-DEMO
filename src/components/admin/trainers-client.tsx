'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, UserCheck, Users } from 'lucide-react';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui/primitives';
import type { MemberWithDetails, Trainer } from '@/types/database';

export function TrainersClient({
  initialTrainers,
  members,
}: {
  initialTrainers: Trainer[];
  members: MemberWithDetails[];
}) {
  const router = useRouter();
  const [trainers, setTrainers] = useState(initialTrainers);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    specialization: 'Strength & Conditioning',
    experience_years: '3',
    bio: '',
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/trainers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to add trainer');
        setSaving(false);
        return;
      }
      setTrainers((prev) => [...prev, data.trainer]);
      setForm({
        full_name: '',
        phone: '',
        email: '',
        specialization: 'Strength & Conditioning',
        experience_years: '3',
        bio: '',
      });
      setShowAdd(false);
      toast.success('Trainer added');
      router.refresh();
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(trainer: Trainer) {
    const res = await fetch('/api/trainers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: trainer.id, is_active: !trainer.is_active }),
    });
    if (res.ok) {
      setTrainers((prev) =>
        prev.map((t) => (t.id === trainer.id ? { ...t, is_active: !t.is_active } : t))
      );
      toast.success(`Trainer ${!trainer.is_active ? 'activated' : 'deactivated'}`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Trainers</h1>
          <p className="text-sm text-zinc-400">Manage coaches and assigned Personal Training clients.</p>
        </div>
        <Button onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4" />
          Add Trainer
        </Button>
      </div>

      {showAdd && (
        <Card>
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="text-base font-semibold text-white">New Trainer</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Input
                required
                placeholder="Full Name *"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
              <Input
                required
                placeholder="Phone Number *"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <Input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                placeholder="Specialization"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Experience (Years)"
                value={form.experience_years}
                onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
              />
            </div>
            <Textarea
              rows={2}
              placeholder="Coach bio & certifications..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Create Trainer'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trainers.map((t) => {
          const assignedCount = members.filter((m) => m.assigned_trainer_id === t.id).length;
          return (
            <Card key={t.id} className="flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300 font-bold">
                      {t.full_name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{t.full_name}</h3>
                      <p className="text-xs text-zinc-400">{t.specialization}</p>
                    </div>
                  </div>
                  <Badge variant={t.is_active ? 'success' : 'danger'}>
                    {t.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="mt-3 text-xs text-zinc-400 line-clamp-2">{t.bio || 'Certified Gym Coach'}</p>
                <div className="mt-4 flex items-center gap-4 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-rose-500" />
                    {assignedCount} Assigned
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 text-sky-400" />
                    {t.experience_years || 0} yrs exp
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                <span className="text-xs text-zinc-500">{t.phone}</span>
                <Button size="sm" variant="outline" onClick={() => toggleActive(t)}>
                  {t.is_active ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
