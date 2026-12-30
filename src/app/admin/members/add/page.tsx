import { getGymSettings, getTrainers } from '@/lib/data-service';
import { AddMemberForm } from '@/components/admin/add-member-form';

export default async function AddMemberPage() {
  const [trainers, settings] = await Promise.all([getTrainers(), getGymSettings()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Add New Member</h1>
        <p className="text-sm text-zinc-400">
          Auto-generates Member ID, assigns custom gym timing, and sets up membership billing.
        </p>
      </div>
      <AddMemberForm
        trainers={trainers}
        defaultMonthlyFee={settings.default_monthly_fee}
        defaultPtFee={settings.default_pt_fee}
      />
    </div>
  );
}
