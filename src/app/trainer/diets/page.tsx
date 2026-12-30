import { requirePageAuth } from '@/lib/auth';
import { getDietPlansWithMeals, getMembersWithDetails } from '@/lib/data-service';
import { DietManagerClient } from '@/components/shared/diet-manager-client';

export default async function TrainerDietsPage() {
  const user = await requirePageAuth(['trainer']);
  const [members, plans] = await Promise.all([
    getMembersWithDetails({ trainerId: user.trainerId }),
    getDietPlansWithMeals({ trainerId: user.trainerId }),
  ]);
  const ptMembers = members.filter((m) => m.training_type === 'personal' && m.diet_enabled);

  return <DietManagerClient ptMembers={ptMembers} initialPlans={plans} />;
}
