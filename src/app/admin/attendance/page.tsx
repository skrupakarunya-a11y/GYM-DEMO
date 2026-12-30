import { getAttendanceByDate, getMembersWithDetails } from '@/lib/data-service';
import { AttendanceClient } from '@/components/admin/attendance-client';

export default async function AdminAttendancePage() {
  const [members, records] = await Promise.all([
    getMembersWithDetails(),
    getAttendanceByDate(),
  ]);

  return <AttendanceClient members={members} initialRecords={records} />;
}
