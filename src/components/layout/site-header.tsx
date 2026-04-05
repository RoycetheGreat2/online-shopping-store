import Link from "next/link";

import { UserMenu } from "@/components/layout/user-menu";
import { prisma } from "@/lib/db";
import { cartService } from "@/server/services/cart.service";
import { createClient } from "@/utils/supabase/server";

function isNoSessionError(error: { message?: string; name?: string } | null): boolean {
  if (!error) return false;
  const msg = error.message?.toLowerCase() ?? "";
  return (
    msg.includes("session missing") ||
    error.name === "AuthSessionMissingError" ||
    error.name === "AuthSessionMissing"
  );
}

export async function SiteHeader() {
  let cartCount = 0;
  try {
    cartCount = await cartService.getItemCount();
  } catch {
    cartCount = 0;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user?.id) {
    try {
      const row = await prisma.user.findUnique({
        where: { id: user.id },
        select: { role: true },
      });
      isAdmin = row?.role === "ADMIN";
    } catch {
      isAdmin = false;
    }
  }

  const accountLabel = user
    ? (user.email?.split("@")[0] ?? "Account")
    : authError && !isNoSessionError(authError)
      ? "Account"
      : "Sign in";

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0A0A0A]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-[#D4AF37] no-underline transition-opacity hover:text-[#D4AF37] hover:opacity-90"
        >
          Lumen Vault
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-x-6 gap-y-2 text-sm font-medium text-white/55">
          <Link href="/" className="transition hover:text-[#D4AF37]">
            Home
          </Link>
          <Link href="/collection" className="transition hover:text-[#D4AF37]">
            The Collection
          </Link>
          <Link href="/cart" className="transition hover:text-[#D4AF37]">
            Cart{cartCount > 0 ? <span className="ml-1 tabular-nums text-[#D4AF37]">({cartCount})</span> : null}
          </Link>
          {user ? (
            <UserMenu label={accountLabel} isAdmin={isAdmin} />
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/5 px-3 py-1.5 text-[#D4AF37] transition hover:bg-[#D4AF37]/15"
            >
              {accountLabel}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
