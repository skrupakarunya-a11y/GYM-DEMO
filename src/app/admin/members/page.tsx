import { getMembersWithDetails } from '@/lib/data-service';
import { MembersTable } from '@/components/admin/members-table';

export default async function AdminMembersPage() {
  const members = await getMembersWithDetails();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Member Management</h1>
        <p className="text-sm text-zinc-400">
          Search, filter, sort, and manage Personal Training and Regular members.
        </p>
      </div>
      <MembersTable initialMembers={members} />
    </div>
  );
}
