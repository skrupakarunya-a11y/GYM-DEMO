'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function AnimatedNumber({ value, prefix = '' }: { value: number; prefix?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(value);
      return;
    }
    let start = 0;
    const duration = 650;
    const startTime = performance.now();

    let rafId: number;
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * value);
      setDisplay(start);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span>
      {prefix}
      {display.toLocaleString('en-IN')}
    </span>
  );
}

export function TiltStatCard({
  label,
  value,
  href,
  tone = 'text-white',
  progress = 100,
  icon,
  index = 0,
}: {
  label: string;
  value: number;
  href: string;
  tone?: string;
  progress?: number;
  icon: React.ReactNode;
  index?: number;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7 });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="transition-transform duration-150"
    >
      <Link
        href={href}
        className="group block rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#11151e] to-[#090b10] p-4 hover:border-rose-500/45 hover:shadow-[0_0_26px_-8px_rgba(159, 18, 57,0.4)] transition-all"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">
            {label}
          </span>
          <span className="transition-transform duration-200 group-hover:scale-110">{icon}</span>
        </div>
        <div className={cn('mt-2 text-2xl font-black tracking-tight', tone)}>
          <AnimatedNumber value={value} />
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
            transition={{ duration: 0.7, delay: index * 0.05 }}
            className="h-full rounded-full bg-gradient-to-r from-rose-800 to-rose-500"
          />
        </div>
      </Link>
    </motion.div>
  );
}
