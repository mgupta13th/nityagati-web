import { describe, expect, it } from "vitest";
import { formatAmount, isDecimalString } from "./money";

describe("formatAmount", () => {
  it.each([
    ["0", "0.00"],
    ["2.00", "2.00"],
    ["2.5", "2.50"],
    ["999", "999.00"],
    ["1000", "1,000.00"],
    ["123456", "1,23,456.00"],
    ["1234567.89", "12,34,567.89"],
    ["-1234567.89", "-12,34,567.89"],
    ["100000000", "10,00,00,000.00"],
  ])("formats the decimal string %s as %s", (input, expected) => {
    expect(formatAmount(input)).toBe(expected);
  });

  it("rounds half away from zero on the digits", () => {
    expect(formatAmount("1.005")).toBe("1.01");
    expect(formatAmount("1.004")).toBe("1.00");
    expect(formatAmount("-1.005")).toBe("-1.01");
    expect(formatAmount("9.995")).toBe("10.00");
    expect(formatAmount("99999.995")).toBe("1,00,000.00");
  });

  it("never shows a negative zero", () => {
    expect(formatAmount("-0.004")).toBe("0.00");
    expect(formatAmount("-0")).toBe("0.00");
  });

  it("is exact beyond floating-point precision", () => {
    // As a JavaScript number this would be 12345678901234568 (17 significant digits lost).
    expect(formatAmount("12345678901234567.89")).toBe("12,34,56,78,90,12,34,567.89");
    expect(formatAmount("0.1234567890123456789", { fractionDigits: 6 })).toBe("0.123457");
  });

  it("accepts JSON numbers through their exact decimal text", () => {
    expect(formatAmount(100)).toBe("100.00");
    expect(formatAmount(1.005)).toBe("1.01"); // 1.005.toFixed(2) would give "1.00"
    expect(formatAmount(-2500.5)).toBe("-2,500.50");
    expect(formatAmount(1e-7)).toBe("0.00");
  });

  it("expands numbers JavaScript writes in exponent form, exactly", () => {
    // String(9.9e-7) is "9.9e-7"; at 6 decimals it must round up, not vanish.
    expect(formatAmount(9.9e-7, { fractionDigits: 6 })).toBe("0.000001");
    expect(formatAmount(4.9e-7, { fractionDigits: 6 })).toBe("0.000000");
    expect(formatAmount(-9.9e-7, { fractionDigits: 6 })).toBe("-0.000001");
    expect(formatAmount(1.5e-6, { fractionDigits: 6 })).toBe("0.000002");
  });

  it("supports other precisions and the rupee sign", () => {
    expect(formatAmount("12.3456", { fractionDigits: 3 })).toBe("12.346");
    expect(formatAmount("12.5", { fractionDigits: 0 })).toBe("13");
    expect(formatAmount("1234.5", { rupees: true })).toBe("₹1,234.50");
    expect(formatAmount("-1234.5", { rupees: true })).toBe("-₹1,234.50");
  });

  it.each(["", "abc", "1,234.00", "1e5", "₹10", ".5", "5.", "--1", " "])(
    "refuses the malformed value %j instead of guessing",
    (input) => {
      expect(() => formatAmount(input)).toThrow(TypeError);
    },
  );

  it("refuses non-finite and out-of-range numbers", () => {
    expect(() => formatAmount(Number.NaN)).toThrow(TypeError);
    expect(() => formatAmount(Number.POSITIVE_INFINITY)).toThrow(TypeError);
    expect(() => formatAmount(1e21)).toThrow(TypeError);
  });

  it("refuses unsupported precisions", () => {
    expect(() => formatAmount("1", { fractionDigits: 7 })).toThrow(RangeError);
    expect(() => formatAmount("1", { fractionDigits: 1.5 })).toThrow(RangeError);
  });
});

describe("isDecimalString", () => {
  it("accepts plain decimals only", () => {
    expect(isDecimalString("12")).toBe(true);
    expect(isDecimalString("-0.50")).toBe(true);
    expect(isDecimalString("1e5")).toBe(false);
    expect(isDecimalString("1,000")).toBe(false);
  });
});
