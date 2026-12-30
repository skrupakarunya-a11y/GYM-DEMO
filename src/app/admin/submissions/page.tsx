import { getMealSubmissions } from '@/lib/data-service';
import { SubmissionsTrackerClient } from '@/components/shared/submissions-tracker-client';

export default async function AdminSubmissionsPage() {
  const submissions = await getMealSubmissions();
  return <SubmissionsTrackerClient initialSubmissions={submissions} />;
}
