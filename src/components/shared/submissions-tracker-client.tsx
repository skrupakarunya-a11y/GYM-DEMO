'use client';

import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Calendar, Camera, MessageSquare } from 'lucide-react';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';
import { formatDateIST, getTodayIST } from '@/lib/utils';
import type { MealSubmission, Member } from '@/types/database';

type SubmissionRow = MealSubmission & { member?: Member | null };

export function SubmissionsTrackerClient({
  initialSubmissions,
}: {
  initialSubmissions: SubmissionRow[];
}) {
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [selectedDate, setSelectedDate] = useState(getTodayIST());
  const [mealFilter, setMealFilter] = useState<'all' | 'breakfast' | 'lunch' | 'dinner'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      if (selectedDate && s.submission_date !== selectedDate) return false;
      if (mealFilter !== 'all' && s.meal_category !== mealFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      return true;
    });
  }, [submissions, selectedDate, mealFilter, statusFilter]);

  async function saveFeedback(sub: SubmissionRow) {
    const feedback = feedbackMap[sub.id] ?? sub.trainer_feedback ?? '';
    const res = await fetch('/api/submissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: sub.id, trainer_feedback: feedback }),
    });
    if (!res.ok) {
      toast.error('Failed to save review');
      return;
    }
    setSubmissions((prev) =>
      prev.map((s) => (s.id === sub.id ? { ...s, trainer_feedback: feedback } : s))
    );
    toast.success('Feedback saved');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Diet Photo Submissions</h1>
          <p className="text-sm text-zinc-400">
            Calendar-based tracking of WhatsApp & portal meal photos. No fake submissions.
          </p>
        </div>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-rose-500 shrink-0" />
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <Select
            value={mealFilter}
            onChange={(e) =>
              setMealFilter(e.target.value as 'all' | 'breakfast' | 'lunch' | 'dinner')
            }
          >
            <option value="all">All Meals</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="pending">Pending</option>
            <option value="late">Late</option>
            <option value="missed">Missed</option>
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="py-12 text-center text-sm text-zinc-500">
          No meal submission records for {formatDateIST(selectedDate)}.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <Card key={s.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">{s.member?.full_name || 'Member'}</p>
                  <p className="text-xs text-zinc-400 capitalize">
                    {s.meal_category} • {formatDateIST(s.submission_date)}
                  </p>
                </div>
                <Badge
                  variant={
                    s.status === 'submitted'
                      ? 'success'
                      : s.status === 'late'
                      ? 'warning'
                      : s.status === 'missed'
                      ? 'danger'
                      : 'default'
                  }
                  className="capitalize"
                >
                  {s.status}
                </Badge>
              </div>

              <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#141820]">
                {s.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={s.photo_url}
                    alt={`${s.meal_category} submission`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-xs text-zinc-500">
                    <Camera className="h-6 w-6" />
                    <span>No photo received yet</span>
                  </div>
                )}
              </div>

              <div className="text-xs text-zinc-400 flex items-center justify-between">
                <span>Source: {s.source.toUpperCase()}</span>
                <span>
                  {s.submitted_at
                    ? new Date(s.submitted_at).toLocaleTimeString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Not submitted'}
                </span>
              </div>

              <div className="flex gap-2 pt-2 border-t border-white/[0.06]">
                <Input
                  placeholder="Trainer feedback..."
                  value={feedbackMap[s.id] ?? s.trainer_feedback ?? ''}
                  onChange={(e) => setFeedbackMap({ ...feedbackMap, [s.id]: e.target.value })}
                  className="h-8 text-xs"
                />
                <Button size="sm" variant="outline" onClick={() => saveFeedback(s)}>
                  <MessageSquare className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
