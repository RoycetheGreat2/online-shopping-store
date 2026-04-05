"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { safeInternalPath } from "@/lib/safe-redirect";
import { syncCurrentSupabaseUserToPrisma } from "@/server/actions/auth-sync";
import { mergeGuestCartAfterLoginAction } from "@/server/actions/cart-actions";
import { createClient } from "@/utils/supabase/client";

const inputClass =
  "mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30 ring-[#D4AF37]/40 focus:ring-2";

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setPending(true);
    try {
      const supabase = createClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { data, error: signError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: origin ? `${origin}/auth/callback?next=/collection` : undefined,
        },
      });
      if (signError) {
        const raw = signError.message.toLowerCase();
        if (raw.includes("rate limit") || signError.status === 429) {
          setError(
            "Too many sign-up attempts—wait a few minutes. In Supabase: Dashboard → Authentication → Rate Limits (increase limits). For dev, disable “Confirm email” under Email provider to send fewer messages.",
          );
        } else {
          setError(signError.message);
        }
        setPending(false);
        return;
      }
      if (data.session) {
        await syncCurrentSupabaseUserToPrisma();
        await mergeGuestCartAfterLoginAction();
        router.refresh();
        router.push(safeInternalPath(searchParams.get("next")));
        return;
      }
      setInfo(
        "No session yet—if email confirmation is on in Supabase, check your inbox. Otherwise disable confirmations in the Auth dashboard for instant access.",
      );
      setPending(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-up failed");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error ? (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200/90">{error}</p>
      ) : null}
      {info ? (
        <p className="rounded-lg border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-3 py-2 text-sm text-[#D4AF37]/95">
          {info}
        </p>
      ) : null}
      <label className="block text-sm text-white/70">
        Email
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
          placeholder="you@studio.com"
        />
      </label>
      <label className="block text-sm text-white/70">
        Password
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </label>
      <p className="text-xs text-white/35">Minimum 8 characters. Use a strong password for studio access.</p>
      <button
        type="submit"
        disabled={pending}
        className="mt-2 w-full rounded-full bg-[#D4AF37] py-3 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e] disabled:opacity-50"
      >
        {pending ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center text-sm text-white/45">
        Already registered?{" "}
        <Link
          href={
            searchParams.get("next")
              ? `/login?next=${encodeURIComponent(searchParams.get("next")!)}`
              : "/login"
          }
          className="font-medium text-[#D4AF37] underline decoration-[#D4AF37]/35 underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
