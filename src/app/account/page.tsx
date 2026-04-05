import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { upsertUserFromSupabaseAuth } from "@/server/services/user-sync.service";
import { createClient } from "@/utils/supabase/server";

export const metadata = {
  title: "Account — Lumen Vault",
};

export default async function AccountPage() {
  let user: SupabaseAuthUser | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    return (
      <main className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Account unavailable</h1>
        <p className="mt-3 text-sm text-white/50">
          Configure <code className="rounded bg-white/10 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="rounded bg-white/10 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY</code> to enable
          authentication.
        </p>
        <Link href="/login" className="mt-8 inline-block text-sm font-medium text-[#D4AF37] underline underline-offset-4">
          Try sign in
        </Link>
      </main>
    );
  }

  if (!user) {
    redirect("/login");
  }

  await upsertUserFromSupabaseAuth(user);

  return (
    <main className="mx-auto max-w-2xl px-6 py-16 md:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4AF37]/90">Account</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-4xl">Studio access</h1>
      <p className="mt-4 text-sm leading-relaxed text-white/50">
        Signed in as <span className="text-white/80">{user.email}</span>
      </p>

      <div className="mt-10 rounded-2xl border border-white/10 bg-[#111111] p-8">
        <p className="text-sm text-white/55">
          Cart and checkout will link to this identity. Spec sheets and reservations stay tied to your email.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/collection"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#D4AF37] px-8 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e]"
          >
            The Collection
          </Link>
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
