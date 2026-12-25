import { afterEach, describe, expect, it, vi } from "vitest";
import { installFakeBackend, page } from "../test/fakeBackend";
import { ApiError, api, buildPath, isNotFoundError, parseErrorDetail, setUnauthorizedHandler } from "./client";

// Runtime behaviour of the transport, adapted from apps/admin's client tests.
// Compile-time behaviour is in client.types.test.ts.

afterEach(() => setUnauthorizedHandler(null));

const PARTY_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("parseErrorDetail", () => {
  it("reads a plain string detail", () => {
    expect(parseErrorDetail({ detail: "Party not found" })).toEqual({
      message: "Party not found",
      fieldErrors: {},
      code: null,
    });
  });

  it("keeps the code and message of a structured detail (ADR-0009 §11.2)", () => {
    expect(
      parseErrorDetail({ detail: { code: "BUSINESS_DAY_CLOSED", message: "The business day is closed." } }),
    ).toEqual({ message: "The business day is closed.", fieldErrors: {}, code: "BUSINESS_DAY_CLOSED" });
    expect(parseErrorDetail({ detail: { code: "WEB_ERP_ROLE_NOT_ALLOWED" } }).code).toBe("WEB_ERP_ROLE_NOT_ALLOWED");
  });

  it("maps FastAPI 422 errors to fields and strips the Pydantic prefix", () => {
    const parsed = parseErrorDetail({
      detail: [
        { loc: ["body", "mobile"], msg: "Value error, Mobile number must be exactly 10 digits", type: "value_error" },
        { loc: ["body", "gstin"], msg: "Value error, Invalid GSTIN format", type: "value_error" },
      ],
    });
    expect(parsed.fieldErrors).toEqual({
      mobile: "Mobile number must be exactly 10 digits",
      gstin: "Invalid GSTIN format",
    });
    expect(parsed.message).toBe("Please correct the highlighted fields.");
  });

  it("uses the messages themselves when no field can be identified", () => {
    const parsed = parseErrorDetail({ detail: [{ loc: ["body"], msg: "Field required" }] });
    expect(parsed.fieldErrors).toEqual({});
    expect(parsed.message).toBe("Field required");
  });

  it("returns nothing for bodies without detail", () => {
    expect(parseErrorDetail({ error: "x" })).toEqual({ message: null, fieldErrors: {}, code: null });
    expect(parseErrorDetail(null)).toEqual({ message: null, fieldErrors: {}, code: null });
  });
});

describe("buildPath", () => {
  it("fills and encodes path parameters", () => {
    expect(buildPath("/parties/{party_id}", { party_id: "a/b c" })).toBe("/parties/a%2Fb%20c");
  });

  it("appends defined query values only, repeating arrays", () => {
    expect(
      buildPath("/parties", {}, { search: "steel & co", page: 2, active_only: false, role: undefined, x: null }),
    ).toBe("/parties?search=steel+%26+co&page=2&active_only=false");
    expect(buildPath("/stock/register", {}, { product_id: ["p1", "p2"] })).toBe(
      "/stock/register?product_id=p1&product_id=p2",
    );
  });

  it("refuses a missing or empty path parameter", () => {
    expect(() => buildPath("/parties/{party_id}", {})).toThrow(/Missing path parameter "party_id"/);
    expect(() => buildPath("/parties/{party_id}", { party_id: "" })).toThrow(/Empty path parameter/);
  });

  it("refuses absolute and protocol-relative URLs", () => {
    expect(() => buildPath("https://example.com/x")).toThrow(/relative to the API base URL/);
    expect(() => buildPath("//example.com/x")).toThrow(/relative to the API base URL/);
  });
});

