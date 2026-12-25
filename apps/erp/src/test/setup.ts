import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Files that opt into the Node environment (`// @vitest-environment node`) have
// no window; the DOM stubs and cleanup below apply to jsdom files only.
const hasDom = typeof window !== "undefined";

// jsdom lacks browser APIs Mantine relies on (as in apps/admin/src/test/setup.ts).
if (hasDom && !window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
}

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
if (hasDom && !("ResizeObserver" in window)) {
  Object.defineProperty(window, "ResizeObserver", { writable: true, value: ResizeObserverStub });
}

afterEach(() => {
  if (!hasDom) return;
  cleanup();
  sessionStorage.clear();
});
