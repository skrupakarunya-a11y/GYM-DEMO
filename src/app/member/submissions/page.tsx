import { requirePageAuth } from '@/lib/auth';
import { getMealSubmissions, getMemberById } from '@/lib/data-service';
import { MemberSubmissionsClient } from '@/components/member/member-submissions-client';
import { Card } from '@/components/ui/primitives';

export default async function MemberSubmissionsPage() {
  const user = await requirePageAuth(['member']);
  if (!user.memberId) {
    return <Card className="text-sm text-zinc-400">Member record not linked.</Card>;
  }
  const [member, submissions] = await Promise.all([
    getMemberById(user.memberId),
    getMealSubmissions({ memberId: user.memberId }),
  ]);

  return (
    <MemberSubmissionsClient
      memberId={user.memberId}
      dietEnabled={Boolean(member?.diet_enabled)}
      initialSubmissions={submissions}
    />
  );
}
