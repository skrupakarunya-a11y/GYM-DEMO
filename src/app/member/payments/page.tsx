import { requirePageAuth } from '@/lib/auth';
import { getGymSettings, getMemberById, getPayments } from '@/lib/data-service';
import { MemberPaymentsClient } from '@/components/member/member-payments-client';
import { Card } from '@/components/ui/primitives';

export default async function MemberPaymentsPage() {
  const user = await requirePageAuth(['member']);
  if (!user.memberId) {
    return <Card className="text-sm text-zinc-400">Member record not linked.</Card>;
  }
  const [member, gymSettings, payments] = await Promise.all([
    getMemberById(user.memberId),
    getGymSettings(),
    getPayments(user.memberId),
  ]);

  if (!member) {
    return <Card className="text-sm text-zinc-400">Member record not found.</Card>;
  }

  return (
    <MemberPaymentsClient
      member={member}
      gymSettings={gymSettings}
      initialPayments={payments}
    />
  );
}
