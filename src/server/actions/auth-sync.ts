"use server";

import { upsertUserFromSupabaseAuth } from "@/server/services/user-sync.service";
import { createClient } from "@/utils/supabase/server";

/** Call after browser sign-in/sign-up so cookies are present; idempotent. */
export async function syncCurrentSupabaseUserToPrisma(): Promise<
  { ok: true } | { ok: false; error: string }
> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      return { ok: false, error: "no_session" };
    }
    return await upsertUserFromSupabaseAuth(user);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "sync_failed" };
  }
}
