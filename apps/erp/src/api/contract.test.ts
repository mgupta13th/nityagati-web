// @vitest-environment node
import { describe, expect, it } from "vitest";
import snapshotText from "../../openapi/openapi.json?raw";
import source from "../../openapi/source.json";
import {
  customerSpec,
  generateTypes,
  isForbiddenPath,
  type OpenApiDocument,
} from "../../scripts/openapi-customer.mjs";
import generatedText from "./generated/schema.ts?raw";

// The contract chain: FactoryFlow360's committed snapshot -> openapi/openapi.json
// (byte copy, provenance in openapi/source.json) -> customer routes only ->
// src/api/generated/schema.ts. Each link is checked here.

const snapshot = JSON.parse(snapshotText) as OpenApiDocument;

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function refsIn(value: unknown, refs = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((item) => refsIn(item, refs));
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "$ref" && typeof child === "string") refs.add(child);
      else refsIn(child, refs);
    }
  }
  return refs;
}

describe("OpenAPI snapshot", () => {
  it("is the exact file recorded in openapi/source.json", async () => {
    expect(source.repository).toBe("FactoryFlow360");
    expect(source.path).toBe("backend/openapi/openapi.json");
    expect(source.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(await sha256Hex(snapshotText)).toBe(source.sha256);
  });
});

describe("customer view of the contract", () => {
  const customer = customerSpec(snapshot);
  const allPaths = Object.keys(snapshot.paths);
  const customerPaths = Object.keys(customer.paths);

  it("removes exactly the Platform Staff and provisioning paths", () => {
    const removed = allPaths.filter((p) => !customerPaths.includes(p));
    expect(removed.length).toBeGreaterThan(0);
    expect(removed.every(isForbiddenPath)).toBe(true);
    expect(customerPaths.some(isForbiddenPath)).toBe(false);
    expect(customerPaths).toEqual(allPaths.filter((p) => !isForbiddenPath(p)));
  });

  it("keeps every schema the customer paths use, and only those", () => {
    const schemas = customer.components?.schemas ?? {};
    for (const ref of refsIn(customer)) {
      expect(ref.startsWith("#/components/schemas/")).toBe(true);
      expect(schemas).toHaveProperty(ref.slice("#/components/schemas/".length));
    }
    const used = new Set([...refsIn(customer)].map((ref) => ref.slice("#/components/schemas/".length)));
    expect(Object.keys(schemas).filter((name) => !used.has(name))).toEqual([]);
  });

  it("does not modify the snapshot it was built from", () => {
    expect(JSON.stringify(snapshot)).toBe(JSON.stringify(JSON.parse(snapshotText)));
  });
});

// What the transport (client.ts) supports. A future contract that needs more
// fails here at `npm run api:sync` time, instead of producing types the
// transport would silently get wrong.
describe("the customer contract fits the transport", () => {
  const METHODS = ["get", "post", "put", "patch", "delete"];
  type Parameter = { in: string; name: string; required?: boolean };
  type Content = Record<string, unknown>;
  type Op = {
    parameters?: Parameter[];
    requestBody?: { content?: Content };
    responses: Record<string, { content?: Content }>;
  };
  const operations: [string, string, Op, Parameter[]][] = [];
  for (const [path, item] of Object.entries(customerSpec(snapshot).paths)) {
    const shared = ((item as { parameters?: Parameter[] }).parameters ?? []) as Parameter[];
    for (const [method, op] of Object.entries(item)) {
      if (method === "parameters") continue;
      operations.push([path, method, op as Op, [...shared, ...((op as Op).parameters ?? [])]]);
    }
  }
  const label = ([path, method]: (typeof operations)[number]) => `${method.toUpperCase()} ${path}`;

  it("uses only the methods the transport offers", () => {
    expect(operations.length).toBeGreaterThan(100);
    expect(operations.filter(([, method]) => !METHODS.includes(method)).map(label)).toEqual([]);
  });

  it("has no header or cookie parameters", () => {
    expect(operations.filter(([, , , params]) => params.some((p) => p.in === "header" || p.in === "cookie")).map(label)).toEqual([]);
  });

  it("declares every {name} in a path as a required path parameter, and nothing else", () => {
    const mismatched = operations.filter(([path, , , params]) => {
      const inTemplate = [...path.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]).sort();
      const declared = params.filter((p) => p.in === "path").map((p) => p.name).sort();
      const allRequired = params.filter((p) => p.in === "path").every((p) => p.required);
      return JSON.stringify(inTemplate) !== JSON.stringify(declared) || !allRequired;
    });
    expect(mismatched.map(label)).toEqual([]);
  });

  it("sends and receives JSON only", () => {
    const nonJson = operations.filter(([, , op]) => {
      const bodies = [op.requestBody?.content, ...Object.entries(op.responses).filter(([s]) => s.startsWith("2")).map(([, r]) => r.content)];
      return bodies.some((content) => content && Object.keys(content).some((type) => type !== "application/json"));
    });
    expect(nonJson.map(label)).toEqual([]);
  });

  it("has exactly one success status per operation", () => {
    const ambiguous = operations.filter(([, , op]) => Object.keys(op.responses).filter((s) => s.startsWith("2")).length !== 1);
    expect(ambiguous.map(label)).toEqual([]);
  });
});

describe("generated types", () => {
  it("are exactly what `npm run api:generate` produces from the snapshot", async () => {
    const expected = await generateTypes(snapshot);
    expect(generatedText.replace(/\r\n/g, "\n")).toBe(expected);
  }, 60_000);
});
