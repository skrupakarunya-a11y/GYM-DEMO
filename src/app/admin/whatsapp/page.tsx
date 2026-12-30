import { isWhatsAppConfigured } from '@/lib/supabase/config';
import {
  getAutomationSettings,
  getMembersWithDetails,
  getWhatsAppLogs,
  getWhatsAppTemplates,
} from '@/lib/data-service';
import { WhatsAppClient } from '@/components/admin/whatsapp-client';

export default async function AdminWhatsAppPage() {
  const [automation, templates, logs, members] = await Promise.all([
    getAutomationSettings(),
    getWhatsAppTemplates(),
    getWhatsAppLogs(),
    getMembersWithDetails(),
  ]);

  return (
    <WhatsAppClient
      whatsappReady={isWhatsAppConfigured()}
      initialAutomation={automation}
      initialTemplates={templates}
      initialLogs={logs}
      members={members}
    />
  );
}
