/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend origin: http://localhost:8000 in development, https://api.nityagati.com in production. */
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
