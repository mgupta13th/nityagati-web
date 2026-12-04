import { ApiError } from "./client";

/**
 * Mutations run only inside protected pages, but the session can end
 * between render and click. Fail clearly instead of sending an
 * unauthenticated request.
 */
export function requireToken(token: string | null): string {
  if (!token) {
    throw new ApiError(401, "Your session has ended. Please sign in again.");
  }
  return token;
}
