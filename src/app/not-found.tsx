import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-lg flex-col items-center px-6 py-24 text-center">
      <p className="text-sm font-medium text-[#D4AF37]">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">Not found</h1>
      <p className="mt-3 text-white/50">This piece or page is not part of The Collection.</p>
      <Link
        href="/collection"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-[#D4AF37] px-8 text-sm font-semibold text-[#0A0A0A]"
      >
        The Collection
      </Link>
    </main>
  );
}
