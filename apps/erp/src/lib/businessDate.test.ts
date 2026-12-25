import { describe, expect, it } from "vitest";
import { formatBusinessDate, isBusinessDate, todayInIndia } from "./businessDate";

describe("todayInIndia", () => {
  it("changes at midnight in India, not at midnight UTC", () => {
    // 23:59:59 IST on 24 December is 18:29:59 UTC.
    expect(todayInIndia(new Date("2026-12-24T18:29:59Z"))).toBe("2026-12-24");
    // 00:00 IST on 25 December is 18:30 UTC on the 24th.
    expect(todayInIndia(new Date("2026-12-24T18:30:00Z"))).toBe("2026-12-25");
    // 05:29 IST: still the 25th in India, while UTC already shows the 24th's evening.
    expect(todayInIndia(new Date("2026-12-24T23:59:00Z"))).toBe("2026-12-25");
  });

  it("handles year ends", () => {
    expect(todayInIndia(new Date("2026-12-31T18:30:00Z"))).toBe("2027-01-01");
  });
});

describe("isBusinessDate", () => {
  it.each(["2026-12-25", "2024-02-29", "2000-01-01"])("accepts %s", (value) => {
    expect(isBusinessDate(value)).toBe(true);
  });

  it.each(["2026-02-29", "2026-13-01", "2026-12-32", "2026-1-5", "25-12-2026", "2026-12-25T00:00:00", ""])(
    "rejects %s",
    (value) => {
      expect(isBusinessDate(value)).toBe(false);
    },
  );
});

describe("formatBusinessDate", () => {
  it("formats the calendar day without time-zone shifts", () => {
    expect(formatBusinessDate("2026-12-25")).toBe("25 Dec 2026");
    expect(formatBusinessDate("2027-01-01")).toBe("1 Jan 2027");
  });

  it("refuses anything that is not a business date", () => {
    expect(() => formatBusinessDate("2026-02-30")).toThrow(TypeError);
  });
});
