import { vi } from "vitest";

// A tiny in-memory stand-in for the customer API, installed as the global
// fetch (copied from apps/admin/src/test/fakeBackend.ts). Handlers return a
// status and JSON body shaped like the backend's real responses; every
// request is recorded for assertions. Requests to any other origin fail the
// test, so no test can reach a real server.

export interface RecordedRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  headers: Record<string, string>;
  body: unknown;
}

export type FakeResponse =
  | { status: number; body?: unknown; text?: string }
  | { networkError: true };

type Handler = (request: RecordedRequest) => FakeResponse | Promise<FakeResponse>;

export interface FakeBackend {
  requests: RecordedRequest[];
  on: (method: string, path: string | RegExp, handler: Handler | FakeResponse) => FakeBackend;
  requestsTo: (method: string, path: string | RegExp) => RecordedRequest[];
}

/** Matches VITE_API_BASE_URL in vitest.config.ts. */
export const API_ORIGIN = "http://api.test";

export function installFakeBackend(): FakeBackend {
  const routes: { method: string; path: string | RegExp; handler: Handler }[] = [];
  const requests: RecordedRequest[] = [];

  const matches = (pattern: string | RegExp, path: string) =>
    typeof pattern === "string" ? pattern === path : pattern.test(path);

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.origin !== API_ORIGIN) {
      throw new Error(`Unexpected request outside the fake API: ${url.href}`);
    }
    const headers: Record<string, string> = {};
    new Headers(init?.headers).forEach((value, key) => {
      headers[key] = value;
    });
    const request: RecordedRequest = {
      method: (init?.method ?? "GET").toUpperCase(),
      path: url.pathname,
      query: url.searchParams,
      headers,
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
    };
    requests.push(request);

    // Most recently registered matching route wins, so tests can override defaults.
    const route = [...routes].reverse().find((r) => r.method === request.method && matches(r.path, request.path));
    if (!route) {
      return new Response(JSON.stringify({ detail: `No fake route for ${request.method} ${request.path}` }), {
        status: 599,
        headers: { "Content-Type": "application/json" },
      });
    }
    const result = await route.handler(request);
    if ("networkError" in result) {
      throw new TypeError("Failed to fetch");
    }
    if (result.text !== undefined) {
      return new Response(result.text, { status: result.status, headers: { "Content-Type": "text/html" } });
    }
    return new Response(result.body === undefined ? null : JSON.stringify(result.body), {
      status: result.status,
      headers: { "Content-Type": "application/json" },
    });
  });

  vi.stubGlobal("fetch", fetchMock);

  const backend: FakeBackend = {
    requests,
    on(method, path, handler) {
      routes.push({ method, path, handler: typeof handler === "function" ? handler : () => handler });
      return backend;
    },
    requestsTo(method, path) {
      return requests.filter((r) => r.method === method && matches(path, r.path));
    },
  };
  return backend;
}

/** The standard paginated envelope (API Arch §26–32). */
export function page<T>(items: T[], { total = items.length, page = 1, size = 20 } = {}) {
  return { items, total, page, size, has_more: page * size < total };
}
