// @vitest-environment node
import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import indexHtml from "../../index.html?raw";
import { cspDirectives } from "../../security-headers";

// Starts the app's own dev server configuration in middleware mode (no port is
// opened) and checks that every inline script the dev server injects into
// index.html (React Fast Refresh's preamble) is allowed by the development CSP
// through its SHA-256 hash. If a plugin upgrade changes the injected script,
// this fails here instead of as a blank page in the browser.

let server: ViteDevServer;

beforeAll(async () => {
  // The dev policy reads VITE_API_BASE_URL from .env.development; the
  // test-wide value (vitest.config.ts) is removed while the config loads.
  vi.stubEnv("VITE_API_BASE_URL", undefined);
  try {
    server = await createServer({
      configFile: "vite.config.ts",
      mode: "development",
      logLevel: "silent",
      // No port: middleware mode, no WebSocket, no watcher. HMR stays enabled,
      // because the React plugin injects its preamble only when it is.
      server: { middlewareMode: true, ws: false, watch: null },
      optimizeDeps: { noDiscovery: true, include: [] },
    });
  } finally {
    vi.unstubAllEnvs();
  }
});

afterAll(async () => {
  await server?.close();
});

async function sha256Source(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
}

describe("development server CSP and the page it serves", () => {
  it("allows every injected inline script by its hash, and nothing broader", async () => {
    const html = await server.transformIndexHtml("/", indexHtml);
    const inlineScripts = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
      (m) => m[1],
    );
    expect(inlineScripts.length).toBeGreaterThan(0);

    const headers = server.config.server.headers as Record<string, string>;
    const scriptSrc = cspDirectives(headers["Content-Security-Policy"]).get("script-src") ?? [];
    for (const script of inlineScripts) {
      expect(scriptSrc).toContain(await sha256Source(script));
    }
    expect(scriptSrc.filter((s) => s.startsWith("'unsafe-"))).toEqual([]);
    expect(scriptSrc).toHaveLength(1 + inlineScripts.length);
  });

  it("serves the development connect-src, not the production API", () => {
    const headers = server.config.server.headers as Record<string, string>;
    expect(cspDirectives(headers["Content-Security-Policy"]).get("connect-src")).toEqual([
      "http://localhost:8000",
      "http://localhost:5174",
      "ws://localhost:5174",
    ]);
  });
});
