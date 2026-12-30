'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Badge, Button, Card, ConfirmDialog, Input, Select } from '@/components/ui/primitives';
import { formatCurrencyINR, formatDateIST, formatTime12h } from '@/lib/utils';
import type { MemberWithDetails } from '@/types/database';

const PAGE_SIZE = 8;

export function MembersTable({ initialMembers }: { initialMembers: MemberWithDetails[] }) {
  const router = useRouter();
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState('');
  const [trainingFilter, setTrainingFilter] = useState<'all' | 'personal' | 'regular'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [spotlight, setSpotlight] = useState<MemberWithDetails | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MemberWithDetails | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members
      .filter((m) => {
        if (
          q &&
          !m.full_name.toLowerCase().includes(q) &&
          !m.phone.includes(q) &&
          !m.member_code.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (trainingFilter !== 'all' && m.training_type !== trainingFilter) return false;
        if (statusFilter !== 'all') {
          const msStatus = m.membership?.membership_status || 'expired';
          if (msStatus !== statusFilter) return false;
        }
        return true;
      })
      .sort((a, b) =>
        sortAsc ? a.full_name.localeCompare(b.full_name) : b.full_name.localeCompare(a.full_name)
      );
  }, [members, search, trainingFilter, statusFilter, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/members/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Failed to delete member');
        setDeleting(false);
        return;
      }
      setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (spotlight?.id === deleteTarget.id) setSpotlight(null);
      toast.success(`${deleteTarget.full_name} removed`);
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error('Network error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, phone, or ID..."
              className="pl-10"
            />
          </div>
          <Select
            value={trainingFilter}
            onChange={(e) => {
              setTrainingFilter(e.target.value as 'all' | 'personal' | 'regular');
              setPage(1);
            }}
          >
            <option value="all">All Training Types</option>
            <option value="personal">Personal Training</option>
            <option value="regular">Regular Training</option>
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Membership Statuses</option>
            <option value="active">Active</option>
            <option value="expiring_soon">Expiring Soon</option>
            <option value="payment_pending">Payment Pending</option>
            <option value="expired">Expired</option>
          </Select>
          <Link href="/admin/members/add" className="w-full">
            <Button className="w-full">
              <Plus className="h-4 w-4" />
              Add New Member
            </Button>
          </Link>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-[#12161f] text-xs uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">
                  <button
                    onClick={() => setSortAsc(!sortAsc)}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Member <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3.5">Training</th>
                <th className="px-4 py-3.5">Gym Timing</th>
                <th className="px-4 py-3.5">Expiry</th>
                <th className="px-4 py-3.5">Fee / Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                    No members match your filters.
                  </td>
                </tr>
              ) : (
                paged.map((m) => {
                  const msStatus = m.membership?.membership_status || 'expired';
                  const badgeVariant =
                    msStatus === 'active'
                      ? 'success'
                      : msStatus === 'expiring_soon' || msStatus === 'payment_pending'
                      ? 'warning'
                      : 'danger';
                  return (
                    <tr
                      key={m.id}
                      onClick={() => setSpotlight(m)}
                      className="group hover:bg-rose-500/[0.04] transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-300 group-hover:scale-105 transition-transform">
                            {m.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-white group-hover:text-rose-300 transition-colors">
                              {m.full_name}
                            </div>
                            <div className="text-xs text-zinc-400">
                              {m.member_code} • {m.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={m.training_type === 'personal' ? 'lime' : 'info'}>
                          {m.training_type === 'personal' ? 'Personal Training' : 'Regular'}
                        </Badge>
                        {m.trainer && (
                          <div className="mt-1 text-xs text-zinc-400">{m.trainer.full_name}</div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-300">
                        {m.timing ? (
                          <>
                            <div className="font-medium text-white">
                              {formatTime12h(m.timing.start_time)} –{' '}
                              {formatTime12h(m.timing.end_time)}
                            </div>
                            <div className="text-zinc-500">{m.timing.batch_name}</div>
                          </>
                        ) : (
                          'Not assigned'
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-300">
                        {formatDateIST(m.membership?.expiry_date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-xs font-medium text-white">
                          {formatCurrencyINR(m.membership?.fee_amount || 0)}
                        </div>
                        <Badge variant={badgeVariant} className="mt-1 capitalize">
                          {msStatus.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-2">
                          <Link href={`/admin/members/${m.id}`}>
                            <Button size="sm" variant="outline">
                              <Eye className="h-3.5 w-3.5" />
                              Profile
                            </Button>
                          </Link>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setDeleteTarget(m)}
                            aria-label={`Delete ${m.full_name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-3 text-xs text-zinc-400">
          <span>
            Showing {(page - 1) * PAGE_SIZE + (paged.length > 0 ? 1 : 0)}–
            {(page - 1) * PAGE_SIZE + paged.length} of {filtered.length} members
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span>
              Page {page} / {totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Signature Effect C: Member Spotlight Preview Modal */}
      <AnimatePresence>
        {spotlight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSpotlight(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-rose-500/30 bg-[#0b0e14] p-6 shadow-2xl neon-glow space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-lg font-black text-rose-300 border border-rose-500/40">
                    {spotlight.full_name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">{spotlight.full_name}</h3>
                      <Badge variant="lime">{spotlight.member_code}</Badge>
                    </div>
                    <p className="text-xs text-zinc-400">{spotlight.phone}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSpotlight(null)}
                  className="rounded-lg p-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs rounded-xl bg-[#12161f] p-4 border border-white/[0.06]">
                <div>
                  <span className="text-zinc-500 block">Training Type</span>
                  <strong className="text-rose-500 capitalize">{spotlight.training_type}</strong>
                </div>
                <div>
                  <span className="text-zinc-500 block">Assigned Trainer</span>
                  <strong className="text-white">{spotlight.trainer?.full_name || 'None'}</strong>
                </div>
                <div>
                  <span className="text-zinc-500 block">Gym Timing</span>
                  <strong className="text-white inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-rose-500" />
                    {spotlight.timing
                      ? `${formatTime12h(spotlight.timing.start_time)} – ${formatTime12h(
                          spotlight.timing.end_time
                        )}`
                      : 'Not set'}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 block">Membership Expiry</span>
                  <strong className="text-white">
                    {formatDateIST(spotlight.membership?.expiry_date)}
                  </strong>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setSpotlight(null)}>
                  Close
                </Button>
                <Link href={`/admin/members/${spotlight.id}`}>
                  <Button size="sm">
                    <Sparkles className="h-3.5 w-3.5" />
                    Open Full Profile
                  </Button>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Member?"
        description={`Are you sure you want to remove ${deleteTarget?.full_name}? This will also remove their membership and attendance records.`}
        confirmLabel="Delete Member"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
