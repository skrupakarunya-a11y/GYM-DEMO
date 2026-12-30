'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CrunchedRecapProps {
  memberNames: string[];
  totalMembers: number;
  activeMembers: number;
}

export function CrunchedRecap({
  memberNames,
  totalMembers,
  activeMembers,
}: CrunchedRecapProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  const namesList =
    memberNames.length > 0 ? memberNames : ['RAHUL', 'PRIYA', 'ARJUN', 'SNEHA', 'TEAM MUSCLE'];
  const featuredName = namesList[0]?.split(' ')[0] || 'Rahul';

  const scenes = [
    {
      id: 's1',
      tag: '01 · GREETING',
      title: 'HEY.',
      subtitle: 'IRONCORE FITNESS — BEYOND LIMITS',
      bg: 'from-[#050608] via-[#0d1117] to-[#050608]',
      accent: 'text-[#9f1239]',
      tape: false,
    },
    {
      id: 's2',
      tag: '02 · BUILT FOR YOU',
      title: namesList.slice(0, 4).map((n) => n.split(' ')[0].toUpperCase()).join(' · '),
      subtitle: `${totalMembers} MEMBERS STRONG · EVERY MEMBER MATTERS`,
      bg: 'from-[#14171f] via-[#1b1d24] to-[#0c0d12]',
      accent: 'text-white',
      tape: false,
    },
    {
      id: 's3',
      tag: '03 · TRANSFORMATION STORY',
      title: `${featuredName}, 12 weeks stronger.`,
      subtitle: 'COACHED BY MOHAMMED RAHEMATHKHAN · PERSONAL TRAINING',
      bg: 'from-[#9f1239] via-[#be123c] to-[#800020]',
      accent: 'text-[#050608]',
      darkText: true,
      tape: false,
    },
    {
      id: 's4',
      tag: '04 · LOOK BACK AT YOUR YEAR',
      title: '2026 IN REVIEW',
      subtitle: `${activeMembers} ACTIVE ATHLETES LOGGING DAILY WORKOUTS & MEALS`,
      bg: 'from-[#0b0d12] via-[#151822] to-[#050608]',
      accent: 'text-[#9f1239]',
      tape: false,
    },
    {
      id: 's5',
      tag: '05 · YOUR DISCIPLINE, CRUNCHED',
      title: '2026',
      subtitle: 'YOUR DISCIPLINE, CRUNCHED',
      bg: 'from-[#fb7185] via-[#f43f5e] to-[#e11d48]',
      accent: 'text-[#050608]',
      darkText: true,
      tape: true,
    },
    {
      id: 's6',
      tag: '06 · BEYOND LIMITS',
      title: 'IRONCORE FITNESS',
      subtitle: 'BEYOND LIMITS · 2026',
      bg: 'from-[#050608] via-[#111612] to-[#050608]',
      accent: 'text-[#9f1239]',
      tape: false,
    },
  ];

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !playing) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % scenes.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [playing, scenes.length]);

  const current = scenes[sceneIdx];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1b1d24] shadow-xl">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <Sparkles className="h-3.5 w-3.5 text-[#9f1239]" />
          <span>IRONCORE CRUNCHED 2026 — Live Kinetic Recap</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300 hover:text-white cursor-pointer"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => setSceneIdx((prev) => (prev + 1) % scenes.length)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300 hover:text-white cursor-pointer"
          >
            Next <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div
        className={cn(
          'relative flex min-h-[150px] flex-col items-center justify-center bg-gradient-to-r p-6 text-center transition-colors duration-500',
          current.bg
        )}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 1.02 }}
            transition={{ duration: 0.3 }}
            className="relative z-10 space-y-2"
          >
            <span
              className={cn(
                'inline-block text-[10px] font-bold uppercase tracking-[0.28em]',
                current.darkText ? 'text-black/70' : 'text-zinc-400'
              )}
            >
              {current.tag}
            </span>
            <h2
              className={cn(
                'text-2xl sm:text-4xl font-black tracking-tight',
                current.accent
              )}
            >
              {current.title}
            </h2>
            <p
              className={cn(
                'text-xs font-semibold tracking-widest uppercase',
                current.darkText ? 'text-black/80' : 'text-zinc-300'
              )}
            >
              {current.subtitle}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Layered tape wipe accent for Scene 5 */}
        {current.tape && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 -rotate-2 bg-[#9f1239]/90 py-1 text-[10px] font-black uppercase tracking-[0.35em] text-black shadow-lg">
            IRONCORE FITNESS · CRUNCHED 2026 · IRONCORE FITNESS
          </div>
        )}
      </div>

      {/* Scene progress pills */}
      <div className="flex items-center gap-1.5 px-5 py-2.5 bg-black/30">
        {scenes.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSceneIdx(idx)}
            aria-label={`Jump to ${s.tag}`}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-all cursor-pointer',
              idx === sceneIdx ? 'bg-[#9f1239]' : 'bg-white/15 hover:bg-white/30'
            )}
          />
        ))}
      </div>
    </div>
  );
}
