// Formatting of money and quantities exactly as the backend sent them.
//
// The API renders Pydantic Decimal fields as JSON strings ("1234.50") and
// float() fields as JSON numbers (ADR-0009 §7.3: 15 documented responses use
// strings). The Web ERP never calculates balances or totals (ADR §10): it
// only formats what the API returns. Formatting works on the decimal digits
// themselves, never through floating-point arithmetic, so a string amount is
// shown exactly, whatever its size.

const DECIMAL = /^(-)?(\d+)(?:\.(\d+))?$/;

/** True for a plain decimal string such as "12", "-0.5" or "1234.50". */
export function isDecimalString(value: string): boolean {
  return DECIMAL.test(value);
}

const EXPONENT = /^(-)?(\d+)(?:\.(\d+))?e([+-]\d+)$/i;

// The shortest exact decimal text of a JSON number, without exponent.
// JavaScript writes numbers below 1e-6 in exponent form ("9.9e-7"); those are
// expanded digit by digit ("0.00000099"), so they round like any other value.
function numberToDecimalString(value: number): string {
  if (!Number.isFinite(value)) throw new TypeError(`Not a finite amount: ${value}`);
  if (Math.abs(value) >= 1e21) throw new TypeError(`Amount out of range: ${value}`);
  const text = String(value);
  const match = EXPONENT.exec(text);
  if (!match) return text;
  const [, sign = "", integer, fraction = "", exponent] = match;
  const digits = integer + fraction;
  const point = integer.length + Number(exponent);
  if (point <= 0) return `${sign}0.${"0".repeat(-point)}${digits}`;
  if (point >= digits.length) return `${sign}${digits}${"0".repeat(point - digits.length)}`;
  return `${sign}${digits.slice(0, point)}.${digits.slice(point)}`;
}

// Rounds a decimal string half away from zero to `places` digits, on the digits.
function roundDecimal(value: string, places: number): { negative: boolean; integer: string; fraction: string } {
  const match = DECIMAL.exec(value);
  if (!match) throw new TypeError(`Not a decimal amount: "${value}"`);
  const [, sign, integerPart, fractionPart = ""] = match;
  const digits = integerPart + fractionPart.padEnd(places, "0").slice(0, places);
  let scaled = BigInt(digits);
  if (fractionPart.length > places && fractionPart.charCodeAt(places) >= "5".charCodeAt(0)) {
    scaled += 1n;
  }
  const text = scaled.toString().padStart(places + 1, "0");
  const integer = text.slice(0, text.length - places);
  const fraction = text.slice(text.length - places);
  return { negative: sign === "-" && scaled !== 0n, integer, fraction };
}

// Indian digit grouping: the last three digits, then groups of two (12,34,567).
function groupIndian(integer: string): string {
  if (integer.length <= 3) return integer;
  const last3 = integer.slice(-3);
  const rest = integer.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last3}`;
}

export interface FormatAmountOptions {
  /** Digits after the decimal point. Default 2. */
  fractionDigits?: number;
  /** Prefix with the rupee sign. Default false. */
  rupees?: boolean;
}

/**
 * An amount from the API, formatted with Indian grouping and a fixed number of
 * decimals: "1234567.5" -> "12,34,567.50". Accepts the API's decimal strings and
 * JSON numbers. Throws TypeError for anything else, so a malformed value is
 * never shown as a plausible figure.
 */
export function formatAmount(value: string | number, options: FormatAmountOptions = {}): string {
  const places = options.fractionDigits ?? 2;
  if (!Number.isInteger(places) || places < 0 || places > 6) {
    throw new RangeError(`fractionDigits must be 0 to 6, got ${places}`);
  }
  const text = typeof value === "number" ? numberToDecimalString(value) : value.trim();
  const { negative, integer, fraction } = roundDecimal(text, places);
  const body = places > 0 ? `${groupIndian(integer)}.${fraction}` : groupIndian(integer);
  const withSymbol = options.rupees ? `₹${body}` : body;
  return negative ? `-${withSymbol}` : withSymbol;
}
