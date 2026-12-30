'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Dumbbell,
  MessageCircle,
  Plus,
  TrendingUp,
  User,
  Zap,
} from 'lucide-react';

export function AdminHero({ adminName }: { adminName: string }) {
  const [todayDate, setTodayDate] = useState('');

  useEffect(() => {
    setTodayDate(
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date())
    );
  }, []);

  const firstName = adminName.split(' ')[0] || 'Admin';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b0d14]/90 shadow-2xl"
    >
      {/* Background Athlete Image on the Right with Seamless Left Gradient Fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-right bg-no-repeat opacity-80 sm:opacity-95"
        style={{ backgroundImage: "url('/images/dashboard-hero.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0b10] via-[#0a0b10]/88 to-transparent lg:via-[#0a0b10]/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0b10]/90 via-transparent to-[#0a0b10]/40"
      />

      {/* Subtle Red Corner Light Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-red-600/20 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-red-600/25 blur-[90px]"
      />

      <div className="relative z-10 flex flex-col justify-between p-6 sm:p-8 lg:p-10 max-w-2xl space-y-6">
        {/* Top Date + Welcome Row */}
        <div className="flex flex-wrap items-center gap-4 border-b border-white/15 pb-3.5 text-xs sm:text-sm text-zinc-300">
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-400" />
            <span>{todayDate || 'Today'}</span>
          </span>
          <span className="h-3.5 w-[1px] bg-white/20" />
          <span className="inline-flex items-center gap-2">
            <User className="h-4 w-4 text-zinc-400" />
            <span>
              Welcome Back, <strong className="text-white">{firstName}</strong>
            </span>
          </span>
        </div>

        {/* Bold Athletic Headline */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black italic tracking-tight text-white leading-[1.05]">
            Ready to manage
            <br />
            <span className="text-red-500">your gym&apos;s</span>
            <br />
            peak performance?
          </h1>
          <div className="h-1 w-48 rounded-full bg-gradient-to-r from-red-600 via-red-500 to-transparent" />
        </div>

        {/* CTA Row */}
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <Link href="/admin/members/add">
            <button
              type="button"
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-6 py-3 text-sm font-bold text-white shadow-[0_0_28px_-4px_rgba(239,68,68,0.75)] hover:from-red-500 hover:to-rose-500 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Member</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </Link>

          <span className="hidden sm:inline-block h-6 w-[1px] bg-white/20" />

          <Link
            href="/admin/whatsapp"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-200 hover:text-red-400 transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-zinc-300" />
            <span>WhatsApp Automation</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Bottom 3 Feature Indicators */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-3 border-t border-white/10 max-w-md text-center">
          <Link
            href="/admin/members"
            className="group flex flex-col items-center gap-1.5 text-[11px] sm:text-xs text-zinc-300 hover:text-white transition-colors"
          >
            <Dumbbell className="h-4 w-4 text-zinc-300 group-hover:text-red-400 transition-colors" />
            <span className="leading-tight font-medium">
              Track
              <br />
              Members
            </span>
          </Link>
          <Link
            href="/admin/reports"
            className="group flex flex-col items-center gap-1.5 border-x border-white/10 px-1.5 sm:px-2 text-[11px] sm:text-xs text-zinc-300 hover:text-white transition-colors"
          >
            <TrendingUp className="h-4 w-4 text-zinc-300 group-hover:text-red-400 transition-colors" />
            <span className="leading-tight font-medium">
              Monitor
              <br />
              Progress
            </span>
          </Link>
          <Link
            href="/admin/payments"
            className="group flex flex-col items-center gap-1.5 text-[11px] sm:text-xs text-zinc-300 hover:text-white transition-colors"
          >
            <Zap className="h-4 w-4 text-zinc-300 group-hover:text-red-400 transition-colors" />
            <span className="leading-tight font-medium">
              Grow Your
              <br />
              Fitness Business
            </span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
