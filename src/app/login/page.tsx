import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getGymSettings } from '@/lib/data-service';
import { LoginClient } from '@/components/auth/login-client';

export default async function LoginPage() {
  const supabaseReady = isSupabaseConfigured();
  const settings = await getGymSettings();

  return <LoginClient supabaseReady={supabaseReady} gymName={settings.gym_name} />;
}
