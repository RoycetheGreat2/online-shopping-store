import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getSupabasePublicEnv, missingSupabasePublicEnvMessage } from "@/utils/supabase/public-env";

/**
 * Server Components / Server Actions: Supabase client bound to Next.js cookies.
 */
export async function createClient() {
  const cookieStore = await cookies();

  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(missingSupabasePublicEnvMessage());
  }

  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options as Parameters<typeof cookieStore.set>[2]),
          );
        } catch {
          // Called from a Server Component; middleware refreshes sessions instead.
        }
      },
    },
  });
}
