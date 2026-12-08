/**
 * Edge security headers tailored for Arfentra's self-hosted React + WebGL site.
 *
 * The SHA-256 style hash permits the <style data-paper-shader> tag injected at runtime
 * by @paper-design/shaders (LiquidMetalButton) without enabling style 'unsafe-inline'.
 */
const PAPER_SHADER_STYLE_HASH = "'sha256-03H/EKQ3LJuQsQVJzaVxXiTovqZXv4fPdrGh2+TOZOc='";

const PERMISSIONS_POLICY = [
  "accelerometer=()",
  "autoplay=()",
  "camera=()",
  "display-capture=()",
  "geolocation=()",
  "gyroscope=()",
  "magnetometer=()",
  "microphone=()",
  "payment=()",
  "usb=()",
  "interest-cohort=()",
].join(", ");

/**
 * Generate a 128-bit cryptographic CSP nonce using Web Crypto.
 */
export function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

/**
 * Build the Content-Security-Policy header value, optionally appending trusted connect-src origins
 * and a per-request script nonce (automatically propagated by Cloudflare edge to its bot script).
 */
export function buildCsp(options: { extraConnectSrc?: string; scriptNonce?: string } = {}): string {
  const connectSources = ["'self'", "https://cloudflareinsights.com"];
  if (options.extraConnectSrc) {
    for (const entry of options.extraConnectSrc.split(/[\s,]+/)) {
      const origin = entry.trim();
      if (origin && !connectSources.includes(origin)) {
        connectSources.push(origin);
      }
    }
  }

  const scriptSources = ["'self'"];
  if (options.scriptNonce) {
    scriptSources.push(`'nonce-${options.scriptNonce}'`);
  }
  scriptSources.push("https://static.cloudflareinsights.com");

  return [
    "default-src 'self'",
    `script-src ${scriptSources.join(" ")}`,
    `style-src 'self' ${PAPER_SHADER_STYLE_HASH}`,
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${connectSources.join(" ")}`,
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

/**
 * Apply baseline security headers to an HTTP response headers object.
 */
export function applySecurityHeaders(
  headers: Headers,
  options: { isHttps: boolean; extraConnectSrc?: string; scriptNonce?: string },
): void {
  headers.set(
    "Content-Security-Policy",
    buildCsp({
      extraConnectSrc: options.extraConnectSrc,
      scriptNonce: options.scriptNonce,
    }),
  );
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", PERMISSIONS_POLICY);

  if (options.isHttps) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
}
