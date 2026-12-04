import { describe, expect, it } from "vitest";
import { ApiError } from "../api/client";
import { shouldRetryRead } from "../app/queryClient";
import { formatUtc, parseServerTimestamp } from "./dates";
import { readTokenExpiry } from "./jwt";
import { createOrganizationSchema, createStaffSchema, loginSchema, UUID_PATTERN } from "./validation";

describe("parseServerTimestamp", () => {
  it("reads a timestamp without an offset as UTC", () => {
    expect(parseServerTimestamp("2026-12-03T18:11:40").toISOString()).toBe("2026-12-03T18:11:40.000Z");
    expect(parseServerTimestamp("2026-12-03T18:11:40.123456").toISOString()).toBe("2026-12-03T18:11:40.123Z");
  });

  it("keeps an explicit offset", () => {
    expect(parseServerTimestamp("2026-12-03T18:11:40Z").toISOString()).toBe("2026-12-03T18:11:40.000Z");
    expect(parseServerTimestamp("2026-12-03T23:41:40+05:30").toISOString()).toBe("2026-12-03T18:11:40.000Z");
  });

  it("reads offset-less timestamps as local time when the database runs in the viewer's zone", () => {
    const local = parseServerTimestamp("2026-12-04T01:17:38", "local");
    expect([local.getFullYear(), local.getMonth(), local.getDate(), local.getHours(), local.getMinutes()]).toEqual([
      2026, 11, 4, 1, 17,
    ]);
    // An explicit offset wins in either mode.
    expect(parseServerTimestamp("2026-12-03T18:11:40Z", "local").toISOString()).toBe("2026-12-03T18:11:40.000Z");
  });

  it("formats an unambiguous UTC label", () => {
    expect(formatUtc("2026-12-03T18:11:40")).toBe("2026-12-03 18:11:40 UTC");
  });
});

describe("shouldRetryRead", () => {
  it("retries only network failures and 5xx, at most twice", () => {
    expect(shouldRetryRead(0, new ApiError(0, "net"))).toBe(true);
    expect(shouldRetryRead(1, new ApiError(503, "down"))).toBe(true);
    expect(shouldRetryRead(2, new ApiError(503, "down"))).toBe(false);
    expect(shouldRetryRead(0, new ApiError(401, "expired"))).toBe(false);
    expect(shouldRetryRead(0, new ApiError(404, "missing"))).toBe(false);
    expect(shouldRetryRead(0, new ApiError(422, "invalid"))).toBe(false);
    expect(shouldRetryRead(0, new Error("render"))).toBe(false);
  });
});

describe("readTokenExpiry", () => {
  it("reads exp from a JWT payload", () => {
    const payload = btoa(JSON.stringify({ sub: "x", exp: 1_800_000_000 })).replace(/=+$/, "");
    expect(readTokenExpiry(`h.${payload}.s`)?.toISOString()).toBe(new Date(1_800_000_000_000).toISOString());
  });

  it("returns null for anything unreadable", () => {
    expect(readTokenExpiry(null)).toBeNull();
    expect(readTokenExpiry("not-a-jwt")).toBeNull();
    expect(readTokenExpiry("a.%%%.c")).toBeNull();
    expect(readTokenExpiry(`a.${btoa(JSON.stringify({ sub: "x" }))}.c`)).toBeNull();
  });
});

const validOrganization = {
  name: "Shakti Steels",
  mobile: "",
  email: "",
  gstin: "",
  pan: "",
  address: "",
  owner_name: "Ravi",
  owner_mobile: "9123456780",
  owner_email: "",
};

function organizationErrors(values: Partial<typeof validOrganization>) {
  const result = createOrganizationSchema.safeParse({ ...validOrganization, ...values });
  return result.success ? {} : Object.fromEntries(result.error.issues.map((i) => [i.path.join("."), i.message]));
}

describe("validation mirrors the backend", () => {
  it("accepts the minimum valid organization", () => {
    expect(organizationErrors({})).toEqual({});
  });

  it("requires name, owner name and a 10-digit owner mobile", () => {
    expect(organizationErrors({ name: "   ", owner_name: "", owner_mobile: "" })).toEqual({
      name: "Organization name cannot be empty",
      owner_name: "Name is required",
      owner_mobile: "Owner mobile is required",
    });
    expect(organizationErrors({ owner_mobile: "98765" })).toEqual({
      owner_mobile: "Mobile number must be exactly 10 digits",
    });
    expect(organizationErrors({ owner_mobile: "98765abcde" }).owner_mobile).toBeDefined();
  });

  it("checks optional fields only when filled, using the backend patterns", () => {
    expect(organizationErrors({ mobile: "12345" }).mobile).toBe("Mobile number must be exactly 10 digits");
    expect(organizationErrors({ email: "nope" }).email).toBe("Invalid email address");
    expect(organizationErrors({ gstin: "27AAAAA0000A1Z5" })).toEqual({});
    // The backend upper-cases GSTIN and PAN before matching.
    expect(organizationErrors({ gstin: "27aaaaa0000a1z5", pan: "abcde1234f" })).toEqual({});
    expect(organizationErrors({ gstin: "27AAAAA0000A1X5" }).gstin).toBe("Invalid GSTIN format");
    expect(organizationErrors({ pan: "ABCDE12345" }).pan).toBe("Invalid PAN format");
  });

  it("validates staff and login forms", () => {
    expect(createStaffSchema.safeParse({ name: "A", email: "a@b.co" }).success).toBe(true);
    expect(createStaffSchema.safeParse({ name: " ", email: "a@b.co" }).success).toBe(false);
    expect(createStaffSchema.safeParse({ name: "A", email: "a@b" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });

  it("recognises full UUIDs only", () => {
    expect(UUID_PATTERN.test("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa")).toBe(true);
    expect(UUID_PATTERN.test("aaaaaaaa")).toBe(false);
  });
});
