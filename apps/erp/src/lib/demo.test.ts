import { describe, expect, it } from "vitest";
import { isDemoOrganization } from "./demo";

describe("isDemoOrganization", () => {
  it("matches the exact name only", () => {
    expect(isDemoOrganization("Nityagati Demo")).toBe(true);
    for (const other of ["nityagati demo", "Nityagati Demo ", "Nityagati Demo 2", "Demo", "", null, undefined]) {
      expect(isDemoOrganization(other)).toBe(false);
    }
  });
});
