'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { daysUntil, formatDateIST } from '@/lib/utils';
import type { MealCategory, MealSubmission, MembershipStatus, PaymentStatus } from '@/types/database';

export function DietProgressRings({
  todaySubmissions,
}: {
  todaySubmissions: MealSubmission[];
}) {
  const meals: MealCategory[] = ['breakfast', 'lunch', 'dinner'];
  const completedCount = meals.filter((m) =>
    todaySubmissions.some((s) => s.meal_category === m && s.status === 'submitted')
  ).length;
  const allComplete = completedCount === 3;

  return (
    <Card
      className={`overflow-hidden ${
        allComplete ? 'border-rose-500/50 neon-glow' : 'border-white/[0.08]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-rose-500" />
            Interactive Daily Diet Rings
          </h2>
          <p className="text-xs text-zinc-400">
            Live meal photo status synced from WhatsApp &amp; Member Portal ({completedCount}/3)
          </p>
        </div>
        {allComplete && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-500/40 px-3 py-1 text-xs font-semibold text-rose-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            All 3 Meals Logged Today!
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {meals.map((meal, idx) => {
          const sub = todaySubmissions.find((s) => s.meal_category === meal);
          const done = sub?.status === 'submitted';
          const radius = 36;
          const circumference = 2 * Math.PI * radius;

          return (
            <div
              key={meal}
              className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-[#10141c] p-4"
            >
              <div className="relative h-24 w-24 flex items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="6"
                  />
                  <motion.circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke={done ? '#9f1239' : '#f59e0b'}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{
                      strokeDashoffset: done ? 0 : circumference * 0.72,
                    }}
                    transition={{ duration: 0.9, delay: idx * 0.12, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  {done ? (
                    <CheckCircle2 className="h-6 w-6 text-rose-500" />
                  ) : (
                    <Clock className="h-5 w-5 text-amber-400" />
                  )}
                </div>
              </div>
              <span className="mt-2 text-xs font-bold uppercase tracking-wider text-white">
                {meal}
              </span>
              <span
                className={`text-[11px] capitalize ${
                  done ? 'text-rose-500' : 'text-amber-300'
                }`}
              >
                {sub?.status || 'pending'}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function MembershipTimelineRing({
  startDate,
  expiryDate,
  status,
  paymentStatus,
}: {
  startDate: string;
  expiryDate: string;
  status: MembershipStatus;
  paymentStatus: PaymentStatus;
}) {
  const remaining = daysUntil(expiryDate);
  const startMs = new Date(`${startDate}T00:00:00+05:30`).getTime();
  const endMs = new Date(`${expiryDate}T00:00:00+05:30`).getTime();
  const totalDays = Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60 * 24)));
  const pct = remaining <= 0 ? 0 : Math.min(100, Math.round((remaining / totalDays) * 100));

  const ringColor =
    status === 'expired'
      ? '#ef4444'
      : status === 'expiring_soon' || status === 'payment_pending'
      ? '#f59e0b'
      : '#9f1239';

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <Card className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-28 w-28 shrink-0 flex items-center justify-center">
        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="7"
          />
          <motion.circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-black text-white">
            {remaining < 0 ? 0 : remaining}
          </span>
          <span className="text-[10px] uppercase text-zinc-400">Days Left</span>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs w-full">
        <div className="rounded-xl bg-[#12161f] p-3 border border-white/[0.06]">
          <span className="text-zinc-500 block">Start Date</span>
          <strong className="text-white">{formatDateIST(startDate)}</strong>
        </div>
        <div className="rounded-xl bg-[#12161f] p-3 border border-white/[0.06]">
          <span className="text-zinc-500 block">Expiry Date</span>
          <strong className="text-white">{formatDateIST(expiryDate)}</strong>
        </div>
        <div className="rounded-xl bg-[#12161f] p-3 border border-white/[0.06]">
          <span className="text-zinc-500 block">Membership</span>
          <strong className="capitalize" style={{ color: ringColor }}>
            {status.replace('_', ' ')}
          </strong>
        </div>
        <div className="rounded-xl bg-[#12161f] p-3 border border-white/[0.06]">
          <span className="text-zinc-500 block">Payment</span>
          <strong className="text-white capitalize">{paymentStatus}</strong>
        </div>
      </div>
    </Card>
  );
}
