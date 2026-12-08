import { applyCacheHeaders, resolveCacheProfile } from "./cache";
import { applySecurityHeaders, generateCspNonce } from "./security";
import { extractAccessToken, isZeroTrustProtectedRequest, verifyAccessJwt } from "./access";

function isLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === "localhost" || lower === "127.0.0.1" || lower === "::1";
}

function finalizeResponse(
  base: Response,
  request: Request,
  url: URL,
  env: Env,
  forceBypassCache = false,
): Response {
  // Never re-wrap WebSocket 101 Switching Protocols responses.
  if (base.status === 101 || (base as Response & { webSocket?: WebSocket | null }).webSocket) {
    return base;
  }

  const headers = new Headers(base.headers);
  const contentType = headers.get("Content-Type");
  const profile = forceBypassCache
    ? "bypass"
    : resolveCacheProfile(request, url, base.status, contentType);

  const isHttps =
    url.protocol === "https:" ||
    request.headers.get("X-Forwarded-Proto") === "https" ||
    !isLocalHost(url.hostname);
  const isHtml = Boolean(contentType && contentType.toLowerCase().includes("text/html"));

  applySecurityHeaders(headers, {
    isHttps,
    extraConnectSrc: env.EXTRA_CONNECT_SRC,
    scriptNonce: isHtml ? generateCspNonce() : undefined,
  });
  applyCacheHeaders(headers, profile);
  headers.delete("X-Powered-By");

  return new Response(base.body, {
    status: base.status,
    statusText: base.statusText,
    headers,
  });
}

function jsonError(status: number, error: string, request: Request, url: URL, env: Env): Response {
  const base = Response.json({ ok: false, error }, { status });
  return finalizeResponse(base, request, url, env, true);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    try {
      const canonicalHost = (env.CANONICAL_HOST || "arfentra.com").toLowerCase();
      const requestHost = url.hostname.toLowerCase();
      const isCloudflareEdge = request.headers.has("CF-Ray");

      // Enforce HTTPS at the Cloudflare edge and canonicalize www -> apex with 301.
      if (!isLocalHost(requestHost)) {
        if ((isCloudflareEdge && url.protocol === "http:") || requestHost === `www.${canonicalHost}`) {
          const target = new URL(request.url);
          target.protocol = "https:";
          target.hostname = canonicalHost;
          const redirect = Response.redirect(target.toString(), 301);
          return finalizeResponse(redirect, request, target, env);
        }
      }

      // Enforce Zero Trust JWT verification on protected app/dashboard/admin routes & subdomains.
      if (isZeroTrustProtectedRequest(url, env.ACCESS_PROTECTED_PREFIXES, env.ACCESS_PROTECTED_HOSTS)) {
        const expectedAudiences = (env.ACCESS_POLICY_AUD || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

        if (!env.ACCESS_TEAM_DOMAIN || expectedAudiences.length === 0) {
          console.log(
            JSON.stringify({
              level: "warn",
              message: "zero_trust_route_locked_unconfigured",
              host: requestHost,
              path: url.pathname,
            }),
          );
          return jsonError(403, "Zero Trust Access policy required", request, url, env);
        }

        const token = extractAccessToken(request);
        if (!token) {
          return jsonError(401, "Missing Cloudflare Access assertion", request, url, env);
        }

        const check = await verifyAccessJwt(token, {
          teamDomain: env.ACCESS_TEAM_DOMAIN,
          expectedAudiences,
        });
        if (!check.authorized) {
          console.log(
            JSON.stringify({
              level: "warn",
              message: "zero_trust_assertion_rejected",
              reason: check.reason,
              host: requestHost,
              path: url.pathname,
            }),
          );
          return jsonError(403, "Invalid Cloudflare Access assertion", request, url, env);
        }
      }

      // Dedicated health check endpoint for API cache-bypass verification and uptime monitoring.
      if (url.pathname === "/api/health") {
        if (request.method !== "GET" && request.method !== "HEAD") {
          return jsonError(405, "Method not allowed", request, url, env);
        }
        const body = request.method === "HEAD" ? null : JSON.stringify({ ok: true, service: "arfentra-website" });
        const health = new Response(body, {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
        return finalizeResponse(health, request, url, env, true);
      }

      if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
        return jsonError(404, "API route not found", request, url, env);
      }

      const assetResponse = await env.ASSETS.fetch(request);
      if (assetResponse.status === 404) {
        return jsonError(404, "Page not found", request, url, env);
      }

      return finalizeResponse(assetResponse, request, url, env);
    } catch (error) {
      console.error(
        JSON.stringify({
          level: "error",
          message: "worker_unhandled_exception",
          path: url.pathname,
          error: error instanceof Error ? error.message : String(error),
        }),
      );
      return jsonError(500, "Internal server error", request, url, env);
    }
  },
} satisfies ExportedHandler<Env>;
