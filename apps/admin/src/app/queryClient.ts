import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../api/client";

const MAX_READ_RETRIES = 2;

// Reads are retried only for failures that may be temporary: no response
// (network error or timeout) or a 5xx. A 4xx is a definite answer from the
// backend (401 also clears the session via the client's handler), so it is
// never retried.
export function shouldRetryRead(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_READ_RETRIES) return false;
  return error instanceof ApiError && (error.isNetworkError || error.isServerError);
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetryRead,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
      mutations: {
        // Never retry a write automatically: a request that timed out may
        // still have been applied (for example an organization created),
        // and a blind retry could duplicate it.
        retry: false,
      },
    },
  });
}
