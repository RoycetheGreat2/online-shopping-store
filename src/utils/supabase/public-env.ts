/**
 * Supabase URL + anon/publishable key for browser and server clients.
 * Accepts either custom name or the name from Supabase dashboard docs.
 */
export function getSupabasePublicEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";
  if (!url || !key) return null;
  return { url, key };
}

export function missingSupabasePublicEnvMessage(): string {
  return (
    "Missing Supabase env: set NEXT_PUBLIC_SUPABASE_URL and either " +
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY " +
    "(Dashboard → Project Settings → API → anon public key)."
  );
}
