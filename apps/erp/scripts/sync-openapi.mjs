// Copies the backend's committed OpenAPI snapshot into openapi/openapi.json and
// records where it came from in openapi/source.json.
// Usage (from apps/erp): npm run api:sync
//
// The source is the FactoryFlow360 repository, by default the sibling folder
// of nityagati-web; set FF360_DIR to use another checkout. The snapshot is
// read from FactoryFlow360's HEAD commit (git show), never from its working
// tree, so the copy is always a committed contract. The script refuses if the
// working-tree snapshot has uncommitted changes, because then HEAD would not
// be the contract the developer just exported.
//
// Reads FactoryFlow360 only; never writes to it. Run api:generate afterwards
// (the npm script does both).

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SNAPSHOT = "backend/openapi/openapi.json";
const appDir = fileURLToPath(new URL("..", import.meta.url));
const backendRepo = resolve(process.env.FF360_DIR ?? resolve(appDir, "../../../FactoryFlow360"));

const git = (...args) => execFileSync("git", ["-C", backendRepo, ...args], { encoding: "utf8" });

const dirty = git("status", "--porcelain", "--", SNAPSHOT).trim();
if (dirty) {
  console.error(`Refusing: ${SNAPSHOT} has uncommitted changes in ${backendRepo}. Commit the backend snapshot first.`);
  process.exit(1);
}

const commit = git("log", "-1", "--format=%H", "--", SNAPSHOT).trim();
if (!/^[0-9a-f]{40}$/.test(commit)) {
  console.error(`Refusing: no commit found for ${SNAPSHOT} in ${backendRepo}.`);
  process.exit(1);
}
const content = execFileSync("git", ["-C", backendRepo, "show", `${commit}:${SNAPSHOT}`]);
JSON.parse(content.toString("utf8")); // must be valid JSON

const sha256 = createHash("sha256").update(content).digest("hex");
mkdirSync(`${appDir}openapi`, { recursive: true });
writeFileSync(`${appDir}openapi/openapi.json`, content);
writeFileSync(
  `${appDir}openapi/source.json`,
  `${JSON.stringify({ repository: "FactoryFlow360", path: SNAPSHOT, commit, sha256 }, null, 2)}\n`,
);
console.log(`Copied ${SNAPSHOT} from FactoryFlow360 ${commit.slice(0, 7)} (sha256 ${sha256.slice(0, 16)}…)`);
