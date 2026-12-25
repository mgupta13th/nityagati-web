import { describe, expect, it } from "vitest";
import { ApiError } from "../api/client";
import { shouldRetryRead } from "./queryClient";

describe("shouldRetryRead", () => {
  it("retries reads only after network failures and server errors, at most twice", () => {
    expect(shouldRetryRead(0, new ApiError(0, "network"))).toBe(true);
    expect(shouldRetryRead(1, new ApiError(503, "unavailable"))).toBe(true);
    expect(shouldRetryRead(2, new ApiError(503, "unavailable"))).toBe(false);
  });

  it("never retries a definite answer from the backend", () => {
    for (const status of [400, 401, 403, 404, 409, 422]) {
      expect(shouldRetryRead(0, new ApiError(status, "x"))).toBe(false);
    }
    expect(shouldRetryRead(0, new Error("not an API error"))).toBe(false);
  });
});
