'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  gymName?: string;
  compact?: boolean;
  className?: string;
  onClick?: () => void;
}

export function BrandLogo({
  gymName = 'IRONCORE FITNESS',
  compact = false,
  className,
  onClick,
}: BrandLogoProps) {
  const [pulse, setPulse] = useState(false);
  const parts = gymName.trim().split(/\s+/);
  const primary = parts[0] || 'IRONCORE';
  const secondary = parts.slice(1).join(' ');

  function handleClick() {
    setPulse(true);
    setTimeout(() => setPulse(false), 450);
    onClick?.();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'group flex items-center gap-3 select-none text-left cursor-pointer transition-transform duration-200 active:scale-95',
        pulse && 'scale-105',
        className
      )}
    >
      <div
        className={cn(
          'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 via-rose-800 to-rose-950 text-black shadow-lg shadow-rose-500/25 transition-all duration-300 group-hover:scale-105',
          pulse && 'ring-4 ring-rose-500/40'
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6.5 6.5v11" />
          <path d="M17.5 6.5v11" />
          <path d="M3.5 9v6" />
          <path d="M20.5 9v6" />
          <path d="M6.5 12h11" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-sm sm:text-base font-extrabold tracking-wider text-white">
            {primary}
            {secondary ? <span className="text-rose-500"> {secondary}</span> : null}
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-400">
            Beyond Limits
          </span>
        </div>
      )}
    </button>
  );
}
