'use client';

import { useRouter } from 'next/navigation';
import { CreditCard, Dumbbell, UserCheck, Users } from 'lucide-react';
import {
  AdminDashboardCards,
  type ActivityItem,
  type StatCardProps,
} from '@/components/ui/admin-dashboard-cards';
import { formatCurrencyINR, formatDateIST } from '@/lib/utils';
import type {
  AppNotification,
  MealSubmission,
  Member,
  MemberWithDetails,
  MembershipPayment,
} from '@/types/database';

interface AdminDashboardSuiteProps {
  stats: {
    totalMembers: number;
    activeMembers: number;
    personalTrainingMembers: number;
    regularTrainingMembers: number;
    pendingPaymentsCount: number;
    monthlyNewMembers: number;
  };
  revenueChart: { month: string; revenue: number }[];
  growthChart: { month: string; personal: number; regular: number; total: number }[];
  recentRegistrations: MemberWithDetails[];
  recentPayments: (MembershipPayment & { member?: Member | null })[];
  recentSubmissions: (MealSubmission & { member?: Member | null })[];
  recentNotifications: AppNotification[];
}

export function AdminDashboardSuite({
  stats,
  revenueChart,
  growthChart,
  recentRegistrations,
  recentPayments,
  recentSubmissions,
  recentNotifications,
}: AdminDashboardSuiteProps) {
  const router = useRouter();

  const statCards: StatCardProps[] = [
    {
      label: 'Total Customers',
      value: stats.totalMembers,
      hint: `${stats.activeMembers} active memberships`,
      icon: Users,
      accent: 'primary',
      onClick: () => router.push('/admin/members'),
    },
    {
      label: 'Personal Training Customers',
      value: stats.personalTrainingMembers,
      hint: 'Diet & photo tracking enabled',
      icon: Dumbbell,
      accent: 'emerald',
      onClick: () => router.push('/admin/diets'),
    },
    {
      label: 'Regular Customers',
      value: stats.regularTrainingMembers,
      hint: 'Floor & batch access',
      icon: UserCheck,
      accent: 'blue',
      onClick: () => router.push('/admin/members'),
    },
    {
      label: 'Pending Payments',
      value: stats.pendingPaymentsCount,
      hint: 'Awaiting UPI verification',
      icon: CreditCard,
      accent: stats.pendingPaymentsCount > 0 ? 'amber' : 'emerald',
      onClick: () => router.push('/admin/payments'),
    },
  ];

  const revenueData = revenueChart.map((r) => ({
    label: r.month,
    value: r.revenue,
  }));

  const growthPoints = growthChart.map((g) => ({
    label: g.month,
    value: g.total,
  }));

  // Build unified RecentActivityCard feed from real DB records
  const activities: ActivityItem[] = [
    ...recentRegistrations.slice(0, 2).map((m) => ({
      id: `reg-${m.id}`,
      actor: m.full_name,
      action: 'created' as const,
      summary: `joined ${m.training_type === 'personal' ? 'Personal Training' : 'Regular'} (${m.member_code})`,
      when: formatDateIST(m.joining_date),
    })),
    ...recentPayments.slice(0, 2).map((p) => ({
      id: `pay-${p.id}`,
      actor: p.member?.full_name || 'Member',
      action: (p.payment_status === 'pending' ? 'alert' : 'order') as ActivityItem['action'],
      summary: `${p.payment_status === 'verified' ? 'paid' : 'submitted'} ${formatCurrencyINR(
        p.amount
      )} via ${p.payment_method.toUpperCase()}`,
      when: formatDateIST(p.payment_date),
    })),
    ...recentSubmissions.slice(0, 1).map((s) => ({
      id: `sub-${s.id}`,
      actor: s.member?.full_name || 'PT Member',
      action: 'updated' as const,
      summary: `${s.meal_category} meal photo status: ${s.status}`,
      when: formatDateIST(s.submission_date),
    })),
    ...recentNotifications.slice(0, 1).map((n) => ({
      id: `not-${n.id}`,
      actor: 'System Alert',
      action: 'alert' as const,
      summary: n.title,
      when: formatDateIST(n.created_at),
    })),
  ].slice(0, 6);

  return (
    <AdminDashboardCards
      stats={statCards}
      revenueData={revenueData}
      customerGrowth={{
        total: stats.activeMembers,
        monthlyNew: stats.monthlyNewMembers,
        eyebrow: `${stats.personalTrainingMembers} PT · ${stats.regularTrainingMembers} REG`,
        distribution: {
          personal: stats.personalTrainingMembers,
          regular: stats.regularTrainingMembers,
        },
        points: growthPoints,
      }}
      activities={activities}
      onViewAllActivities={() => router.push('/admin/notifications')}
    />
  );
}
