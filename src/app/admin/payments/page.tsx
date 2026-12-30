import { getGymSettings, getMembersWithDetails, getPayments } from '@/lib/data-service';
import { PaymentsClient } from '@/components/admin/payments-client';

export default async function AdminPaymentsPage() {
  const [payments, members, gymSettings] = await Promise.all([
    getPayments(),
    getMembersWithDetails(),
    getGymSettings(),
  ]);

  return (
    <PaymentsClient
      initialPayments={payments}
      members={members}
      gymSettings={gymSettings}
    />
  );
}
