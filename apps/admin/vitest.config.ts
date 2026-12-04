import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}"],
      // Tests never reach a real server: fetch is replaced by an in-memory
      // fake backend (src/test/fakeBackend.ts).
      env: { VITE_API_BASE_URL: "http://api.test" },
      restoreMocks: true,
      testTimeout: 15_000,
    },
  }),
);
