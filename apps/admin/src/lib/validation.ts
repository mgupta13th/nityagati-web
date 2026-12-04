import { z } from "zod";

// The Console's Content-Security-Policy forbids eval (public/_headers). Zod 4
// otherwise probes for it with `new Function("")`; the probe fails safely, but
// the browser still reports a CSP violation on every page load. jitless skips
// the probe and always uses Zod's interpreted parser (same results).
z.config({ jitless: true });

// Client-side pre-validation for a faster, clearer form experience. These
// rules mirror the backend validators exactly (FactoryFlow360
// backend/app/schemas/organization.py patterns, schemas/user.py
// _validate_name/_validate_mobile, schemas/platform_admin.py and
// schemas/platform_staff.py). They must never be stricter than the backend:
// the backend stays the authority, and its 422 messages are still shown.

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]{1}$/;
export const MOBILE_PATTERN = /^\d{10}$/;
export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MOBILE_MESSAGE = "Mobile number must be exactly 10 digits";
const EMAIL_MESSAGE = "Invalid email address";

function required(message: string) {
  return z.string().refine((value) => value.trim().length > 0, message);
}

function optionalMatching(pattern: RegExp, message: string, normalise: (v: string) => string = (v) => v) {
  return z.string().refine((value) => {
    const trimmed = value.trim();
    return trimmed === "" || pattern.test(normalise(trimmed));
  }, message);
}

function requiredMatching(requiredMessage: string, pattern: RegExp, message: string) {
  return z
    .string()
    .refine((value) => value.trim().length > 0, requiredMessage)
    .refine((value) => value.trim() === "" || pattern.test(value.trim()), message);
}

export const loginSchema = z.object({
  email: requiredMatching("Email is required", EMAIL_PATTERN, EMAIL_MESSAGE),
  password: z.string().min(1, "Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

const upper = (value: string) => value.toUpperCase();

export const createOrganizationSchema = z.object({
  name: required("Organization name cannot be empty"),
  mobile: optionalMatching(MOBILE_PATTERN, MOBILE_MESSAGE),
  email: optionalMatching(EMAIL_PATTERN, EMAIL_MESSAGE),
  gstin: optionalMatching(GSTIN_PATTERN, "Invalid GSTIN format", upper),
  pan: optionalMatching(PAN_PATTERN, "Invalid PAN format", upper),
  address: z.string(),
  owner_name: required("Name is required"),
  owner_mobile: requiredMatching("Owner mobile is required", MOBILE_PATTERN, MOBILE_MESSAGE),
  owner_email: optionalMatching(EMAIL_PATTERN, EMAIL_MESSAGE),
});
export type CreateOrganizationValues = z.infer<typeof createOrganizationSchema>;

export const createStaffSchema = z.object({
  name: required("Name is required"),
  email: requiredMatching("Email is required", EMAIL_PATTERN, EMAIL_MESSAGE),
});
export type CreateStaffValues = z.infer<typeof createStaffSchema>;
