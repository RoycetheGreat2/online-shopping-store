/** Slugs and ordering for the three flagship editions (seed + home collection). */
export const FLAGSHIP_SLUGS = [
  "lumen-parabola-pendant",
  "lumen-linear-cove-2m",
  "lumen-brass-reading-sconce",
] as const;

export type FlagshipSlug = (typeof FLAGSHIP_SLUGS)[number];

/**
 * Wide / linear pieces need a wider frame; everything else uses a uniform square frame + object-contain.
 * Includes seed linear cove and any slug containing `landscape2` (case-insensitive).
 */
export function isWideProductImageFrame(slug: string): boolean {
  const s = slug.toLowerCase();
  return slug === "lumen-linear-cove-2m" || s.includes("landscape2");
}

/** @deprecated Use isWideProductImageFrame — kept for any older imports */
export function isWideLinearProductSlug(slug: string): boolean {
  return isWideProductImageFrame(slug);
}
