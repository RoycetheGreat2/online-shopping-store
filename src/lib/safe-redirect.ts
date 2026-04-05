/** Prevent open redirects: only allow same-origin relative paths. */
export function safeInternalPath(raw: string | null | undefined, fallback = "/collection"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const t = raw.trim();
  if (!t.startsWith("/") || t.startsWith("//") || t.includes("\0")) return fallback;
  return t;
}
