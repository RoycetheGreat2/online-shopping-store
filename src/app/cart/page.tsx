import Image from "next/image";
import Link from "next/link";

import { CartLineControls } from "@/components/cart/cart-line-controls";
import { PlaceOrderButton } from "@/components/cart/place-order-button";
import { formatMinorUnits } from "@/lib/format-money";
import { cartService } from "@/server/services/cart.service";
import { createClient } from "@/utils/supabase/server";

export const metadata = {
  title: "Cart — Lumen Vault",
};

export default async function CartPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12 md:py-16">
        <nav className="text-sm text-white/45">
          <Link href="/" className="transition hover:text-[#D4AF37]">
            Home
          </Link>
          <span className="mx-2 text-white/25">/</span>
          <span className="text-white">Cart</span>
        </nav>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-white md:text-4xl">Your cart</h1>
        <p className="mt-4 text-sm leading-relaxed text-white/50">
          Sign in to add pieces and complete studio orders. Your session stays on file for specification follow-up.
        </p>
        <Link
          href="/login?next=%2Fcart"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-[#D4AF37] px-8 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e]"
        >
          Sign in to continue
        </Link>
      </main>
    );
  }

  let cart: Awaited<ReturnType<typeof cartService.getExistingCart>>;
  try {
    cart = await cartService.getExistingCart();
  } catch {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Cart unavailable</h1>
        <p className="mt-3 text-sm text-white/50">
          Could not reach the database. Confirm <code className="rounded bg-white/10 px-1">DATABASE_URL</code> in{" "}
          <code className="rounded bg-white/10 px-1">.env</code> and that the server is running.
        </p>
      </main>
    );
  }

  const lines = cart?.items ?? [];
  const subtotalCents = lines.reduce((sum, line) => sum + line.product.priceCents * line.quantity, 0);
  const currency = lines[0]?.product.currency ?? "PHP";
  const subtotal = formatMinorUnits(subtotalCents, currency);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:py-16">
      <nav className="text-sm text-white/45">
        <Link href="/" className="transition hover:text-[#D4AF37]">
          Home
        </Link>
        <span className="mx-2 text-white/25">/</span>
        <span className="text-white">Cart</span>
      </nav>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight text-white md:text-4xl">Your cart</h1>
      <p className="mt-2 text-sm text-white/50">
        Checkout uses an atomic inventory lock—if stock races, you will be asked to refresh.
      </p>

      {lines.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-12 text-center">
          <p className="text-white/55">Your cart is empty.</p>
          <Link
            href="/collection"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#D4AF37] px-8 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e]"
          >
            Browse The Collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-6">
          <ul className="space-y-4">
            {lines.map((line) => {
              const img = line.product.images[0];
              const thumbSrc = img?.url?.trim() || null;
              const maxQty = line.product.inventory?.quantity ?? 0;
              const lineTotalCents = line.product.priceCents * line.quantity;
              const lineTotal = formatMinorUnits(lineTotalCents, line.product.currency);

              return (
                <li
                  key={line.id}
                  className="flex gap-4 rounded-2xl border border-white/10 bg-[#111] p-4 shadow-[0_12px_40px_rgba(0,0,0,0.25)] md:gap-6 md:p-5"
                >
                  <Link
                    href={`/products/${line.product.slug}`}
                    className="relative flex aspect-square h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-gray-50 md:h-28 md:w-28"
                  >
                    {thumbSrc ? (
                      <Image
                        src={thumbSrc}
                        alt={img?.alt ?? line.product.title}
                        width={400}
                        height={400}
                        className="max-h-full max-w-full object-contain object-center"
                        sizes="112px"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-neutral-400">No image</div>
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${line.product.slug}`} className="font-medium text-white transition hover:text-[#D4AF37]">
                      {line.product.title}
                    </Link>
                    <p className="mt-1 text-sm tabular-nums text-[#D4AF37]/90">
                      {formatMinorUnits(line.product.priceCents, line.product.currency)} each
                    </p>
                    <div className="mt-4">
                      <CartLineControls cartItemId={line.id} quantity={line.quantity} maxQuantity={maxQty} />
                    </div>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-sm font-medium tabular-nums text-white">{lineTotal}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[rgba(212,175,55,0.06)] p-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/60">Subtotal</span>
              <span className="text-lg font-semibold tabular-nums text-[#D4AF37]">{subtotal}</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/40">
              Demo checkout marks orders as paid and decrements inventory in one database transaction.
            </p>
            <PlaceOrderButton />
            <Link
              href="/collection"
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full border border-white/15 text-sm font-medium text-white transition hover:border-[#D4AF37]/50 hover:text-[#D4AF37] sm:w-auto sm:px-8"
            >
              Continue browsing
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
