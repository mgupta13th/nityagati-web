import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Plain SPA build. Environment values come from .env.development /
// .env.production (VITE_API_BASE_URL, VITE_SERVER_TIMESTAMPS); tests are
// configured separately in vitest.config.ts.
export default defineConfig({
  plugins: [react()],
});
