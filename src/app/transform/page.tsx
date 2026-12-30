'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Flame, MapPin, Phone, Sparkles } from 'lucide-react';

export default function TransformMobilePage() {
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null);
  const [goal, setGoal] = useState<'Fat Loss' | 'Muscle Gain' | 'Personal Training' | 'Online Coaching'>('Personal Training');

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-5 py-10 text-white overflow-x-clip">
      {/* Subtle radial glow */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(159,18,57,0.28),transparent_55%)]" />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-sm rounded-3xl border border-white/10 bg-[#0d1018]/90 p-7 text-center shadow-2xl backdrop-blur-xl"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-700 to-rose-950 border border-rose-400/30 shadow-lg shadow-rose-950/50">
          <Flame className="h-7 w-7 text-rose-200" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-rose-400">
          IRONCORE · TEAM MUSCLE FITNESS
        </p>

        <AnimatePresence mode="wait">
          {answer === null && (
            <motion.div
              key="question"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-4 space-y-6"
            >
              <h1 className="text-3xl font-black tracking-tight text-white leading-tight">
                Do you want to transform?
              </h1>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Your Day 1 starts with one decision. Tell us where you&apos;re at right now.
              </p>

              <div className="grid gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAnswer('yes')}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-700 to-rose-900 font-bold text-white shadow-lg shadow-rose-950/50 active:scale-95 transition-transform cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Yes, I want to transform!
                </button>
                <button
                  type="button"
                  onClick={() => setAnswer('no')}
                  className="flex h-11 w-full items-center justify-center rounded-2xl border border-white/15 bg-white/[0.03] text-sm font-medium text-zinc-300 active:scale-95 transition-transform cursor-pointer"
                >
                  Not right now
                </button>
              </div>
            </motion.div>
          )}

          {answer === 'yes' && (
            <motion.div
              key="yes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 space-y-5"
            >
              <h2 className="text-2xl font-black text-white">
                It is just a beginning!
              </h2>
              <p className="text-xs text-zinc-300">
                Choose your focus and connect directly with Coach{' '}
                <strong className="text-rose-300">Mohammed Rahemathkhan</strong>:
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {(
                  ['Personal Training', 'Fat Loss', 'Muscle Gain', 'Online Coaching'] as const
                ).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setGoal(item)}
                    className={`rounded-xl border px-3 py-2.5 font-semibold transition-all cursor-pointer ${
                      goal === item
                        ? 'border-rose-500 bg-rose-900/50 text-white'
                        : 'border-white/10 bg-white/[0.03] text-zinc-400'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="grid gap-2.5 pt-1">
                <a
                  href="https://www.teammusclefitness.com/plans"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-700 to-rose-900 font-bold text-white shadow-lg"
                >
                  <span>View Membership Plans</span>
                  <ExternalLink className="h-4 w-4" />
                </a>

                <a
                  href={`https://wa.me/917702553859?text=${encodeURIComponent(
                    `Hello Coach! I scanned the QR code and I want to transform. My goal: ${goal}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/40 text-sm font-semibold text-white"
                >
                  <span>Start on WhatsApp</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href="tel:07702553859"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] text-sm font-semibold text-white"
                >
                  <Phone className="h-4 w-4 text-rose-400" />
                  <span>Call 077025 53859</span>
                </a>

                <a
                  href="https://maps.app.goo.gl/7U11gSJCbmX8zScS9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-full items-center justify-center gap-1.5 text-xs text-zinc-400 hover:text-white"
                >
                  <MapPin className="h-3.5 w-3.5 text-rose-400" />
                  <span>Bowenpally, Hyderabad</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => setAnswer(null)}
                className="text-[11px] text-zinc-500 underline cursor-pointer"
              >
                ← Back
              </button>
            </motion.div>
          )}

          {answer === 'no' && (
            <motion.div
              key="no"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 space-y-5"
            >
              <h2 className="text-xl font-bold text-white">
                Day 1 will be waiting for you.
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Whenever you&apos;re ready to take the first step, we&apos;re here at Team Muscle
                Fitness, Bowenpally.
              </p>
              <button
                type="button"
                onClick={() => setAnswer(null)}
                className="flex h-11 w-full items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-900/30 text-sm font-semibold text-white cursor-pointer"
              >
                Actually, I&apos;m ready!
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
