import { notFound } from 'next/navigation';
import {
  getDietPlansWithMeals,
  getMemberById,
  getPayments,
  getTrainers,
} from '@/lib/data-service';
import { MemberDetailClient } from '@/components/admin/member-detail-client';

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [member, trainers, payments, dietPlans] = await Promise.all([
    getMemberById(id),
    getTrainers(),
    getPayments(id),
    getDietPlansWithMeals({ memberId: id }),
  ]);

  if (!member) {
    notFound();
  }

  return (
    <MemberDetailClient
      member={member}
      trainers={trainers}
      payments={payments}
      dietPlans={dietPlans}
    />
  );
}
