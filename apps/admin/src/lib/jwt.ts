// Reads the `exp` claim of a JWT for display only (for example "session
// expires at 14:30"). The signature is NOT verified here and the result is
// never used for authorization: the backend re-checks every request.
export function readTokenExpiry(token: string | null): Date | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload: unknown = JSON.parse(atob(padded));
    if (payload && typeof payload === "object" && "exp" in payload) {
      const exp = (payload as { exp: unknown }).exp;
      if (typeof exp === "number" && Number.isFinite(exp)) {
        return new Date(exp * 1000);
      }
    }
  } catch {
    // Not a readable JWT payload.
  }
  return null;
}
