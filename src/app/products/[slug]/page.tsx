import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { ProductHeroImage } from "@/components/store/product-hero-image";
import { formatMinorUnits } from "@/lib/format-money";
import { productService } from "@/server/services/product.service";

export const revalidate = 120;

type Props = { params: { slug: string } };

export default async function ProductDetailPage({ params }: Props) {
  let product: Awaited<ReturnType<typeof productService.getBySlug>>;
  try {
    product = await productService.getBySlug(params.slug);
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.error("[product] detail query failed:", err);
    }
    return (
      <main className="mx-auto max-w-2xl px-6 py-16 text-center">
        <h1 className="text-xl font-semibold text-white">Unable to load product</h1>
        <p className="mt-2 text-sm text-white/50">
          Could not load this product. Verify <code className="rounded bg-white/10 px-1">DATABASE_URL</code>.
        </p>
      </main>
    );
  }

  if (!product) {
    notFound();
  }

  const primary = product.images[0];
  const qty = product.inventory?.quantity ?? 0;
  const inStock = qty > 0;
  const price = formatMinorUnits(product.priceCents, product.currency);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 md:py-14">
      <nav className="text-sm text-white/45">
        <Link href="/" className="transition hover:text-[#D4AF37]">
          Home
        </Link>
        <span className="mx-2 text-white/25">/</span>
        <Link href="/collection" className="transition hover:text-[#D4AF37]">
          The Collection
        </Link>
        <span className="mx-2 text-white/25">/</span>
        <span className="text-white">{product.title}</span>
      </nav>

      <div className="mt-10 grid gap-10 md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:gap-12 lg:gap-14">
        <div className="flex justify-center md:justify-start">
          <ProductHeroImage src={primary?.url ?? null} alt={primary?.alt ?? product.title} />
        </div>

        <div className="flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4AF37]/90">Lumen Vault</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-4xl">{product.title}</h1>
          <p className="mt-4 text-3xl font-medium tabular-nums text-[#D4AF37]">{price}</p>
          <p className="mt-3 inline-flex w-fit items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium tabular-nums text-white/80">
            {inStock
              ? qty === 1
                ? "1 in stock"
                : `${qty.toLocaleString()} in stock`
              : "Out of stock"}
          </p>
          <p className="mt-2 text-sm text-white/45">SKU {product.sku}</p>

          {(product.specLumens ?? product.specPowerWatts) != null ? (
            <dl className="mt-8 grid gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-5 text-sm sm:grid-cols-3">
              {product.specLumens != null ? (
                <div>
                  <dt className="text-white/40">Output</dt>
                  <dd className="mt-1 font-medium tabular-nums text-white">{product.specLumens.toLocaleString()} lm</dd>
                </div>
              ) : null}
              {product.specPowerWatts != null ? (
                <div>
                  <dt className="text-white/40">LED power</dt>
                  <dd className="mt-1 font-medium tabular-nums text-white">{product.specPowerWatts} W</dd>
                </div>
              ) : null}
              {product.specHalogenEqWatts != null ? (
                <div>
                  <dt className="text-white/40">Halogen equivalent</dt>
                  <dd className="mt-1 font-medium tabular-nums text-white">~{product.specHalogenEqWatts} W</dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          {product.description ? (
            <p className="mt-8 whitespace-pre-wrap leading-relaxed text-white/55">{product.description}</p>
          ) : null}

          <div className="mt-10 flex flex-wrap items-start gap-3">
            {inStock ? (
              <AddToCartButton productId={product.id} />
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex h-12 w-[200px] shrink-0 cursor-not-allowed items-center justify-center rounded-full bg-[#D4AF37]/40 px-8 text-sm font-semibold text-[#0A0A0A] opacity-50"
              >
                Unavailable
              </button>
            )}
            <Link
              href="/#configurator"
              className="inline-flex h-12 w-[200px] shrink-0 items-center justify-center rounded-full border border-white/15 px-8 text-sm font-medium text-white transition hover:border-[#D4AF37]/50 hover:text-[#D4AF37]"
            >
              Run lux math
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