describe("api", () => {
  it("sends the bearer token, and the JSON content type only with a body", async () => {
    const backend = installFakeBackend()
      .on("GET", "/auth/me", { status: 200, body: { ok: true } })
      .on("POST", "/parties", { status: 201, body: { id: PARTY_ID } });

    await api.get("/auth/me", { token: "abc" });
    await api.post("/parties", { token: "abc", body: { name: "Shakti Steels" } as never });

    const [get, post] = backend.requests;
    expect(get.headers.authorization).toBe("Bearer abc");
    expect(get.headers.accept).toBe("application/json");
    expect(get.headers["content-type"]).toBeUndefined();
    expect(post.method).toBe("POST");
    expect(post.headers["content-type"]).toBe("application/json");
    expect(post.body).toEqual({ name: "Shakti Steels" });
  });

  it("builds the path and query from typed options", async () => {
    const backend = installFakeBackend()
      .on("GET", `/parties/${PARTY_ID}`, { status: 200, body: { id: PARTY_ID } })
      .on("GET", "/parties", { status: 200, body: page([]) });

    await expect(api.get("/parties/{party_id}", { path: { party_id: PARTY_ID } })).resolves.toEqual({ id: PARTY_ID });
    await api.get("/parties", { query: { search: "steel", page: 2 } });

    const list = backend.requestsTo("GET", "/parties")[0];
    expect(list.query.get("search")).toBe("steel");
    expect(list.query.get("page")).toBe("2");
  });

  it("returns undefined for 204", async () => {
    installFakeBackend().on("DELETE", `/sales/${PARTY_ID}`, { status: 204 });
    await expect(api.delete("/sales/{sale_id}", { path: { sale_id: PARTY_ID } })).resolves.toBeUndefined();
  });

  it("raises ApiError with the status, message and code of an error response", async () => {
    installFakeBackend().on("POST", "/sales", {
      status: 409,
      body: { detail: { code: "BUSINESS_DAY_CLOSED", message: "The business day is closed." } },
    });
    const error = (await api.post("/sales", { body: {} as never }).catch((e: unknown) => e)) as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(409);
    expect(error.code).toBe("BUSINESS_DAY_CLOSED");
    expect(error.message).toBe("The business day is closed.");
  });

  it("reports a network failure as status 0 without calling the 401 handler", async () => {
    installFakeBackend().on("GET", "/auth/me", { networkError: true }).on("POST", "/parties", { networkError: true });
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    const readError = (await api.get("/auth/me", { token: "t" }).catch((e: unknown) => e)) as ApiError;
    expect(readError.status).toBe(0);
    expect(readError.isNetworkError).toBe(true);
    expect(readError.message).toMatch(/Unable to reach the server/);

    // A write that may have reached the server must say so.
    const writeError = (await api.post("/parties", { token: "t", body: {} as never }).catch((e: unknown) => e)) as ApiError;
    expect(writeError.message).toMatch(/may or may not have been saved/);
    expect(handler).not.toHaveBeenCalled();
  });

  it("times out a request that never answers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
          }),
      ),
    );
    const error = (await api.get("/auth/me", { timeoutMs: 10 }).catch((e: unknown) => e)) as ApiError;
    expect(error.status).toBe(0);
    expect(error.message).toMatch(/took too long/);
  });

  describe("a response whose headers arrive but whose body stalls", () => {
    // A body stream that never delivers anything and ignores aborts, so only
    // the client's own deadline can end the read.
    function stalledResponse(status: number) {
      return new Response(new ReadableStream({ start() {} }), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    }

    it("times out a read and reports it as a temporary failure", async () => {
      vi.stubGlobal("fetch", vi.fn(async () => stalledResponse(200)));
      const error = (await api.get("/auth/me", { token: "t", timeoutMs: 20 }).catch((e: unknown) => e)) as ApiError;
      expect(error.status).toBe(0);
      expect(error.message).toBe("The server took too long to respond. Please try again.");
    });

    it("times out a write and says the change may have been saved", async () => {
      vi.stubGlobal("fetch", vi.fn(async () => stalledResponse(201)));
      const error = (await api.post("/parties", { body: {} as never, timeoutMs: 20 }).catch((e: unknown) => e)) as ApiError;
      expect(error.status).toBe(0);
      expect(error.message).toMatch(/took too long.*may or may not have been saved/);
    });

    it("keeps the status of an error response, and still treats a 401 as a session failure", async () => {
      const handler = vi.fn();
      setUnauthorizedHandler(handler);
      vi.stubGlobal("fetch", vi.fn(async (url: string) => stalledResponse(url.endsWith("/auth/me") ? 401 : 503)));

      const unavailable = (await api.get("/parties", { token: "t", timeoutMs: 20 }).catch((e: unknown) => e)) as ApiError;
      expect(unavailable.status).toBe(503);
      expect(unavailable.message).toMatch(/status 503/);
      expect(handler).not.toHaveBeenCalled();

      const rejected = (await api.get("/auth/me", { token: "tok-9", timeoutMs: 20 }).catch((e: unknown) => e)) as ApiError;
      expect(rejected.status).toBe(401);
      expect(handler).toHaveBeenCalledWith("tok-9");
    });
  });

  it("stops the deadline once the body has been read", async () => {
    let signal: AbortSignal | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        signal = init.signal ?? undefined;
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }),
    );
    await expect(api.get("/auth/me", { timeoutMs: 20 })).resolves.toEqual({ ok: true });
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(signal?.aborted).toBe(false);
  });

  it("reports a success response that is not JSON as unexpected, with its status", async () => {
    installFakeBackend().on("GET", "/auth/me", { status: 200, text: "<html>proxy page</html>" });
    const error = (await api.get("/auth/me").catch((e: unknown) => e)) as ApiError;
    expect(error.status).toBe(200);
    expect(error.message).toBe("The server returned an unexpected response.");
  });

  it("calls the 401 handler with the rejected token for token-bearing requests only", async () => {
    installFakeBackend()
      .on("GET", "/auth/me", { status: 401, body: { detail: "Could not validate credentials" } })
      .on("GET", "/organization", { status: 401, body: { detail: "Not authenticated" } });
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    const error = (await api.get("/auth/me", { token: "tok-1" }).catch((e: unknown) => e)) as ApiError;
    expect(error.status).toBe(401);
    expect(handler).toHaveBeenCalledWith("tok-1");

    handler.mockClear();
    const anonymous = (await api.get("/organization").catch((e: unknown) => e)) as ApiError;
    expect(anonymous.message).toBe("Not authenticated");
    expect(handler).not.toHaveBeenCalled();
  });

  it("does not treat 5xx as a session failure", async () => {
    installFakeBackend()
      .on("GET", "/auth/me", { status: 503, body: { detail: "The Web ERP is temporarily unavailable." } })
      .on("GET", "/organization", { status: 502, text: "<html>Bad gateway</html>" });
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    const a = (await api.get("/auth/me", { token: "t" }).catch((e: unknown) => e)) as ApiError;
    expect(a.message).toBe("The Web ERP is temporarily unavailable.");
    expect(a.isServerError).toBe(true);

    const b = (await api.get("/organization", { token: "t" }).catch((e: unknown) => e)) as ApiError;
    expect(b.message).toMatch(/status 502/);
    expect(handler).not.toHaveBeenCalled();
  });

  it.each(["", "api.nityagati.com", "https://api.nityagati.com/", "https://api.nityagati.com/v1", "undefined"])(
    "refuses to send anything when VITE_API_BASE_URL is %j",
    async (value) => {
      const backend = installFakeBackend().on("GET", "/auth/me", { status: 200, body: {} });
      vi.stubEnv("VITE_API_BASE_URL", value);
      try {
        await expect(api.get("/auth/me")).rejects.toThrow(/VITE_API_BASE_URL must be an http\(s\) origin/);
      } finally {
        vi.unstubAllEnvs();
      }
      expect(backend.requests).toHaveLength(0);
    },
  );

  it("never sends a request outside the configured API origin", async () => {
    const backend = installFakeBackend().on("GET", "/auth/me", { status: 200, body: {} });
    await api.get("/auth/me");
    expect(backend.requests).toHaveLength(1);
    expect(backend.requests[0].path).toBe("/auth/me");
  });
});

describe("isNotFoundError", () => {
  it("treats 404 and 422 (malformed ID) as not found", () => {
    expect(isNotFoundError(new ApiError(404, "x"))).toBe(true);
    expect(isNotFoundError(new ApiError(422, "x"))).toBe(true);
    expect(isNotFoundError(new ApiError(500, "x"))).toBe(false);
    expect(isNotFoundError(new Error("x"))).toBe(false);
  });
});
