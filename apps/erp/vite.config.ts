import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { localDevelopmentHeaders, parseHeadersFile } from "./security-headers.ts";

// Plain SPA build. Environment values come from .env.development /
// .env.production (VITE_API_BASE_URL); tests are configured separately in
// vitest.config.ts.
//
// Security headers (see security-headers.ts and docs/web-erp/development.md):
// - build: public/_headers is copied unchanged into dist/ for Cloudflare Pages;
// - preview: serves dist/ with exactly those production headers;
// - dev: the same headers, with connect-src allowing the local API (and the
//   dev server itself), and the Fast Refresh preamble allowed by its hash.
//
// Ports differ from the Console's Vite defaults (5173, 4173) so both apps can
// run side by side; strictPort keeps the dev CSP's hot-reload origin exact.
const DEV_PORT = 5174;
const PREVIEW_PORT = 4174;
// The build identifier shown in the app (ADR-0009 §13.6): the short commit SHA
// Cloudflare Pages builds from, or "local". Read from the environment only, so
// a local build is deterministic.
function buildId(): string {
  const sha = process.env.CF_PAGES_COMMIT_SHA ?? "";
  return /^[0-9a-f]{40}$/.test(sha) ? sha.slice(0, 7) : "local";
}

// This app's folder, so the .env files are found wherever vite is started from.
const APP_DIR = fileURLToPath(new URL(".", import.meta.url));

// The dev server injects one inline script into index.html: React Fast
// Refresh's preamble (the plugin's preambleCode, with the base path "/").
// The dev CSP allows exactly that script by its hash.
function fastRefreshPreambleHash(): string {
  const code = react.preambleCode.replace("__BASE__", "/");
  return `'sha256-${createHash("sha256").update(code).digest("base64")}'`;
}

export default defineConfig(({ command, mode, isPreview }) => {
  const productionHeaders = parseHeadersFile(
    readFileSync(new URL("./public/_headers", import.meta.url), "utf8"),
  );
  // Built for the dev server in every mode except a test run, so no mode serves
  // without a policy; never for a build or a preview. A mode whose .env files
  // name no loopback API makes the dev server refuse to start.
  const isDevServer = command === "serve" && !isPreview && mode !== "test";
  const devHeaders = isDevServer
    ? localDevelopmentHeaders(
        productionHeaders,
        loadEnv(mode, APP_DIR, "VITE_").VITE_API_BASE_URL,
        DEV_PORT,
        [fastRefreshPreambleHash()],
      )
    : undefined;

  return {
    plugins: [react()],
    define: { __BUILD_ID__: JSON.stringify(buildId()) },
    server: {
      port: DEV_PORT,
      strictPort: true,
      headers: devHeaders,
    },
    preview: {
      port: PREVIEW_PORT,
      strictPort: true,
      headers: productionHeaders,
    },
  };
});
