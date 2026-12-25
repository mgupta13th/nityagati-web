// Types for openapi-customer.mjs, so the TypeScript tests can import it.

export declare const FORBIDDEN_PREFIXES: readonly string[];
export declare const GENERATED_HEADER: string;

export interface OpenApiDocument {
  paths: Record<string, Record<string, unknown>>;
  components?: { schemas?: Record<string, unknown>; [key: string]: unknown };
  [key: string]: unknown;
}

export declare function isForbiddenPath(path: string): boolean;
export declare function customerSpec(spec: OpenApiDocument): OpenApiDocument;
export declare function generateTypes(spec: OpenApiDocument): Promise<string>;
