import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { buildSync } from "esbuild";
import { unstable_startWorker } from "wrangler";

const REQUIRED_SECURITY_HEADERS = [
  "content-security-policy",
  "x-content-type-options",
  "x-frame-options",
  "referrer-policy",
  "permissions-policy",
  "strict-transport-security",
];

function assertSecurityHeaders(headers) {
  for (const name of REQUIRED_SECURITY_HEADERS) {
    assert.ok(headers.get(name), `Expected security header "${name}" to be set`);
  }
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.equal(headers.get("x-frame-options"), "DENY");
  assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.match(headers.get("strict-transport-security") || "", /max-age=31536000/);
  assert.match(headers.get("content-security-policy") || "", /script-src 'self'/);
  assert.match(headers.get("content-security-policy") || "", /static\.cloudflareinsights\.com/);
  assert.match(headers.get("content-security-policy") || "", /frame-ancestors 'none'/);
}

function assertBypassCache(headers) {
  assert.equal(
    headers.get("cache-control"),
    "private, no-store, no-cache, must-revalidate",
  );
  assert.equal(headers.get("cdn-cache-control"), "no-store");
  assert.equal(headers.get("pragma"), "no-cache");
}

function loadBundledModule(entryPoint) {
  const compiled = buildSync({
    entryPoints: [entryPoint],
    bundle: true,
    format: "esm",
    write: false,
  });
  const modUrl = `data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString("base64")}`;
  return import(modUrl);
}

describe("Arfentra Cloudflare Worker (real workerd + ./dist assets)", () => {
  let worker;

  before(async () => {
    worker = await unstable_startWorker({
      config: "wrangler.jsonc",
      dev: {
        server: { hostname: "127.0.0.1", port: 0 },
        inspector: false,
      },
    });
    await worker.ready;
  });

  after(async () => {
    if (worker) await worker.dispose();
  });

  it("serves public home HTML with security headers and public cache policy", async () => {
    const res = await worker.fetch("https://arfentra.com/");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") || "", /text\/html/);
    assertSecurityHeaders(res.headers);
    assert.match(res.headers.get("content-security-policy") || "", /'nonce-[A-Za-z0-9+/=]+'/);
    assert.match(res.headers.get("cache-control") || "", /^public, max-age=300/);
    const html = await res.text();
    assert.match(html, /Arfentra Private Limited/);
  });

  it("serves subpages with auto-trailing-slash and security headers", async () => {
    const res = await worker.fetch("https://arfentra.com/pricing/");
    assert.equal(res.status, 200);
    assertSecurityHeaders(res.headers);
    assert.match(res.headers.get("cache-control") || "", /^public, max-age=300/);
  });

  it("caches static assets and media appropriately", async () => {
    const jsRes = await worker.fetch("https://arfentra.com/assets/main.js");
    assert.equal(jsRes.status, 200);
    assertSecurityHeaders(jsRes.headers);
    assert.match(jsRes.headers.get("cache-control") || "", /s-maxage=86400/);

    const mediaRes = await worker.fetch("https://arfentra.com/media/arfentra-mark.png");
    assert.equal(mediaRes.status, 200);
    assertSecurityHeaders(mediaRes.headers);
    assert.match(mediaRes.headers.get("cache-control") || "", /max-age=604800/);
  });

  it("bypasses cache for /api/health and authenticated requests", async () => {
    const apiRes = await worker.fetch("https://arfentra.com/api/health");
    assert.equal(apiRes.status, 200);
    assertSecurityHeaders(apiRes.headers);
    assertBypassCache(apiRes.headers);
    const json = await apiRes.json();
    assert.deepEqual(json, { ok: true, service: "arfentra-website" });

    const authedRes = await worker.fetch("https://arfentra.com/", {
      headers: { Cookie: "CF_Authorization=test-token" },
    });
    assert.equal(authedRes.status, 200);
    assertBypassCache(authedRes.headers);
  });

  it("fails closed with bypass cache on Zero Trust protected paths", async () => {
    for (const target of [
      "https://arfentra.com/admin/",
      "https://arfentra.com/dashboard/",
      "https://arfentra.com/app/",
    ]) {
      const res = await worker.fetch(target);
      assert.ok(res.status === 401 || res.status === 403, `Expected 401/403 for ${target}, got ${res.status}`);
      assertSecurityHeaders(res.headers);
      assertBypassCache(res.headers);
    }
  });
});

