// Hand-written request wrapper for the Platform Staff API (ADR-0005: no
// generated OpenAPI client yet). Responsibilities:
//
// - Base URL from VITE_API_BASE_URL; optional bearer token.
// - Normalises every failure into an ApiError the UI can display:
//   {"detail": "..."}, {"detail": {"message": "..."}}, FastAPI 422
//   {"detail": [{loc, msg}]} (mapped to per-field messages), non-JSON
//   bodies, network failures and timeouts.
// - Centralised session expiry: a token-bearing request that comes back
//   401 means require_platform_staff rejected the session (expired,
//   invalid, or the account was deactivated). One handler, registered by
//   AuthContext, clears the session. Requests without a token (the login
//   call) never trigger it, so a wrong password stays a form error.
//
// Network errors and 5xx responses are NOT session failures: they never
// call the unauthorized handler, so a temporary outage cannot sign the
// user out.
//
// Never log request bodies or responses here: some responses carry
// one-time generated passwords.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const READ_TIMEOUT_MS = 30_000;
const WRITE_TIMEOUT_MS = 60_000;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export class ApiError extends Error {
  /** HTTP status, or 0 when no response was received (network failure or timeout). */
  readonly status: number;
  /** Backend validation messages keyed by request field name (422 only). */
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }
}

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  token?: string | null;
  /** Overrides the default timeout. Mainly for tests. */
  timeoutMs?: number;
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
}

export function parseErrorDetail(data: unknown): ParsedError {
  const result: ParsedError = { message: null, fieldErrors: {} };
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

  if (
    detail &&
    typeof detail === "object" &&
    "message" in detail &&
    typeof (detail as { message: unknown }).message === "string"
  ) {
    result.message = (detail as { message: string }).message;
  }

  return result;
}

function fallbackMessage(status: number): string {
  if (status >= 500) {
    return `The server could not complete the request (status ${status}). Please try again.`;
  }
  return `Request failed with status ${status}.`;
}

function networkFailureMessage(method: HttpMethod, timedOut: boolean): string {
  const base = timedOut
    ? "The server took too long to respond."
    : "Unable to reach the server. Check your connection.";
  return method === "GET"
    ? `${base} Please try again.`
    : `${base} The change may or may not have been saved. Check before trying again.`;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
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
  const timeoutMs = options.timeoutMs ?? (method === "GET" ? READ_TIMEOUT_MS : WRITE_TIMEOUT_MS);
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
      response = await fetch(`${API_BASE_URL}${path}`, {
        method,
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

      let parsed: ParsedError = { message: null, fieldErrors: {} };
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
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    try {
      return (await readBody(response)) as T;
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
