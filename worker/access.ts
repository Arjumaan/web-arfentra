interface AccessJwk extends JsonWebKey {
  kid?: string;
  alg?: string;
}

interface AccessJwksResponse {
  keys?: AccessJwk[];
}

export interface AccessClaims {
  aud: string | string[];
  iss: string;
  exp: number;
  nbf?: number;
  email?: string;
  sub?: string;
  common_name?: string;
}

export interface AccessVerificationResult {
  authorized: boolean;
  reason?: string;
  claims?: AccessClaims;
}

function parseCsvSet(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Determine whether a request targets a Zero Trust protected host or path prefix.
 */
export function isZeroTrustProtectedRequest(
  url: URL,
  protectedPrefixesRaw?: string,
  protectedHostsRaw?: string,
): boolean {
  const host = url.hostname.toLowerCase();
  const protectedHosts = parseCsvSet(protectedHostsRaw);
  if (protectedHosts.includes(host)) return true;

  const pathname = url.pathname.toLowerCase();
  const prefixes = parseCsvSet(protectedPrefixesRaw);
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Extract the Cloudflare Access JWT from the standard assertion header or CF_Authorization cookie.
 */
export function extractAccessToken(request: Request): string | null {
  const headerToken = request.headers.get("CF-Access-Jwt-Assertion")?.trim();
  if (headerToken) return headerToken;

  const cookie = request.headers.get("Cookie");
  if (!cookie) return null;
  for (const part of cookie.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith("CF_Authorization=")) {
      const value = trimmed.slice("CF_Authorization=".length).trim();
      return value || null;
    }
  }
  return null;
}

function decodeBase64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normalized.length % 4)) % 4;
  const binary = atob(normalized + "=".repeat(padding));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson<T>(input: string): T {
  const bytes = decodeBase64UrlToBytes(input);
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}

function normalizeTeamOrigin(teamDomain: string): string {
  const cleaned = teamDomain.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  return `https://${cleaned}`;
}

async function fetchAccessJwks(teamOrigin: string, bypassEdgeCache = false): Promise<AccessJwk[]> {
  const certsUrl = `${teamOrigin}/cdn-cgi/access/certs`;
  const cache = (caches as unknown as { default?: Cache }).default;

  if (!bypassEdgeCache && cache) {
    const cached = await cache.match(certsUrl);
    if (cached) {
      const body = (await cached.json()) as AccessJwksResponse;
      if (Array.isArray(body.keys)) return body.keys;
    }
  }

  const response = await fetch(certsUrl, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch Access JWKS: HTTP ${response.status}`);
  }

  const body = (await response.json()) as AccessJwksResponse;
  const keys = Array.isArray(body.keys) ? body.keys : [];
  if (cache && keys.length > 0) {
    const cacheable = new Response(JSON.stringify({ keys }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300",
      },
    });
    await cache.put(certsUrl, cacheable);
  }
  return keys;
}

/**
 * Cryptographically verify a Cloudflare Access RS256 JWT against known JWKS or the team's certs endpoint.
 */
export async function verifyAccessJwt(
  token: string,
  options: {
    teamDomain: string;
    expectedAudiences: string[];
    nowSeconds?: number;
    jwksOverride?: AccessJwk[];
  },
): Promise<AccessVerificationResult> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return { authorized: false, reason: "malformed_jwt" };
  }

  let header: { alg?: string; kid?: string };
  let claims: AccessClaims;
  let signature: Uint8Array;
  try {
    header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(parts[0]);
    claims = decodeBase64UrlJson<AccessClaims>(parts[1]);
    signature = decodeBase64UrlToBytes(parts[2]);
  } catch {
    return { authorized: false, reason: "invalid_jwt_encoding" };
  }

  if (header.alg !== "RS256" || !header.kid) {
    return { authorized: false, reason: "unsupported_jwt_header" };
  }

  const teamOrigin = normalizeTeamOrigin(options.teamDomain);
  const now = options.nowSeconds ?? Math.floor(Date.now() / 1000);

  if (typeof claims.exp !== "number" || claims.exp <= now) {
    return { authorized: false, reason: "token_expired" };
  }
  if (typeof claims.nbf === "number" && claims.nbf > now + 60) {
    return { authorized: false, reason: "token_not_active" };
  }

  const tokenIss = (claims.iss || "").replace(/\/+$/, "").toLowerCase();
  if (tokenIss !== teamOrigin.toLowerCase()) {
    return { authorized: false, reason: "issuer_mismatch" };
  }

  const tokenAuds = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!options.expectedAudiences.some((aud) => tokenAuds.includes(aud))) {
    return { authorized: false, reason: "audience_mismatch" };
  }

  let keys = options.jwksOverride ?? (await fetchAccessJwks(teamOrigin, false));
  let jwk = keys.find((candidate) => candidate.kid === header.kid);
  if (!jwk && !options.jwksOverride) {
    // Refresh once on key rotation miss.
    keys = await fetchAccessJwks(teamOrigin, true);
    jwk = keys.find((candidate) => candidate.kid === header.kid);
  }
  if (!jwk) {
    return { authorized: false, reason: "signing_key_not_found" };
  }

  const cryptoKey = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const signingInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", cryptoKey, signature, signingInput);
  if (!valid) {
    return { authorized: false, reason: "invalid_signature" };
  }

  return { authorized: true, claims };
}
