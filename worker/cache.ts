export type CacheProfile = "bypass" | "immutable-media" | "static-asset" | "html" | "redirect";

const BYPASS_PREFIXES = ["/api/", "/dashboard/", "/admin/", "/app/", "/auth/"];
const BYPASS_EXACT = new Set(["/api", "/dashboard", "/admin", "/app", "/auth"]);
const AUTH_HEADERS = ["authorization", "cf-access-jwt-assertion"];
const AUTH_COOKIE_RE = /(?:^|;\s*)(?:CF_Authorization|__Secure-session|session)=/i;

/**
 * Check whether a path targets a private API or authenticated dashboard surface.
 */
export function isPrivateOrAuthenticatedPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  if (BYPASS_EXACT.has(normalized)) return true;
  return BYPASS_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

/**
 * Check whether the incoming request carries credentials or targets a private host/path.
 */
export function shouldBypassCache(request: Request, url: URL): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return true;
  if (isPrivateOrAuthenticatedPath(url.pathname)) return true;

  const host = url.hostname.toLowerCase();
  if (
    host.startsWith("api.") ||
    host.startsWith("admin.") ||
    host.startsWith("app.") ||
    host.startsWith("dashboard.")
  ) {
    return true;
  }

  for (const header of AUTH_HEADERS) {
    if (request.headers.has(header)) return true;
  }

  const cookie = request.headers.get("Cookie");
  return Boolean(cookie && AUTH_COOKIE_RE.test(cookie));
}

/**
 * Determine the Cache-Control profile for a response.
 */
export function resolveCacheProfile(
  request: Request,
  url: URL,
  status: number,
  contentType: string | null,
): CacheProfile {
  if (shouldBypassCache(request, url)) return "bypass";
  if (status >= 300 && status < 400) return "redirect";
  if (status >= 400) return "bypass";

  const path = url.pathname.toLowerCase();
  if (path.startsWith("/media/") || path.startsWith("/licenses/")) {
    return "immutable-media";
  }
  if (path.startsWith("/assets/") || /\.(?:css|js|mjs|png|webp|svg|ico|woff2?)$/i.test(path)) {
    return "static-asset";
  }
  if (contentType && contentType.toLowerCase().includes("text/html")) {
    return "html";
  }
  return "html";
}

/**
 * Apply explicit Cache-Control, CDN-Cache-Control, and Vary headers based on sensitivity.
 */
export function applyCacheHeaders(headers: Headers, profile: CacheProfile): void {
  switch (profile) {
    case "bypass":
      headers.set("Cache-Control", "private, no-store, no-cache, must-revalidate");
      headers.set("CDN-Cache-Control", "no-store");
      headers.set("Pragma", "no-cache");
      headers.set("Vary", "Cookie, Authorization, CF-Access-Jwt-Assertion");
      return;
    case "immutable-media":
      headers.set("Cache-Control", "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400");
      headers.delete("Pragma");
      return;
    case "static-asset":
      // Unhashed /assets/main.{js,css} use a 1h browser TTL + 24h edge TTL so redeploys propagate cleanly.
      headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400");
      headers.delete("Pragma");
      return;
    case "redirect":
      headers.set("Cache-Control", "public, max-age=3600");
      headers.delete("Pragma");
      return;
    case "html":
      headers.set("Cache-Control", "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400");
      headers.delete("Pragma");
      return;
  }
}