describe("Multi-host canonical redirects and Zero Trust host gates", () => {
  const baseEnv = {
    CANONICAL_HOST: "arfentra.com",
    ACCESS_TEAM_DOMAIN: "arfentra.cloudflareaccess.com",
    ACCESS_POLICY_AUD: "",
    ACCESS_PROTECTED_PREFIXES: "/admin,/dashboard,/app",
    ACCESS_PROTECTED_HOSTS: "admin.arfentra.com,app.arfentra.com,dashboard.arfentra.com",
    EXTRA_CONNECT_SRC: "",
    ASSETS: {
      fetch: async () =>
        new Response("<html>ok</html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }),
    },
  };

  it("redirects www.arfentra.com and edge HTTP requests with 301", async () => {
    const { default: workerHandler } = await loadBundledModule("worker/index.ts");

    const wwwRes = await workerHandler.fetch(
      new Request("https://www.arfentra.com/pricing/?tier=pilot"),
      baseEnv,
    );
    assert.equal(wwwRes.status, 301);
    assert.equal(wwwRes.headers.get("location"), "https://arfentra.com/pricing/?tier=pilot");
    assertSecurityHeaders(wwwRes.headers);

    const httpEdgeRes = await workerHandler.fetch(
      new Request("http://arfentra.com/about/", { headers: { "CF-Ray": "test-ray" } }),
      baseEnv,
    );
    assert.equal(httpEdgeRes.status, 301);
    assert.equal(httpEdgeRes.headers.get("location"), "https://arfentra.com/about/");
    assertSecurityHeaders(httpEdgeRes.headers);
  });

  it("blocks unauthenticated requests on Zero Trust protected subdomains", async () => {
    const { default: workerHandler } = await loadBundledModule("worker/index.ts");

    for (const host of ["admin.arfentra.com", "app.arfentra.com", "dashboard.arfentra.com"]) {
      const res = await workerHandler.fetch(new Request(`https://${host}/`), baseEnv);
      assert.equal(res.status, 403);
      assertSecurityHeaders(res.headers);
      assertBypassCache(res.headers);
    }
  });

  it("returns 401 when ACCESS_POLICY_AUD is configured and assertion is missing", async () => {
    const { default: workerHandler } = await loadBundledModule("worker/index.ts");
    const envWithAud = { ...baseEnv, ACCESS_POLICY_AUD: "aud-tag-123" };

    const res = await workerHandler.fetch(new Request("https://arfentra.com/admin/"), envWithAud);
    assert.equal(res.status, 401);
    assertSecurityHeaders(res.headers);
    assertBypassCache(res.headers);
  });
});

describe("Cloudflare Access RS256 JWT verification", () => {
  it("validates RS256 signature, issuer, audience, and expiry", async () => {
    const { verifyAccessJwt } = await loadBundledModule("worker/access.ts");

    const { privateKey, publicKey } = await webcrypto.subtle.generateKey(
      {
        name: "RSASSA-PKCS1-v1_5",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["sign", "verify"],
    );
    const jwk = await webcrypto.subtle.exportKey("jwk", publicKey);
    jwk.kid = "test-kid-1";
    jwk.alg = "RS256";

    const encodePart = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
    const signToken = async (claims) => {
      const headerPart = encodePart({ alg: "RS256", kid: "test-kid-1", typ: "JWT" });
      const payloadPart = encodePart(claims);
      const data = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
      const sig = await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, data);
      return `${headerPart}.${payloadPart}.${Buffer.from(sig).toString("base64url")}`;
    };

    const now = 1800000000;
    const validJwt = await signToken({
      aud: ["aud-arfentra-admin"],
      iss: "https://arfentra.cloudflareaccess.com",
      exp: now + 3600,
      email: "admin@arfentra.com",
    });
    const okResult = await verifyAccessJwt(validJwt, {
      teamDomain: "arfentra.cloudflareaccess.com",
      expectedAudiences: ["aud-arfentra-admin"],
      nowSeconds: now,
      jwksOverride: [jwk],
    });
    assert.equal(okResult.authorized, true);
    assert.equal(okResult.claims.email, "admin@arfentra.com");

    const expiredJwt = await signToken({
      aud: ["aud-arfentra-admin"],
      iss: "https://arfentra.cloudflareaccess.com",
      exp: now - 10,
    });
    const expResult = await verifyAccessJwt(expiredJwt, {
      teamDomain: "arfentra.cloudflareaccess.com",
      expectedAudiences: ["aud-arfentra-admin"],
      nowSeconds: now,
      jwksOverride: [jwk],
    });
    assert.equal(expResult.authorized, false);
    assert.equal(expResult.reason, "token_expired");

    const wrongAudJwt = await signToken({
      aud: ["aud-other"],
      iss: "https://arfentra.cloudflareaccess.com",
      exp: now + 3600,
    });
    const audResult = await verifyAccessJwt(wrongAudJwt, {
      teamDomain: "arfentra.cloudflareaccess.com",
      expectedAudiences: ["aud-arfentra-admin"],
      nowSeconds: now,
      jwksOverride: [jwk],
    });
    assert.equal(audResult.authorized, false);
    assert.equal(audResult.reason, "audience_mismatch");
  });
});
