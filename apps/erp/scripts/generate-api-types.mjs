// Regenerates src/api/generated/schema.ts from openapi/openapi.json.
// Usage (from apps/erp): npm run api:generate
//
// Deterministic: the same snapshot and the pinned openapi-typescript version
// always give the same file. src/api/generated.test.ts fails if the committed
// file differs from what this script would write.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { generateTypes } from "./openapi-customer.mjs";

const appDir = fileURLToPath(new URL("..", import.meta.url));
const snapshotPath = `${appDir}openapi/openapi.json`;
const outputDir = `${appDir}src/api/generated`;
const outputPath = `${outputDir}/schema.ts`;

const spec = JSON.parse(readFileSync(snapshotPath, "utf8"));
const source = await generateTypes(spec);
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, source);
console.log(`Wrote ${outputPath} (${source.split("\n").length} lines)`);
