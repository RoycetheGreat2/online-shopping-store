import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { isAdminUser } from "@/server/services/auth-context.service";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!(await isAdminUser())) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      <div className="border-b border-white/10 bg-[#050505]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/admin" className="text-sm font-semibold tracking-wide text-[#D4AF37] no-underline hover:text-[#D4AF37] hover:opacity-90">
            Lumen Vault · Admin
          </Link>
          <nav className="flex flex-wrap gap-4 text-sm text-white/55">
            <Link href="/admin" className="hover:text-[#D4AF37]">
              Overview
            </Link>
            <Link href="/admin/inventory" className="hover:text-[#D4AF37]">
              Inventory
            </Link>
            <Link href="/admin/orders" className="hover:text-[#D4AF37]">
              Orders
            </Link>
            <Link href="/" className="hover:text-white">
              Exit
            </Link>
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 py-10">{children}</div>
    </div>
  );
}
