import { isSupabaseConfigured, isWhatsAppConfigured } from '@/lib/supabase/config';
import { getGymSettings } from '@/lib/data-service';
import { SettingsClient } from '@/components/admin/settings-client';

export default async function AdminSettingsPage() {
  const settings = await getGymSettings();
  return (
    <SettingsClient
      initialSettings={settings}
      supabaseReady={isSupabaseConfigured()}
      whatsappReady={isWhatsAppConfigured()}
    />
  );
}
