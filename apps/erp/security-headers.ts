// Security headers for the two ways this app is served locally.
//
// public/_headers is the single source: it is what Cloudflare Pages deploys,
// and it allows only the production API (https://api.nityagati.com).
//
// - `npm run preview` serves the production build with exactly those headers.
// - `npm run dev` serves the same headers with two changes:
//   - connect-src names the local API (VITE_API_BASE_URL in .env.development,
//     normally http://localhost:8000) and the dev server's own origin for hot
//     reload, instead of the production API;
//   - script-src additionally allows, by SHA-256 hash, the one inline script
//     the dev server injects (React Fast Refresh's preamble). Never
//     'unsafe-inline'.
//   HSTS is dropped because the dev server is plain HTTP.
//
// Nothing here is deployed. The local policy is built in memory by
// vite.config.ts and never written to public/ or dist/.
//
// Pure TypeScript (no Node APIs), so the tests can import it.

export const PRODUCTION_API_ORIGIN = "https://api.nityagati.com";

export type HeaderMap = Record<string, string>;

/**
 * Headers for the `/*` rule of a Cloudflare Pages `_headers` file.
 * Comment lines and header removals (`! Name`) are skipped.
 */
export function parseHeadersFile(text: string): HeaderMap {
  const headers: HeaderMap = {};
  let inAllPaths = false;
  for (const rawLine of text.split(/\r?\n/)) {
    if (rawLine.trim() === "" || rawLine.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(rawLine)) {
      inAllPaths = rawLine.trim() === "/*";
      continue;
    }
    if (!inAllPaths) continue;
    const line = rawLine.trim();
    if (line.startsWith("!")) continue;
    const colon = line.indexOf(":");
    if (colon <= 0) throw new Error(`Malformed header line in _headers: ${line}`);
    headers[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  if (!headers["Content-Security-Policy"]) {
    throw new Error("_headers has no Content-Security-Policy for /*");
  }
  return headers;
}

/** The directives of a CSP value, in order. */
export function cspDirectives(csp: string): Map<string, string[]> {
  const directives = new Map<string, string[]>();
  for (const part of csp.split(";")) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (name) directives.set(name, sources);
  }
  return directives;
}

function cspToString(directives: Map<string, string[]>): string {
  return [...directives].map(([name, sources]) => [name, ...sources].join(" ")).join("; ");
}

/** True for http(s) origins on this machine only: localhost or 127.0.0.1. */
export function isLoopbackOrigin(origin: string): boolean {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  return (
    (url.protocol === "http:" || url.protocol === "https:") &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
    url.origin === origin.replace(/\/$/, "")
  );
}

const SCRIPT_HASH = /^'sha256-[A-Za-z0-9+/]{43}='$/;

/**
 * Headers for the local development server: the production headers with
 * connect-src limited to the local API and the dev server's own origin
 * (hot-reload socket and its reconnect ping), and script-src extended only by
 * the given SHA-256 hashes. Refuses any API origin that is not on this
 * machine, so the dev server can never be pointed at production by its
 * policy, and any script source that is not a SHA-256 hash.
 */
export function localDevelopmentHeaders(
  production: HeaderMap,
  localApiOrigin: string,
  devServerPort: number,
  inlineScriptHashes: string[],
): HeaderMap {
  if (!isLoopbackOrigin(localApiOrigin)) {
    throw new Error(
      `Local development API must be http://localhost or http://127.0.0.1, got "${localApiOrigin}"`,
    );
  }
  for (const hash of inlineScriptHashes) {
    if (!SCRIPT_HASH.test(hash)) throw new Error(`Not a SHA-256 script hash: ${hash}`);
  }
  const directives = cspDirectives(production["Content-Security-Policy"]);
  directives.set("connect-src", [
    new URL(localApiOrigin).origin,
    `http://localhost:${devServerPort}`,
    `ws://localhost:${devServerPort}`,
  ]);
  directives.set("script-src", [...(directives.get("script-src") ?? []), ...inlineScriptHashes]);

  const headers: HeaderMap = { ...production };
  headers["Content-Security-Policy"] = cspToString(directives);
  delete headers["Strict-Transport-Security"];
  return headers;
}
