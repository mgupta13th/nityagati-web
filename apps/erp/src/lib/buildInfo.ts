// Identifies the running build, so the owner's feedback can name it exactly
// (ADR-0009 §13.6). __BUILD_ID__ is set by vite.config.ts: the short commit SHA
// that Cloudflare Pages builds from (CF_PAGES_COMMIT_SHA), or "local".

export const BUILD_ID: string = __BUILD_ID__;

/** Which backend this build talks to, so a local build is never mistaken for production. */
export function apiHostLabel(): { host: string; isLocal: boolean } {
  const raw = import.meta.env.VITE_API_BASE_URL ?? "";
  try {
    const url = new URL(raw);
    return { host: url.host, isLocal: ["localhost", "127.0.0.1"].includes(url.hostname) };
  } catch {
    return { host: raw || "not configured", isLocal: false };
  }
}
