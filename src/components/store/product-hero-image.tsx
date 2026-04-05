import Image from "next/image";

type Props = {
  src: string | null;
  alt: string;
};

/**
 * Atelier-style frame: consistent 4:5 aspect, mat + gold hairline, soft glow, object-contain for full artwork.
 */
export function ProductHeroImage({ src, alt }: Props) {
  return (
    <figure className="relative m-0 w-full max-w-[20rem]">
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
          <div className="overflow-hidden rounded-[0.9375rem] bg-gradient-to-b from-[#181818] via-[#0c0c0c] to-[#060606]">
            <div className="relative aspect-[4/5] w-full">
              <div
                className="pointer-events-none absolute inset-0 z-[1] rounded-[0.9375rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04),inset_0_0_60px_rgba(0,0,0,0.45)]"
                aria-hidden
              />
              {src ? (
                <Image
                  src={src}
                  alt={alt}
                  fill
                  priority
                  className="lux-image-fade z-0 object-contain object-center p-4 drop-shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition duration-700 sm:p-5"
                  sizes="(max-width: 640px) min(100vw - 3rem, 320px), 320px"
                />
              ) : (
                <div className="absolute inset-0 z-0 flex items-center justify-center text-sm font-medium tracking-wide text-white/30">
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
