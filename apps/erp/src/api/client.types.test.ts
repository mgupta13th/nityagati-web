import { describe, expectTypeOf, it } from "vitest";
import { api, type Schemas } from "./client";

// Compile-time checks of the typed transport. `npm run typecheck` (part of
// `npm run build`) fails if any call marked @ts-expect-error compiles, or if
// any other call does not. The function is never called.

// A Platform Staff path, built at the type level so the literal never
// appears in src (src/api/customerOnly.test.ts scans for it).
type PlatformStaffPath = `/platform-${"admin"}/staff`;

declare const id: string;
declare const partyCreate: Schemas["PartyCreate"];
declare const platformPath: PlatformStaffPath;

function typeChecks() {
  // No options needed when nothing is required.
  void api.get("/auth/me");
  void api.get("/parties");
  void api.get("/parties", { query: { search: "steel", page: 1, size: 50 } });

  // Required query parameters must be given.
  // @ts-expect-error from_date and to_date are required
  void api.get("/reports/day-book");
  void api.get("/reports/day-book", { query: { from_date: "2026-12-01", to_date: "2026-12-25" } });

  // Path parameters are required and named exactly.
  // @ts-expect-error party_id is required
  void api.get("/parties/{party_id}");
  // @ts-expect-error unknown path parameter
  void api.get("/parties/{party_id}", { path: { id } });
  void api.get("/parties/{party_id}", { path: { party_id: id } });

  // Request bodies are required and typed.
  // @ts-expect-error the body is required
  void api.post("/parties");
  void api.post("/parties", { body: partyCreate });
  // @ts-expect-error GET takes no body
  void api.get("/auth/me", { body: {} });

  // Only methods the route supports.
  // @ts-expect-error /auth/me has no PUT
  void api.put("/auth/me");

  // Unknown and Platform Staff paths do not compile.
  // @ts-expect-error not a customer route
  void api.get("/does-not-exist");
  // @ts-expect-error Platform Staff routes are not in the customer contract
  void api.get(platformPath);

  // Responses are typed from the contract.
  expectTypeOf(api.get("/reports/day-book", { query: { from_date: "", to_date: "" } })).resolves.toEqualTypeOf<
    Schemas["DayBookResponse"]
  >();
  expectTypeOf(api.delete("/sales/{sale_id}", { path: { sale_id: id } })).resolves.toEqualTypeOf<undefined>();
}

describe("typed transport", () => {
  it("is checked at compile time", () => {
    expectTypeOf(typeChecks).toBeFunction();
  });
});
