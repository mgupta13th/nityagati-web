import { loadEnv } from "vite";
import { describe, expect, it, vi } from "vitest";
import headersFile from "../../public/_headers?raw";
import {
  PRODUCTION_API_ORIGIN,
  cspDirectives,
  isLoopbackOrigin,
  localDevelopmentHeaders,
  parseHeadersFile,
} from "../../security-headers";

const DEV_PORT = 5174;
// Any well-formed SHA-256 source. The real preamble hash is checked in
// devServerCsp.test.ts against the page the dev server actually serves.
const SAMPLE_HASH = `'sha256-${"A".repeat(43)}='`;

// Read the committed .env files with Vite's own loader (tests run from
// apps/erp). Vite refuses to serve .env files as modules, which is the right
// default. loadEnv prefers process variables, so the test-wide
// VITE_API_BASE_URL (vitest.config.ts) is removed while reading.
function apiBaseUrl(mode: "development" | "production"): string {
  vi.stubEnv("VITE_API_BASE_URL", undefined);
  try {
    return loadEnv(mode, ".", "VITE_").VITE_API_BASE_URL;
  } finally {
    vi.unstubAllEnvs();
  }
}

describe("production headers (public/_headers, deployed by Cloudflare Pages)", () => {
  const production = parseHeadersFile(headersFile);
  const csp = cspDirectives(production["Content-Security-Policy"]);

  it("allows only the production API in connect-src", () => {
    expect(csp.get("connect-src")).toEqual([PRODUCTION_API_ORIGIN]);
  });

  it("never mentions a local or plain-HTTP origin anywhere in the file", () => {
    expect(headersFile).not.toMatch(/localhost|127\.0\.0\.1|http:\/\/|ws:\/\//i);
  });

  it("keeps the Console's strict policy for everything else", () => {
    expect(csp.get("default-src")).toEqual(["'none'"]);
    expect(csp.get("script-src")).toEqual(["'self'"]);
    expect(csp.get("style-src")).toEqual(["'self'", "'unsafe-inline'"]);
    expect(csp.get("base-uri")).toEqual(["'none'"]);
    expect(csp.get("form-action")).toEqual(["'none'"]);
    expect(csp.get("frame-ancestors")).toEqual(["'none'"]);
    expect(production["Strict-Transport-Security"]).toBe("max-age=31536000");
    expect(production["X-Frame-Options"]).toBe("DENY");
  });

  it("matches the API the production build calls", () => {
    expect(apiBaseUrl("production")).toBe(PRODUCTION_API_ORIGIN);
  });
});

describe("local development headers (Vite dev server only)", () => {
  const production = parseHeadersFile(headersFile);
  const localApi = apiBaseUrl("development");
  const development = localDevelopmentHeaders(production, localApi, DEV_PORT, [SAMPLE_HASH]);

  it("targets the local backend on this machine", () => {
    expect(localApi).toBe("http://localhost:8000");
  });

  it("allows the local API and the dev server's own origin only", () => {
    expect(cspDirectives(development["Content-Security-Policy"]).get("connect-src")).toEqual([
      "http://localhost:8000",
      `http://localhost:${DEV_PORT}`,
      `ws://localhost:${DEV_PORT}`,
    ]);
    expect(development["Content-Security-Policy"]).not.toContain(PRODUCTION_API_ORIGIN);
  });

  it("adds only the given hashes to script-src, never 'unsafe-inline' or 'unsafe-eval'", () => {
    const dev = cspDirectives(development["Content-Security-Policy"]);
    expect(dev.get("script-src")).toEqual(["'self'", SAMPLE_HASH]);
    expect(development["Content-Security-Policy"]).not.toMatch(/script-src[^;]*'unsafe-/);
  });

  it("changes nothing else in the policy", () => {
    const prod = cspDirectives(production["Content-Security-Policy"]);
    const dev = cspDirectives(development["Content-Security-Policy"]);
    expect([...dev.keys()]).toEqual([...prod.keys()]);
    for (const [name, sources] of prod) {
      if (name !== "connect-src" && name !== "script-src") expect(dev.get(name)).toEqual(sources);
    }
  });

  it.each(["'unsafe-inline'", "'unsafe-eval'", "'self'", "https://example.com", "'sha256-short='"])(
    "refuses a script source that is not a SHA-256 hash: %s",
    (source) => {
      expect(() => localDevelopmentHeaders(production, localApi, DEV_PORT, [source])).toThrow(
        /Not a SHA-256 script hash/,
      );
    },
  );

  it("drops HSTS (plain HTTP) and keeps every other header", () => {
    const { "Strict-Transport-Security": _hsts, ...rest } = production;
    expect(development["Strict-Transport-Security"]).toBeUndefined();
    expect({ ...development, "Content-Security-Policy": "" }).toEqual({
      ...rest,
      "Content-Security-Policy": "",
    });
  });

  it("does not change the production header map it was built from", () => {
    expect(cspDirectives(production["Content-Security-Policy"]).get("connect-src")).toEqual([
      PRODUCTION_API_ORIGIN,
    ]);
  });

  it.each([
    PRODUCTION_API_ORIGIN,
    "http://example.com",
    "http://localhost.example.com",
    "http://localhost:8000/path",
    "ftp://localhost",
    "",
  ])("refuses a non-local API origin: %s", (origin) => {
    expect(() => localDevelopmentHeaders(production, origin, DEV_PORT, [])).toThrow(/Local development API/);
  });

  it("accepts loopback origins only", () => {
    expect(isLoopbackOrigin("http://localhost:8000")).toBe(true);
    expect(isLoopbackOrigin("http://127.0.0.1:8010")).toBe(true);
    expect(isLoopbackOrigin("https://api.nityagati.com")).toBe(false);
  });
});

describe("_headers parsing", () => {
  it("reads only the /* rule and skips header removals", () => {
    const parsed = parseHeadersFile(
      "# c\n/*\n  Content-Security-Policy: default-src 'none'\n  ! Access-Control-Allow-Origin\n/assets/*\n  Cache-Control: x\n",
    );
    expect(parsed).toEqual({ "Content-Security-Policy": "default-src 'none'" });
  });

  it("fails when the policy is missing", () => {
    expect(() => parseHeadersFile("/*\n  X-Frame-Options: DENY\n")).toThrow(/no Content-Security-Policy/);
  });
});
