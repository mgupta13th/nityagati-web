import { afterEach, describe, expect, it, vi } from "vitest";
import { installFakeBackend } from "../test/fakeBackend";
import { ApiError, apiRequest, isNotFoundError, parseErrorDetail, setUnauthorizedHandler } from "./client";

afterEach(() => setUnauthorizedHandler(null));

describe("parseErrorDetail", () => {
  it("reads a plain string detail", () => {
    expect(parseErrorDetail({ detail: "Organization not found" })).toEqual({
      message: "Organization not found",
      fieldErrors: {},
    });
  });

  it("reads a {message} detail", () => {
    expect(parseErrorDetail({ detail: { message: "Duplicate mobile" } }).message).toBe("Duplicate mobile");
  });

  it("maps FastAPI 422 errors to fields and strips the Pydantic prefix", () => {
    const parsed = parseErrorDetail({
      detail: [
        { loc: ["body", "owner_mobile"], msg: "Value error, Mobile number must be exactly 10 digits", type: "value_error" },
        { loc: ["body", "gstin"], msg: "Value error, Invalid GSTIN format", type: "value_error" },
      ],
    });
    expect(parsed.fieldErrors).toEqual({
      owner_mobile: "Mobile number must be exactly 10 digits",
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
    expect(parseErrorDetail({ error: "x" })).toEqual({ message: null, fieldErrors: {} });
    expect(parseErrorDetail(null)).toEqual({ message: null, fieldErrors: {} });
  });
});

describe("apiRequest", () => {
  it("sends the bearer token and JSON content type only with a body", async () => {
    const backend = installFakeBackend()
      .on("GET", "/platform-admin/staff", { status: 200, body: { ok: true } })
      .on("PATCH", "/platform-admin/staff/1/status", { status: 200, body: { ok: true } });

    await apiRequest("/platform-admin/staff", { token: "abc" });
    await apiRequest("/platform-admin/staff/1/status", { method: "PATCH", token: "abc", body: { active: false } });

    const [get, patch] = backend.requests;
    expect(get.headers.authorization).toBe("Bearer abc");
    expect(get.headers["content-type"]).toBeUndefined();
    expect(patch.headers["content-type"]).toBe("application/json");
    expect(patch.body).toEqual({ active: false });
  });

  it("reports a network failure as status 0 without calling the 401 handler", async () => {
    installFakeBackend().on("GET", "/x", { networkError: true }).on("POST", "/x", { networkError: true });
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    const readError = await apiRequest("/x", { token: "t" }).catch((e: unknown) => e);
    expect(readError).toBeInstanceOf(ApiError);
    expect((readError as ApiError).status).toBe(0);
    expect((readError as ApiError).isNetworkError).toBe(true);
    expect((readError as ApiError).message).toMatch(/Unable to reach the server/);

    // A write that may have reached the server must say so.
    const writeError = (await apiRequest("/x", { method: "POST", token: "t", body: {} }).catch((e: unknown) => e)) as ApiError;
    expect(writeError.message).toMatch(/may or may not have been saved/);
    expect(handler).not.toHaveBeenCalled();
  });

  it("times out a request that never answers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init: RequestInit) => {
        return new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
        });
      }),
    );
    const error = (await apiRequest("/slow", { timeoutMs: 10 }).catch((e: unknown) => e)) as ApiError;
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
      const error = (await apiRequest("/slow-body", { token: "t", timeoutMs: 20 }).catch((e: unknown) => e)) as ApiError;
      expect(error).toBeInstanceOf(ApiError);
      expect(error.status).toBe(0);
      expect(error.isNetworkError).toBe(true);
      expect(error.message).toBe("The server took too long to respond. Please try again.");
    });

    it("times out a write and says the change may have been saved", async () => {
      vi.stubGlobal("fetch", vi.fn(async () => stalledResponse(201)));
      const error = (await apiRequest("/slow-body", { method: "POST", body: {}, timeoutMs: 20 }).catch(
        (e: unknown) => e,
      )) as ApiError;
      expect(error.status).toBe(0);
      expect(error.message).toMatch(/took too long.*may or may not have been saved/);
    });

    it("aborts the request, so a real fetch also cancels the body", async () => {
      let signal: AbortSignal | undefined;
      vi.stubGlobal(
        "fetch",
        vi.fn(async (_url: string, init: RequestInit) => {
          signal = init.signal ?? undefined;
          // Like a browser fetch: aborting the signal fails the body read.
          return {
            ok: true,
            status: 200,
            json: () =>
              new Promise((_resolve, reject) =>
                init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))),
              ),
          } as unknown as Response;
        }),
      );
      const error = (await apiRequest("/slow-body", { timeoutMs: 20 }).catch((e: unknown) => e)) as ApiError;
      expect(signal?.aborted).toBe(true);
      expect(error.status).toBe(0);
      expect(error.message).toMatch(/took too long/);
    });

    it("keeps the status of an error response, and still treats a 401 as a session failure", async () => {
      const handler = vi.fn();
      setUnauthorizedHandler(handler);
      vi.stubGlobal("fetch", vi.fn(async (url: string) => stalledResponse(url.endsWith("/401") ? 401 : 503)));

      const unavailable = (await apiRequest("/503", { token: "t", timeoutMs: 20 }).catch((e: unknown) => e)) as ApiError;
      expect(unavailable.status).toBe(503);
      expect(unavailable.message).toMatch(/status 503/);
      expect(handler).not.toHaveBeenCalled();

      const rejected = (await apiRequest("/401", { token: "tok-9", timeoutMs: 20 }).catch((e: unknown) => e)) as ApiError;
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
    await expect(apiRequest("/fast", { timeoutMs: 20 })).resolves.toEqual({ ok: true });
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(signal?.aborted).toBe(false);
  });

  it("reports a success response that is not JSON as unexpected, with its status", async () => {
    installFakeBackend().on("GET", "/html", { status: 200, text: "<html>proxy page</html>" });
    const error = (await apiRequest("/html").catch((e: unknown) => e)) as ApiError;
    expect(error.status).toBe(200);
    expect(error.message).toBe("The server returned an unexpected response.");
  });

  it("calls the 401 handler with the rejected token for token-bearing requests only", async () => {
    installFakeBackend()
      .on("GET", "/platform-admin/auth/me", { status: 401, body: { detail: "Invalid or expired platform staff session." } })
      .on("POST", "/platform-admin/auth/login", { status: 401, body: { detail: "Invalid email or password" } });
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    const error = (await apiRequest("/platform-admin/auth/me", { token: "tok-1" }).catch((e: unknown) => e)) as ApiError;
    expect(error.status).toBe(401);
    expect(handler).toHaveBeenCalledWith("tok-1");

    handler.mockClear();
    const loginError = (await apiRequest("/platform-admin/auth/login", { method: "POST", body: {} }).catch(
      (e: unknown) => e,
    )) as ApiError;
    expect(loginError.message).toBe("Invalid email or password");
    expect(handler).not.toHaveBeenCalled();
  });

  it("does not treat 5xx or 503 as a session failure", async () => {
    installFakeBackend()
      .on("GET", "/a", { status: 503, body: { detail: "Platform staff authentication is not configured on this deployment." } })
      .on("GET", "/b", { status: 502, text: "<html>Bad gateway</html>" });
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    const a = (await apiRequest("/a", { token: "t" }).catch((e: unknown) => e)) as ApiError;
    expect(a.message).toBe("Platform staff authentication is not configured on this deployment.");
    expect(a.isServerError).toBe(true);

    const b = (await apiRequest("/b", { token: "t" }).catch((e: unknown) => e)) as ApiError;
    expect(b.message).toMatch(/status 502/);
    expect(handler).not.toHaveBeenCalled();
  });

  it("returns undefined for 204", async () => {
    installFakeBackend().on("DELETE", "/thing", { status: 204 });
    await expect(apiRequest("/thing", { method: "DELETE" })).resolves.toBeUndefined();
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
