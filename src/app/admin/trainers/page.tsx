import { getMembersWithDetails, getTrainers } from '@/lib/data-service';
import { TrainersClient } from '@/components/admin/trainers-client';

export default async function AdminTrainersPage() {
  const [trainers, members] = await Promise.all([getTrainers(), getMembersWithDetails()]);
  return <TrainersClient initialTrainers={trainers} members={members} />;
}
