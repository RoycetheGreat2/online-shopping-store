import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthFormShell({ title, subtitle, children, footer }: Props) {
  return (
    <main className="min-h-[calc(100vh-8rem)] bg-[#0A0A0A] px-6 py-16 md:py-24">
      <div className="mx-auto max-w-md">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.35em] text-[#D4AF37]/90">
          Lumen Vault
        </p>
        <h1 className="mt-4 text-center text-3xl font-semibold tracking-tight text-white md:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-3 text-center text-sm leading-relaxed text-white/50">{subtitle}</p> : null}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#111111] p-8 shadow-[0_0_0_1px_rgba(212,175,55,0.06)]">
          {children}
        </div>
        {footer}
        <p className="mt-10 text-center text-sm text-white/40">
          <Link href="/" className="text-[#D4AF37] underline decoration-[#D4AF37]/35 underline-offset-4 hover:decoration-[#D4AF37]">
            Return home
          </Link>
        </p>
      </div>
    </main>
  );
}
