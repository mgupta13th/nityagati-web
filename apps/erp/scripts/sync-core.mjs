// The decision logic of `npm run api:sync` (scripts/sync-openapi.mjs), kept
// apart from the real `git` so that src/api/sync.test.ts can test every
// refusal with a fake repository.

import { createHash } from "node:crypto";

export const SNAPSHOT_PATH = "backend/openapi/openapi.json";

export class SyncRefused extends Error {
  constructor(message) {
    super(message);
    this.name = "SyncRefused";
  }
}

/**
 * Reads the backend snapshot exactly as committed, or refuses.
 *
 * `git` provides three read-only operations on the backend repository:
 * - status(path): `git status --porcelain -- path` output ("" when clean);
 * - lastCommit(path): the SHA of the last commit that changed `path` ("" if none);
 * - show(commit, path): the file's bytes at that commit.
 *
 * Returns { commit, content, sha256 }. Throws SyncRefused when the working-tree
 * snapshot has uncommitted changes, when no commit holds it, or when the
 * committed file is not valid JSON.
 */
export function readCommittedSnapshot(git) {
  if (git.status(SNAPSHOT_PATH).trim() !== "") {
    throw new SyncRefused(`${SNAPSHOT_PATH} has uncommitted changes in the backend repository. Commit the backend snapshot first.`);
  }
  const commit = git.lastCommit(SNAPSHOT_PATH).trim();
  if (!/^[0-9a-f]{40}$/.test(commit)) {
    throw new SyncRefused(`No commit found for ${SNAPSHOT_PATH} in the backend repository.`);
  }
  const content = git.show(commit, SNAPSHOT_PATH);
  try {
    JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(content));
  } catch {
    throw new SyncRefused(`${SNAPSHOT_PATH} at ${commit.slice(0, 7)} is not valid JSON.`);
  }
  const sha256 = createHash("sha256").update(content).digest("hex");
  return { commit, content, sha256 };
}

/** The text of openapi/source.json for a snapshot. */
export function sourceRecord({ commit, sha256 }) {
  return `${JSON.stringify({ repository: "FactoryFlow360", path: SNAPSHOT_PATH, commit, sha256 }, null, 2)}\n`;
}
