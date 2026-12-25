// Copies the backend's committed OpenAPI snapshot into openapi/openapi.json and
// records where it came from in openapi/source.json.
// Usage (from apps/erp): npm run api:sync
//
// The source is the FactoryFlow360 repository, by default the sibling folder
// of nityagati-web; set FF360_DIR to use another checkout. The snapshot is
// read as committed (git show), never from the working tree, and the script
// refuses if the working-tree snapshot has uncommitted changes, because then
// the last commit would not be the contract the developer just exported.
// The rules are in sync-core.mjs and tested in src/api/sync.test.ts.
//
// Reads FactoryFlow360 only, through Git; never writes to it. Run
// api:generate afterwards (the npm script does both).

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readCommittedSnapshot, SNAPSHOT_PATH, sourceRecord, SyncRefused } from "./sync-core.mjs";

const appDir = fileURLToPath(new URL("..", import.meta.url));
const backendRepo = resolve(process.env.FF360_DIR ?? resolve(appDir, "../../../FactoryFlow360"));

const run = (...args) => execFileSync("git", ["-C", backendRepo, ...args]);
const git = {
  status: (path) => run("status", "--porcelain", "--", path).toString("utf8"),
  lastCommit: (path) => run("log", "-1", "--format=%H", "--", path).toString("utf8"),
  show: (commit, path) => run("show", `${commit}:${path}`),
};

let snapshot;
try {
  snapshot = readCommittedSnapshot(git);
} catch (error) {
  if (error instanceof SyncRefused) {
    console.error(`Refusing (${backendRepo}): ${error.message}`);
    process.exit(1);
  }
  throw error;
}

mkdirSync(`${appDir}openapi`, { recursive: true });
writeFileSync(`${appDir}openapi/openapi.json`, snapshot.content);
writeFileSync(`${appDir}openapi/source.json`, sourceRecord(snapshot));
console.log(
  `Copied ${SNAPSHOT_PATH} from FactoryFlow360 ${snapshot.commit.slice(0, 7)} (sha256 ${snapshot.sha256.slice(0, 16)}…)`,
);
