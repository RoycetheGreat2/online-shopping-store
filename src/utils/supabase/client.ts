import { createBrowserClient } from "@supabase/ssr";

import { getSupabasePublicEnv, missingSupabasePublicEnvMessage } from "@/utils/supabase/public-env";

/**
 * Client Components: browser Supabase client (public URL + publishable key only).
 */
export function createClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(missingSupabasePublicEnvMessage());
  }
  return createBrowserClient(env.url, env.key);
}
