// Typed transport for the customer API (ADR-0009 §7.3). Started as a copy of
// the Management Console's apps/admin/src/api/client.ts.
//
// - Paths, methods, parameters, request bodies and success responses are
//   typed from the generated contract (./generated/schema.ts), which holds
//   customer routes only. A Platform Staff route, an unknown path, a missing
//   path parameter or a wrong body does not compile. The untyped request
//   function is not exported.
// - Base URL from VITE_API_BASE_URL; optional bearer token.
// - Every failure becomes an ApiError the UI can display:
//   {"detail": "..."}, {"detail": {"code", "message"}} (the code is kept,
//   ADR §11.2), FastAPI 422 {"detail": [{loc, msg}]} (mapped to per-field
//   messages), non-JSON bodies, network failures and timeouts.
// - Session expiry: a token-bearing request that comes back 401 calls the
//   one handler registered by the session owner (F3). Requests without a
//   token (sign-in) never trigger it. Network errors and 5xx responses never
//   call it, so a temporary outage cannot sign the user out.
// - Writes are never retried automatically (ADR §8, BE-8).
//
// Never log request bodies or responses here.

import type { components, paths } from "./generated/schema";

/** Response and request schemas of the customer API. */
export type Schemas = components["schemas"];

// The backend origin, checked on every request: a missing or malformed
// VITE_API_BASE_URL fails clearly instead of sending requests to a relative
// "undefined/..." URL on the page's own origin.
function apiBaseUrl(): string {
  const value = import.meta.env.VITE_API_BASE_URL;
  if (typeof value !== "string" || !/^https?:\/\/[^/?#]+$/.test(value)) {
    throw new Error(`VITE_API_BASE_URL must be an http(s) origin with no path, got "${String(value)}"`);
  }
  return value;
}

const READ_TIMEOUT_MS = 30_000;
const WRITE_TIMEOUT_MS = 60_000;

type Method = "get" | "post" | "put" | "patch" | "delete";

// ---- Types derived from the generated contract ----

/** Every customer path that supports the method. */
export type PathWith<M extends Method> = {
  [P in keyof paths]: [Exclude<paths[P][M], undefined>] extends [never] ? never : P;
}[keyof paths];

type Operation<P extends keyof paths, M extends Method> = Exclude<paths[P][M], undefined>;
type Params<Op> = Op extends { parameters: infer X } ? X : never;

type PathOption<Op> = Params<Op> extends { path: infer X } ? { path: X } : { path?: never };
type QueryOption<Op> =
  Params<Op> extends { query: infer Q }
    ? { query: Q }
    : Params<Op> extends { query?: infer Q }
      ? [Exclude<Q, undefined>] extends [never]
        ? { query?: never }
        : { query?: Exclude<Q, undefined> }
      : { query?: never };
type BodyOption<Op> = Op extends { requestBody: { content: { "application/json": infer B } } }
  ? { body: B }
  : Op extends { requestBody?: never }
    ? { body?: never }
    : Op extends { requestBody?: { content: { "application/json": infer B } } }
      ? { body?: B }
      : { body?: never };

interface CommonOptions {
  token?: string | null;
  /** Overrides the default timeout. Mainly for tests. */
  timeoutMs?: number;
}

export type RequestOptions<Op> = CommonOptions & PathOption<Op> & QueryOption<Op> & BodyOption<Op>;

type SuccessStatus = 200 | 201 | 202 | 204;
type Responses<Op> = Op extends { responses: infer R } ? R : never;
type JsonContent<R> = R extends { content: { "application/json": infer T } } ? T : undefined;

/** The body of the operation's success response (`undefined` for 204). */
export type ResponseOf<Op> = {
  [S in keyof Responses<Op> & SuccessStatus]: JsonContent<Responses<Op>[S]>;
}[keyof Responses<Op> & SuccessStatus];

// The options argument may be left out when nothing in it is required.
type Args<O> = {} extends O ? [options?: O] : [options: O];

// ---- Errors ----

export class ApiError extends Error {
  /** HTTP status, or 0 when no response was received (network failure or timeout). */
  readonly status: number;
  /** Backend validation messages keyed by request field name (422 only). */
  readonly fieldErrors: Record<string, string>;
  /** Machine-readable code from a `{"detail": {"code": ...}}` body, for example `BUSINESS_DAY_CLOSED`. */
  readonly code: string | null;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}, code: string | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.code = code;
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }
}

// Receives the token the rejected request carried, so the session owner can
// ignore a late 401 from a token that has already been replaced.
type UnauthorizedHandler = (rejectedToken: string) => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

// Pydantic v2 prefixes custom validator messages with "Value error, ".
function cleanValidationMessage(message: string): string {
  return message.replace(/^Value error,\s*/i, "").trim();
}

interface ParsedError {
  message: string | null;
  fieldErrors: Record<string, string>;
  code: string | null;
}

export function parseErrorDetail(data: unknown): ParsedError {
  const result: ParsedError = { message: null, fieldErrors: {}, code: null };
  if (!data || typeof data !== "object" || !("detail" in data)) {
    return result;
  }

  const detail = (data as { detail: unknown }).detail;

  if (typeof detail === "string") {
    result.message = detail;
    return result;
  }

  if (Array.isArray(detail)) {
    const messages: string[] = [];
    for (const item of detail) {
      if (!item || typeof item !== "object") continue;
      const { loc, msg } = item as { loc?: unknown; msg?: unknown };
      if (typeof msg !== "string") continue;
      const cleaned = cleanValidationMessage(msg);
      const field = Array.isArray(loc)
        ? [...loc].reverse().find((part): part is string => typeof part === "string")
        : undefined;
      if (field && !["body", "query", "path"].includes(field) && !(field in result.fieldErrors)) {
        result.fieldErrors[field] = cleaned;
      }
      messages.push(cleaned);
    }
    if (messages.length > 0) {
      result.message =
        Object.keys(result.fieldErrors).length > 0
          ? "Please correct the highlighted fields."
          : messages.slice(0, 3).join(" ");
    }
    return result;
  }

  if (detail && typeof detail === "object") {
    const { message, code } = detail as { message?: unknown; code?: unknown };
    if (typeof message === "string") result.message = message;
    if (typeof code === "string") result.code = code;
  }

  return result;
}

