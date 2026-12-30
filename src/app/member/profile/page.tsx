import { requirePageAuth } from '@/lib/auth';
import { getMemberById } from '@/lib/data-service';
import { Badge, Card } from '@/components/ui/primitives';
import { formatDateIST } from '@/lib/utils';
import { MemberProfileForm } from '@/components/member/member-profile-form';

export default async function MemberProfilePage() {
  const user = await requirePageAuth(['member']);
  const member = user.memberId ? await getMemberById(user.memberId) : null;

  if (!member) {
    return <Card className="text-sm text-zinc-400">Member profile not linked yet.</Card>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Profile</h1>
          <p className="text-sm text-zinc-400">
            Member ID: {member.member_code} • Joined {formatDateIST(member.joining_date)}
          </p>
        </div>
        <Badge variant="lime">{member.training_type === 'personal' ? 'Personal Training' : 'Regular'}</Badge>
      </div>

      <MemberProfileForm member={member} />
    </div>
  );
}
