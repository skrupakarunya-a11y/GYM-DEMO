'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  Camera,
  ChevronDown,
  Clock,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  User,
  UserCheck,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/logo';
import { Button } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import type { SessionUser, UserRole } from '@/types/database';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  admin: [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Member', href: '/admin/members', icon: Users },
    { label: 'Trainer List', href: '/admin/trainers', icon: UserCheck },
    { label: 'Batch Schedule', href: '/admin/attendance', icon: CalendarCheck },
    { label: 'Diet Chart', href: '/admin/diets', icon: Utensils },
    { label: 'Meal Photos', href: '/admin/submissions', icon: Camera },
    { label: 'Memberships', href: '/admin/memberships', icon: Dumbbell },
    { label: 'Billing List', href: '/admin/payments', icon: CreditCard },
    { label: 'WhatsApp Auto', href: '/admin/whatsapp', icon: MessageSquare },
    { label: 'Notifications', href: '/admin/notifications', icon: Bell },
    { label: 'Report', href: '/admin/reports', icon: BarChart3 },
    { label: 'Setting', href: '/admin/settings', icon: Settings },
  ],
  trainer: [
    { label: 'Dashboard', href: '/trainer/dashboard', icon: LayoutDashboard },
    { label: 'My Members', href: '/trainer/members', icon: Users },
    { label: 'Diet Plans', href: '/trainer/diets', icon: Utensils },
    { label: 'Food Photos', href: '/trainer/submissions', icon: Camera },
  ],
  member: [
    { label: 'Dashboard', href: '/member/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', href: '/member/profile', icon: User },
    { label: 'Gym Timing', href: '/member/timing', icon: Clock },
    { label: 'Diet Plan', href: '/member/diet', icon: Utensils },
    { label: 'Meal Photos', href: '/member/submissions', icon: Camera },
    { label: 'Payments & UPI', href: '/member/payments', icon: CreditCard },
    { label: 'Notifications', href: '/member/notifications', icon: Bell },
  ],
};

export function AppShell({
  user,
  gymName,
  children,
}: {
  user: SessionUser;
  gymName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  const navItems = NAV_BY_ROLE[user.role];

  async function handleLogout() {
    setSigningOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (user.role === 'admin') {
      router.push('/admin/members');
    }
  }

  const SidebarBody = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-[#0c0e16]/90 backdrop-blur-xl">
      <div>
        <div className="flex items-center justify-between px-5 py-6">
          <BrandLogo gymName={gymName} />
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== `/${user.role}/dashboard` && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'group relative flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-[#ff641a] to-[#ff7b29] text-white shadow-lg shadow-orange-600/25'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110',
                    isActive ? 'text-white' : 'text-zinc-400 group-hover:text-orange-400'
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 space-y-3">
        {user.role === 'admin' && (
          <div className="rounded-2xl border border-white/[0.07] bg-[#23262f] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-medium">Automation</span>
              <span className="rounded-md bg-[#ff641a] px-2 py-0.5 text-[10px] font-bold text-white">
                PRO
              </span>
            </div>
            <div className="text-sm font-bold text-white">WhatsApp Cloud</div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#ff641a] to-amber-400" />
            </div>
            <Link href="/admin/whatsapp" className="block pt-1">
              <button
                type="button"
                className="w-full rounded-xl bg-zinc-200 py-2 text-xs font-bold text-zinc-900 hover:bg-white transition-colors cursor-pointer"
              >
                Open Control
              </button>
            </Link>
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-zinc-400 hover:text-white"
          onClick={handleLogout}
          disabled={signingOut}
        >
          <LogOut className="h-4 w-4" />
          <span>{signingOut ? 'Logging out...' : 'Log Out'}</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-transparent text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col border-r border-white/[0.08] bg-[#0c0e16]/90 backdrop-blur-xl">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] bg-[#0c0e16] border-r border-white/10 h-full overflow-y-auto">
            <SidebarBody isMobile />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-60 min-w-0">
        {user.isDemo && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-500/10 border-b border-amber-500/20 px-4 py-1.5 text-xs text-amber-200">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>
                <strong>DEMO MODE:</strong> Connect Supabase in <code>.env.local</code> for live
                persistence.
              </span>
            </div>
            {user.role === 'admin' && (
              <Link href="/admin/settings" className="underline font-semibold text-amber-300">
                Setup Guide
              </Link>
            )}
          </div>
        )}

        {/* Top Bar matching FitFlow screenshot */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.06] bg-[#0c0e16]/75 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-white/10 bg-[#23262f] p-2 text-zinc-300 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form onSubmit={handleSearchSubmit} className="relative w-full hidden sm:block">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find something here..."
                className="h-9 w-full rounded-full border border-white/[0.08] bg-[#22252d] pl-10 pr-4 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-orange-500/50 focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href={user.role === 'admin' ? '/admin/whatsapp' : '#'}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-orange-400 hover:bg-white/5 transition-colors"
              title="Quick Automation"
            >
              <Sparkles className="h-4 w-4" />
            </Link>

            <Link
              href={
                user.role === 'admin'
                  ? '/admin/notifications'
                  : user.role === 'member'
                  ? '/member/notifications'
                  : '/trainer/dashboard'
              }
              className="relative rounded-full p-2 text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#ff641a]" />
            </Link>

            <div className="flex items-center gap-2.5 pl-2 border-l border-white/[0.08]">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#ff641a] to-amber-500 text-xs font-bold text-white">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-semibold text-white">{user.fullName}</p>
                <p className="text-[11px] text-zinc-400 capitalize">{user.role}</p>
              </div>
              <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-zinc-500" />
            </div>
          </div>
        </header>

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 px-3 py-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