function fallbackMessage(status: number): string {
  if (status >= 500) {
    return `The server could not complete the request (status ${status}). Please try again.`;
  }
  return `Request failed with status ${status}.`;
}

function networkFailureMessage(method: Method, timedOut: boolean): string {
  const base = timedOut
    ? "The server took too long to respond."
    : "Unable to reach the server. Check your connection.";
  return method === "get"
    ? `${base} Please try again.`
    : `${base} The change may or may not have been saved. Check before trying again.`;
}

// ---- URLs ----

type QueryValue = string | number | boolean | null | undefined | readonly (string | number | boolean)[];

/**
 * The request path with its `{name}` segments filled in (URL-encoded) and the
 * query string appended. Undefined and null query values are left out; arrays
 * repeat the key. A missing path parameter is a programming error and throws.
 */
export function buildPath(
  template: string,
  pathParams: Record<string, unknown> = {},
  query: Record<string, QueryValue> = {},
): string {
  if (!template.startsWith("/") || template.startsWith("//")) {
    throw new Error(`API paths must be relative to the API base URL: ${template}`);
  }
  const path = template.replace(/\{([^}]+)\}/g, (_match, name: string) => {
    const value = pathParams[name];
    if (typeof value !== "string" && typeof value !== "number") {
      throw new Error(`Missing path parameter "${name}" for ${template}`);
    }
    if (String(value) === "") throw new Error(`Empty path parameter "${name}" for ${template}`);
    return encodeURIComponent(String(value));
  });
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    for (const item of Array.isArray(value) ? value : [value]) search.append(key, String(item));
  }
  const queryString = search.toString();
  return queryString ? `${path}?${queryString}` : path;
}

// ---- Request ----

interface RawOptions extends CommonOptions {
  path?: Record<string, unknown>;
  query?: Record<string, QueryValue>;
  body?: unknown;
}

async function request(method: Method, template: string, options: RawOptions = {}): Promise<unknown> {
  const url = `${apiBaseUrl()}${buildPath(template, options.path, options.query)}`;
  const headers: Record<string, string> = { Accept: "application/json" };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  // One deadline covers the whole exchange: connecting, the response
  // headers AND reading the body. A server that sends headers and then
  // stalls cannot leave a request pending forever.
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? (method === "get" ? READ_TIMEOUT_MS : WRITE_TIMEOUT_MS);
  let timedOut = false;
  // Settles when the deadline passes. Aborting the signal also cancels a
  // real fetch body; racing against this guarantees the read ends even if
  // the body stream ignores the abort.
  const deadline = new Promise<never>((_resolve, reject) => {
    controller.signal.addEventListener("abort", () => reject(new Error("timeout")), { once: true });
  });
  deadline.catch(() => {}); // Observed only while a body is being read.
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const readBody = (response: Response): Promise<unknown> => Promise.race([response.json(), deadline]);

  try {
    let response: Response;
    try {
      response = await fetch(url, {
        method: method.toUpperCase(),
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });
    } catch {
      throw new ApiError(0, networkFailureMessage(method, timedOut));
    }

    if (!response.ok) {
      if (response.status === 401 && options.token && unauthorizedHandler) {
        unauthorizedHandler(options.token);
      }

      let parsed: ParsedError = { message: null, fieldErrors: {}, code: null };
      try {
        parsed = parseErrorDetail(await readBody(response));
      } catch {
        // Not JSON (for example a proxy error page), or the body stalled
        // past the deadline. The status is still a definite answer.
      }
      throw new ApiError(
        response.status,
        parsed.message ?? fallbackMessage(response.status),
        parsed.fieldErrors,
        parsed.code,
      );
    }

    if (response.status === 204) {
      return undefined;
    }

    try {
      return await readBody(response);
    } catch (error) {
      if (!timedOut && error instanceof SyntaxError) {
        throw new ApiError(response.status, "The server returned an unexpected response.");
      }
      // The deadline passed, or the connection dropped, while the body was
      // arriving: no usable answer was received. For a write the change
      // may have been applied, which the message says.
      throw new ApiError(0, networkFailureMessage(method, timedOut));
    }
  } finally {
    clearTimeout(timer);
  }
}

function typed<M extends Method>(method: M) {
  return <P extends PathWith<M>>(path: P, ...args: Args<RequestOptions<Operation<P, M>>>) =>
    request(method, path, args[0] as RawOptions | undefined) as Promise<ResponseOf<Operation<P, M>>>;
}

/**
 * The customer API. For example:
 * `api.get("/parties/{party_id}", { path: { party_id }, token })`.
 */
export const api = {
  get: typed("get"),
  post: typed("post"),
  put: typed("put"),
  patch: typed("patch"),
  delete: typed("delete"),
};

/** The message to show for any error thrown by an API call or query. */
export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

/**
 * The requested record does not exist: 404, or 422 when the ID in the URL
 * is not a valid UUID (FastAPI rejects it before any lookup).
 */
export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 404 || error.status === 422);
}
