import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#050505]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-14 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-[#D4AF37]">Lumen Vault</p>
          <p className="mt-1 text-sm text-white/45">Architectural lighting atelier — portfolio edition.</p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-white/45">
          <Link href="/collection" className="transition hover:text-[#D4AF37]">
            The Collection
          </Link>
          <Link href="/#configurator" className="transition hover:text-[#D4AF37]">
            Configurator
          </Link>
          <Link href="/account" className="transition hover:text-[#D4AF37]">
            Account
          </Link>
        </div>
        <p className="text-xs text-white/35">© {new Date().getFullYear()} Lumen Vault. Portfolio project.</p>
      </div>
    </footer>
  );
}
