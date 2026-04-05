import Image from "next/image";
import Link from "next/link";

import { LuxLightingConfigurator } from "@/components/lux/lux-lighting-configurator";
import { ProductCard } from "@/components/store/product-card";
import { prisma } from "@/lib/db";
import { FLAGSHIP_SLUGS } from "@/lib/flagship-collection";

export default async function HomePage() {
  const rows = await prisma.product.findMany({
    where: { slug: { in: [...FLAGSHIP_SLUGS] }, published: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      inventory: true,
    },
  });

  const products = FLAGSHIP_SLUGS.map((slug) => rows.find((p) => p.slug === slug)).filter(
    (p): p is (typeof rows)[number] => p != null,
  );

  const configuratorProducts = products.map((p) => ({
    slug: p.slug,
    title: p.title,
    priceMinor: p.priceCents,
    currency: p.currency,
    specLumens: p.specLumens ?? 1000,
    specPowerWatts: p.specPowerWatts ?? 20,
    specHalogenEqWatts: p.specHalogenEqWatts ?? 100,
  }));

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.12),_transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent" />
        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 md:pb-32 md:pt-28">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#D4AF37]">Lumen Vault</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-white md:text-6xl md:leading-[1.05]">
            Architectural light,
            <span className="text-white/40"> </span>
            <span className="text-[#D4AF37]">limited</span>
            <span className="text-white/40"> </span>
            editions.
          </h1>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-white/55 md:text-lg">
            A studio portfolio of three flagship luminaires—specified like fixtures, presented like objects. No endless
            catalog; only pieces worth anchoring a room.
          </p>
          <div className="mt-12 flex flex-wrap gap-4">
            <a
              href="#collection"
              className="inline-flex h-12 items-center justify-center rounded-full bg-[#D4AF37] px-10 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e]"
            >
              View limited collection
            </a>
            <a
              href="#configurator"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-transparent px-10 text-sm font-medium text-white transition hover:border-[#D4AF37]/50 hover:text-[#D4AF37]"
            >
              Lux configurator
            </a>
          </div>
        </div>
      </section>

      <section id="collection" className="scroll-mt-24 border-b border-white/10 py-20 md:py-28">
        <div className="mx-auto max-w-[min(100%,96rem)] px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4AF37]/90">Edition of three</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-4xl">Limited collection</h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/50">
                Each piece is photographed as installed context—real architectural light, not e-commerce white cards.
              </p>
            </div>
            <Link
              href="/collection"
              className="text-sm font-medium text-[#D4AF37] underline decoration-[#D4AF37]/40 underline-offset-8 transition hover:decoration-[#D4AF37]"
            >
              Full gallery
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="mt-16 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-16 text-center">
              <p className="text-white/50">
                Collection not loaded. Sync your database and run{" "}
                <code className="rounded-md border border-white/10 bg-[#111] px-2 py-1 text-sm text-[#D4AF37]">
                  npm run db:seed
                </code>
                .
              </p>
            </div>
          ) : (
            <ul className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
              {products.map((p) => {
                const img = p.images[0];
                return (
                  <li key={p.id} className="flex h-full min-h-0 w-full min-w-0">
                    <ProductCard
                      slug={p.slug}
                      title={p.title}
                      priceCents={p.priceCents}
                      currency={p.currency}
                      imageUrl={img?.url ?? null}
                      imageAlt={img?.alt ?? null}
                      inStock={(p.inventory?.quantity ?? 0) > 0}
                      stockCount={p.inventory?.quantity ?? 0}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="border-b border-white/10 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4AF37]/90">Process</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white md:text-3xl">Specified, not staged</h2>
              <p className="mt-4 text-sm leading-relaxed text-white/50">
                CRI, beam control, and dimming curves matter as much as silhouette. The configurator on this page is a
                deliberate technical hook: quick flux math, utilization factor by ceiling height, and an LED vs
                halogen-equivalent energy contrast—portfolio-grade systems thinking.
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80"
                alt="Contemporary open-plan living space with warm natural light, layered ambient lighting, and refined architectural lines"
                fill
                className="object-cover lux-image-fade"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          {configuratorProducts.length > 0 ? (
            <LuxLightingConfigurator products={configuratorProducts} />
          ) : (
            <p className="text-center text-sm text-white/45">Load the collection to enable the configurator.</p>
          )}
        </div>
      </section>
    </>
  );
}
