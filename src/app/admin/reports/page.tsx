import {
  getAllAttendance,
  getMealSubmissions,
  getMembersWithDetails,
  getPayments,
  getTrainers,
} from '@/lib/data-service';
import { ReportsClient } from '@/components/admin/reports-client';

export default async function AdminReportsPage() {
  const [members, trainers, payments, attendance, submissions] = await Promise.all([
    getMembersWithDetails(),
    getTrainers(),
    getPayments(),
    getAllAttendance(),
    getMealSubmissions(),
  ]);

  return (
    <ReportsClient
      members={members}
      trainers={trainers}
      payments={payments}
      attendance={attendance}
      submissions={submissions}
    />
  );
}
