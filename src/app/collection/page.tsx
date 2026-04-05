import Image from "next/image";
import Link from "next/link";

import { formatMinorUnits } from "@/lib/format-money";
import { FLAGSHIP_SLUGS } from "@/lib/flagship-collection";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";

export const revalidate = 120;

export default async function CollectionGalleryPage() {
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

  return (
    <main className="bg-[#0A0A0A]">
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-12 md:py-20">
          <nav className="text-sm text-white/45">
            <Link href="/" className="transition hover:text-[#D4AF37]">
              Home
            </Link>
            <span className="mx-2 text-white/25">/</span>
            <span className="text-white">The Collection</span>
          </nav>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.35em] text-[#D4AF37]/90">Edition of three</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-5xl">
            Flagship gallery
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/50 md:text-base">
            Parabola, Linear Cove, and Reading Sconce—photographed in context. Each piece is specified like an
            architectural fixture and finished like an objet.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-8 text-sm font-medium text-white transition hover:border-[#D4AF37]/50 hover:text-[#D4AF37]"
            >
              Atelier home
            </Link>
            <Link
              href="/#configurator"
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#D4AF37] px-8 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e]"
            >
              Lux configurator
            </Link>
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="mx-auto max-w-7xl px-6 py-24 text-center">
          <p className="text-white/50">
            Collection not loaded. Run{" "}
            <code className="rounded-md border border-white/10 bg-[#111] px-2 py-1 text-sm text-[#D4AF37]">
              npm run db:seed
            </code>
            .
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl space-y-24 px-6 py-20 md:space-y-32 md:py-28">
          {products.map((p, index) => {
            const img = p.images[0];
            const price = formatMinorUnits(p.priceCents, p.currency);
            const inStock = (p.inventory?.quantity ?? 0) > 0;
            const reverse = index % 2 === 1;
            const displaySrc = img?.url?.trim() || null;

            return (
              <article
                key={p.id}
                className={cn(
                  "grid gap-0 overflow-hidden rounded-2xl border border-white/10 bg-[#111] shadow-[0_24px_80px_rgba(0,0,0,0.45)] md:grid-cols-2 md:items-stretch md:gap-0",
                  reverse && "md:[&>a]:order-2 md:[&>div]:order-1",
                )}
              >
                <Link
                  href={`/products/${p.slug}`}
                  className="group relative flex min-h-0 w-full items-center justify-center outline-none ring-offset-2 ring-offset-[#0A0A0A] focus-visible:ring-2 focus-visible:ring-[#D4AF37] md:h-full"
                >
                  <div className="relative flex aspect-square w-full max-w-full shrink-0 items-center justify-center overflow-hidden bg-gray-50 md:max-w-[min(100%,36rem)]">
                    {displaySrc ? (
                      <Image
                        src={displaySrc}
                        alt={img?.alt ?? p.title}
                        width={900}
                        height={900}
                        className="lux-image-fade max-h-full max-w-full object-contain object-center transition duration-700 group-hover:scale-[1.02]"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority={index === 0}
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-sm text-neutral-400">
                        No image
                      </div>
                    )}
                  </div>
                </Link>

                <div className="flex flex-col justify-between gap-6 border-t border-white/10 p-8 md:border-l md:border-t-0 md:py-10 md:pl-12 md:pr-10">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4AF37]/90">
                      {String(index + 1).padStart(2, "0")} — Atelier
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white md:text-3xl">{p.title}</h2>
                    <p className="mt-2 text-xl font-medium tabular-nums text-[#D4AF37]">{price}</p>
                    <p className="mt-2 text-sm text-white/45">
                      {inStock
                        ? (() => {
                            const q = p.inventory?.quantity ?? 0;
                            return q === 1 ? "1 unit remaining" : `${q} units remaining`;
                          })()
                        : "Out of stock"}
                    </p>
                    {p.description ? (
                      <p className="mt-6 line-clamp-5 text-sm leading-relaxed text-white/55 md:text-base">
                        {p.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href={`/products/${p.slug}`}
                      className="inline-flex h-11 min-w-0 flex-1 basis-[10rem] items-center justify-center rounded-full bg-[#D4AF37] px-6 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e] sm:min-w-[12rem]"
                    >
                      View piece
                    </Link>
                    <Link
                      href="/#configurator"
                      className="inline-flex h-11 min-w-0 flex-1 basis-[10rem] items-center justify-center rounded-full border border-white/15 px-6 text-sm font-medium text-white/80 transition hover:border-[#D4AF37]/50 hover:text-[#D4AF37] sm:min-w-[12rem]"
                    >
                      Specify in-room
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
