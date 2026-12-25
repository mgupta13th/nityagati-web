import { describe, expect, it } from "vitest";

// The Web ERP calls customer routes only (ADR-0009 §7.3). This fails the test
// run, and so the build in CI, if any source file under src, including the
// generated contract, names a Platform Staff or provisioning route. The
// patterns are concatenated so that this file does not contain them.
const FORBIDDEN = ["/platform" + "-admin", "/organization" + "-provisioning"];

const sources = import.meta.glob<string>("/src/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("customer routes only", () => {
  it("scans the whole source tree, including the generated contract", () => {
    const files = Object.keys(sources);
    expect(files).toContain("/src/api/generated/schema.ts");
    expect(files).toContain("/src/api/client.ts");
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(FORBIDDEN)("no source file mentions %s", (pattern) => {
    const offenders = Object.entries(sources)
      .filter(([, text]) => text.includes(pattern))
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });
});
