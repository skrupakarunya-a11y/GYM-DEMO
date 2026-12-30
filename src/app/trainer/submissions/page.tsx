import { requirePageAuth } from '@/lib/auth';
import { getMealSubmissions } from '@/lib/data-service';
import { SubmissionsTrackerClient } from '@/components/shared/submissions-tracker-client';

export default async function TrainerSubmissionsPage() {
  const user = await requirePageAuth(['trainer']);
  const submissions = await getMealSubmissions({ trainerId: user.trainerId });
  return <SubmissionsTrackerClient initialSubmissions={submissions} />;
}
