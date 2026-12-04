import { vi } from "vitest";

// A tiny in-memory stand-in for the Platform Staff API, installed as the
// global fetch. Handlers return a status and JSON body shaped like the
// backend's real responses; every request is recorded for assertions.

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

const API_ORIGIN = "http://api.test";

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

// ---- Response fixtures shaped like the backend's Pydantic schemas ----

export const STAFF_ME = {
  platform_staff_id: "11111111-1111-4111-8111-111111111111",
  email: "asha@nityagati.com",
  name: "Asha Rao",
};

export const TOKEN = "header.eyJleHAiOjQxMDI0NDQ4MDB9.signature"; // exp = 2100-01-01

export function page<T>(items: T[], { total = items.length, page = 1, size = 20 } = {}) {
  return { items, total, page, size, has_more: page * size < total };
}

export const ORG_A = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  name: "Shakti Steels",
  mobile: "9876543210",
  email: "office@shakti.example",
  is_active: true,
  created_at: "2026-11-02T09:30:00",
};

export const ORG_B = {
  id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  name: "Ganga Plastics",
  mobile: null,
  email: null,
  is_active: false,
  created_at: "2026-10-15T04:00:00",
};

export const ORG_A_DETAIL = {
  id: ORG_A.id,
  name: ORG_A.name,
  is_active: true,
  mobile: ORG_A.mobile,
  email: ORG_A.email,
  address: "Plot 4, MIDC, Pune",
  gstin: "27AAAAA0000A1Z5",
  pan: null,
  created_at: ORG_A.created_at,
  owner: { name: "Ravi Kumar", mobile: "9123456780", email: null },
};

/** Default routes for a signed-in session with empty lists. */
export function withSignedInDefaults(backend: FakeBackend): FakeBackend {
  return backend
    .on("GET", "/platform-admin/auth/me", { status: 200, body: STAFF_ME })
    .on("GET", "/platform-admin/organizations", { status: 200, body: page([], { size: 20 }) })
    .on("GET", "/platform-admin/staff", { status: 200, body: page([], { size: 20 }) })
    .on("GET", "/platform-admin/audit-events", { status: 200, body: page([], { size: 20 }) });
}
