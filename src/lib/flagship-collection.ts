/** Slugs and ordering for the three flagship editions (seed + home collection). */
export const FLAGSHIP_SLUGS = [
  "lumen-parabola-pendant",
  "lumen-linear-cove-2m",
  "lumen-brass-reading-sconce",
] as const;

export type FlagshipSlug = (typeof FLAGSHIP_SLUGS)[number];

export function isWideLinearProductSlug(slug: string): boolean {
  return slug === "lumen-linear-cove-2m";
}
