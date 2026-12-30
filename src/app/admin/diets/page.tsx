import { getDietPlansWithMeals, getMembersWithDetails } from '@/lib/data-service';
import { DietManagerClient } from '@/components/shared/diet-manager-client';

export default async function AdminDietsPage() {
  const [members, plans] = await Promise.all([
    getMembersWithDetails(),
    getDietPlansWithMeals(),
  ]);
  const ptMembers = members.filter((m) => m.training_type === 'personal' && m.diet_enabled);

  return <DietManagerClient ptMembers={ptMembers} initialPlans={plans} />;
}
