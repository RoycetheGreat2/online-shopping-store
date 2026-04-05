const OBJECT_MARKER = "/storage/v1/object/public/";
const RENDER_MARKER = "/storage/v1/render/image/public/";

function buildTransformQuery(width: number, height: number): string {
  return `width=${width}&height=${height}&resize=contain`;
}

/**
 * Rewrites a Supabase **object** public URL to the **render** endpoint with transformation params.
 * Non-Supabase URLs (local `/images/...`, third-party CDN) are returned unchanged.
 */
export function toSupabaseTransformedImageUrl(
  url: string | null | undefined,
  width = 800,
  height = 800,
): string | null {
  if (!url?.trim()) return null;
  const u = url.trim();
  const params = buildTransformQuery(width, height);

  if (u.includes(RENDER_MARKER)) {
    const base = u.split("?")[0] ?? u;
    return `${base}?${params}`;
  }

  if (!u.includes(OBJECT_MARKER)) return u;

  const transformed = u.replace(OBJECT_MARKER, RENDER_MARKER);
  const joiner = transformed.includes("?") ? "&" : "?";
  return `${transformed}${joiner}${params}`;
}

/** Shopee-style card grid: 800×800 contain from Supabase. */
export function toSupabaseCardImageUrl(url: string | null | undefined): string | null {
  return toSupabaseTransformedImageUrl(url, 800, 800);
}
