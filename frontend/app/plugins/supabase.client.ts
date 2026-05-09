import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const url = config.public.supabaseUrl;
  const key = config.public.supabaseAnonKey;

  if (!url || !key) {
    return {
      provide: { supabase: null as SupabaseClient | null },
    };
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true },
    realtime: { params: { eventsPerSecond: 5 } },
  });

  return {
    provide: { supabase },
  };
});

declare module '#app' {
  interface NuxtApp {
    $supabase: SupabaseClient | null;
  }
}
