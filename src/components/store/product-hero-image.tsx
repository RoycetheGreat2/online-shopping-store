import Image from "next/image";

type Props = {
  src: string | null;
  alt: string;
};

/**
 * Square retail-style well. Uses the raw image URL (no Supabase /render/ transforms — unavailable on Free tier);
 * Next.js Image + Vercel optimization handles resizing.
 */
export function ProductHeroImage({ src, alt }: Props) {
  const url = src?.trim() || null;

  return (
    <figure className="relative m-0 w-full">
      <div
        className="pointer-events-none absolute -inset-6 rounded-[2.25rem] bg-[radial-gradient(ellipse_80%_60%_at_50%_25%,rgba(212,175,55,0.11),transparent_65%)] opacity-90 blur-2xl"
        aria-hidden
      />
      <div className="relative">
        <div
          className="rounded-2xl p-px shadow-[0_28px_72px_rgba(0,0,0,0.58),0_0_0_1px_rgba(212,175,55,0.18),inset_0_1px_0_rgba(255,255,255,0.07)]"
          style={{
            background:
              "linear-gradient(145deg, rgba(212,175,55,0.35) 0%, rgba(255,255,255,0.08) 42%, rgba(212,175,55,0.12) 100%)",
          }}
        >
          <div className="overflow-hidden rounded-[0.9375rem] bg-gradient-to-b from-[#181818] via-[#0c0c0c] to-[#060606] p-1">
            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-gray-50">
              <div
                className="pointer-events-none absolute inset-0 z-[1] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]"
                aria-hidden
              />
              {url ? (
                <Image
                  src={url}
                  alt={alt}
                  width={1000}
                  height={1000}
                  priority
                  sizes="(max-width: 639px) 100vw, (max-width: 1280px) 50vw, 640px"
                  className="lux-image-fade z-0 max-h-full max-w-full object-contain object-center transition duration-700"
                />
              ) : (
                <div className="absolute inset-0 z-0 flex items-center justify-center text-sm font-medium tracking-wide text-neutral-400">
                  No image
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
