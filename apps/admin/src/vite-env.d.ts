/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  /** How offset-less backend timestamps are read: "utc" (default) or "local". See src/lib/dates.ts. */
  readonly VITE_SERVER_TIMESTAMPS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
