"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { syncCurrentSupabaseUserToPrisma } from "@/server/actions/auth-sync";
import { mergeGuestCartAfterLoginAction } from "@/server/actions/cart-actions";
import { safeInternalPath } from "@/lib/safe-redirect";
import { createClient } from "@/utils/supabase/client";

const inputClass =
  "mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30 ring-[#D4AF37]/40 focus:ring-2";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const qpError = searchParams.get("error");
  const initialError =
    qpError === "session"
      ? "Could not complete sign-in. Try again."
      : qpError === "auth"
        ? "Authentication service unavailable. Check environment keys."
        : null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const supabase = createClient();
      const { error: signError } = await supabase.auth.signInWithPassword({ email, password });
      if (signError) {
        const raw = signError.message.toLowerCase();
        if (raw.includes("rate limit") || signError.status === 429) {
          setError(
            "Too many attempts—wait a few minutes. Supabase Dashboard → Authentication → Rate Limits.",
          );
        } else {
          setError(signError.message);
        }
        setPending(false);
        return;
      }
      await syncCurrentSupabaseUserToPrisma();
      await mergeGuestCartAfterLoginAction();
      router.refresh();
      const next = safeInternalPath(searchParams.get("next"));
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {(initialError || error) && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200/90">
          {error ?? initialError}
        </p>
      )}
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
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="mt-2 w-full rounded-full bg-[#D4AF37] py-3 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e] disabled:opacity-50"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-white/45">
        No account?{" "}
        <Link
          href={
            searchParams.get("next")
              ? `/signup?next=${encodeURIComponent(searchParams.get("next")!)}`
              : "/signup"
          }
          className="font-medium text-[#D4AF37] underline decoration-[#D4AF37]/35 underline-offset-4"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}
