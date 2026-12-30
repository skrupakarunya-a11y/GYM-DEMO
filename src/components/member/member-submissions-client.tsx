'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Camera, Upload } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { DietProgressRings } from '@/components/cinematic/progress-rings';
import { formatDateIST, getTodayIST } from '@/lib/utils';
import type { MealCategory, MealSubmission } from '@/types/database';

export function MemberSubmissionsClient({
  memberId,
  dietEnabled,
  initialSubmissions,
}: {
  memberId: string;
  dietEnabled: boolean;
  initialSubmissions: MealSubmission[];
}) {
  const router = useRouter();
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [uploadingMeal, setUploadingMeal] = useState<MealCategory | null>(null);
  const today = getTodayIST();
  const todaySubs = submissions.filter((s) => s.submission_date === today);

  async function handleUpload(meal: MealCategory, file: File | null) {
    if (!file) return;
    setUploadingMeal(meal);
    try {
      const formData = new FormData();
      formData.append('member_id', memberId);
      formData.append('meal_category', meal);
      formData.append('photo', file);

      const res = await fetch('/api/submissions', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Upload failed');
        return;
      }
      setSubmissions((prev) => {
        const idx = prev.findIndex((s) => s.id === data.submission.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = data.submission;
          return copy;
        }
        return [data.submission, ...prev];
      });
      toast.success(`${meal.toUpperCase()} photo uploaded!`);
      router.refresh();
    } catch {
      toast.error('Upload error');
    } finally {
      setUploadingMeal(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Meal Photo Submissions</h1>
        <p className="text-sm text-zinc-400">
          Submit your Breakfast, Lunch, and Dinner photos here or via WhatsApp.
        </p>
      </div>

      {!dietEnabled && (
        <Card className="text-sm text-amber-300 border-amber-500/25 bg-amber-500/5">
          Diet photo tracking is enabled for Personal Training members by default. Contact the gym
          admin to upgrade to Personal Training.
        </Card>
      )}

      {dietEnabled && <DietProgressRings todaySubmissions={todaySubs} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['breakfast', 'lunch', 'dinner'] as MealCategory[]).map((meal) => {
          const todaySub = todaySubs.find((s) => s.meal_category === meal);
          const isSubmitted = todaySub?.status === 'submitted';

          return (
            <Card key={meal} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold uppercase text-rose-500">{meal}</span>
                <Badge variant={isSubmitted ? 'success' : 'warning'}>
                  {todaySub?.status || 'pending'}
                </Badge>
              </div>

              <div className="flex h-44 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#12161f]">
                {todaySub?.photo_url ? (
                  <motion.img
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35 }}
                    src={todaySub.photo_url}
                    alt={meal}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-xs text-zinc-500">
                    <Camera className="h-6 w-6" />
                    <span>No photo today</span>
                  </div>
                )}
              </div>

              <label className="block">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={!dietEnabled || uploadingMeal === meal}
                  onChange={(e) => handleUpload(meal, e.target.files?.[0] || null)}
                />
                <span
                  className={`flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                    dietEnabled
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer'
                      : 'border-white/10 bg-zinc-900 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingMeal === meal
                    ? 'Uploading...'
                    : isSubmitted
                    ? `Replace ${meal} photo`
                    : `Upload ${meal} photo`}
                </span>
              </label>

              {todaySub?.trainer_feedback && (
                <p className="rounded-lg bg-[#12161f] p-2.5 text-xs text-zinc-300 border border-white/[0.06]">
                  <strong>Trainer Feedback:</strong> {todaySub.trainer_feedback}
                </p>
              )}
            </Card>
          );
        })}
      </div>

      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-white">Submission History</h2>
        {submissions.length === 0 ? (
          <p className="text-xs text-zinc-500">No submissions recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {submissions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl bg-[#12161f] px-4 py-3 text-xs border border-white/[0.06]"
              >
                <div>
                  <span className="font-semibold text-white capitalize">{s.meal_category}</span>
                  <span className="text-zinc-400 ml-2">
                    {formatDateIST(s.submission_date)} • {s.source.toUpperCase()}
                  </span>
                </div>
                <Badge
                  variant={
                    s.status === 'submitted'
                      ? 'success'
                      : s.status === 'missed'
                      ? 'danger'
                      : 'warning'
                  }
                  className="capitalize"
                >
                  {s.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
