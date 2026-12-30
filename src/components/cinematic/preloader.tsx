'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const INTRO_BEATS = [
  { text: 'HEY.', sub: 'IRONCORE FITNESS', bg: 'bg-[#08090d]', accent: 'text-violet-400' },
  { text: 'BUILT FOR YOU.', sub: 'EVERY REP · EVERY DAY', bg: 'bg-[#0c0e18]', accent: 'text-sky-400' },
  { text: '2026 CRUNCHED.', sub: 'BEYOND LIMITS', bg: 'bg-[#08090d]', accent: 'text-white' },
];

export function CinematicPreloader() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [beatIdx, setBeatIdx] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = sessionStorage.getItem('ironcore_intro_seen');
    if (reduced || seen) return;

    setVisible(true);
    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 14) + 9;
      if (current >= 66) setBeatIdx(2);
      else if (current >= 33) setBeatIdx(1);

      if (current >= 100) {
        current = 100;
        setProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          sessionStorage.setItem('ironcore_intro_seen', '1');
          setVisible(false);
        }, 320);
      } else {
        setProgress(current);
      }
    }, 70);

    return () => clearInterval(interval);
  }, []);

  function skipIntro() {
    sessionStorage.setItem('ironcore_intro_seen', '1');
    setVisible(false);
  }

  const beat = INTRO_BEATS[beatIdx];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 transition-colors duration-200 ${beat.bg}`}
        >
          <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-rose-500/15 blur-[130px]" />

          <motion.div
            key={beatIdx}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 flex flex-col items-center text-center"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-rose-800 text-black shadow-xl shadow-rose-500/30">
              <svg
                viewBox="0 0 24 24"
                className="h-8 w-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6.5 6.5v11" />
                <path d="M17.5 6.5v11" />
                <path d="M3.5 9v6" />
                <path d="M20.5 9v6" />
                <path d="M6.5 12h11" />
              </svg>
            </div>

            <h1 className={`mt-5 text-3xl sm:text-5xl font-black tracking-tight ${beat.accent}`}>
              {beat.text}
            </h1>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.35em] text-zinc-300">
              {beat.sub}
            </p>

            <div className="mt-8 h-[2px] w-64 sm:w-80 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-[#fb7185] via-[#9f1239] to-rose-200 shadow-[0_0_12px_#9f1239]"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'easeOut', duration: 0.1 }}
              />
            </div>

            <div className="mt-3 flex w-64 sm:w-80 items-center justify-between text-xs font-mono text-zinc-400">
              <span>IRONCORE 2026</span>
              <span className="text-rose-500 font-bold">{progress}%</span>
            </div>

            <button
              type="button"
              onClick={skipIntro}
              className="mt-8 text-[11px] uppercase tracking-widest text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Skip Intro →
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
