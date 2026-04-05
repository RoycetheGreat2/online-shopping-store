import Image from "next/image";
import Link from "next/link";

import { formatMinorUnits } from "@/lib/format-money";

export type ProductCardProps = {
  slug: string;
  title: string;
  priceCents: number;
  currency?: string;
  imageUrl: string | null;
  imageAlt: string | null;
  inStock: boolean;
  stockCount: number;
};

export function ProductCard({
  slug,
  title,
  priceCents,
  currency = "PHP",
  imageUrl,
  imageAlt,
  inStock,
  stockCount,
}: ProductCardProps) {
  const price = formatMinorUnits(priceCents, currency);

  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111111] shadow-[0_20px_50px_rgba(0,0,0,0.35)] transition hover:border-[#D4AF37]/35">
      <Link
        href={`/products/${slug}`}
        className="flex min-h-0 flex-col outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
      >
        <div className="relative flex aspect-square w-full shrink-0 items-center justify-center overflow-hidden bg-gray-50">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt ?? title}
              width={800}
              height={800}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="lux-image-fade max-h-full max-w-full object-contain object-center transition duration-700 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-white/35">No image</div>
          )}
          {!inStock ? (
            <span className="absolute left-3 top-3 rounded-full border border-black/10 bg-white/90 px-2.5 py-0.5 text-xs font-medium text-neutral-800 backdrop-blur">
              Reserved
            </span>
          ) : null}
        </div>
        <div className="flex w-full shrink-0 flex-col border-t border-white/5 p-5">
          <h2 className="line-clamp-2 min-h-[3.25rem] text-base font-medium leading-snug tracking-tight text-white transition group-hover:text-[#D4AF37]">
            {title}
          </h2>
          <p className="mt-2 text-sm tabular-nums text-[#D4AF37]/90">{price}</p>
          <p className="mt-1 text-xs text-white/45">
            {stockCount === 0
              ? "Out of stock"
              : stockCount === 1
                ? "1 unit remaining"
                : `${stockCount} units remaining`}
          </p>
        </div>
      </Link>
    </article>
  );
}
