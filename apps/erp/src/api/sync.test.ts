// @vitest-environment node
import { describe, expect, it } from "vitest";
import snapshotText from "../../openapi/openapi.json?raw";
import source from "../../openapi/source.json";
import {
  readCommittedSnapshot,
  SNAPSHOT_PATH,
  sourceRecord,
  SyncRefused,
  type BackendGit,
} from "../../scripts/sync-core.mjs";

// The rules of `npm run api:sync`, with a fake backend repository: it copies
// only a committed, clean, valid snapshot, and refuses everything else.

const COMMIT = "427585a64dc4033a13dcc9362ed6b18bd6f64c66";
const bytes = (text: string) => new TextEncoder().encode(text);

function fakeGit(overrides: Partial<BackendGit> = {}): BackendGit & { shown: string[] } {
  const shown: string[] = [];
  return {
    shown,
    status: () => "",
    lastCommit: () => `${COMMIT}\n`,
    show: (commit, path) => {
      shown.push(`${commit}:${path}`);
      return bytes(snapshotText);
    },
    ...overrides,
  };
}

describe("api:sync", () => {
  it("copies the snapshot as committed, and records its commit and SHA-256", () => {
    const git = fakeGit();
    const snapshot = readCommittedSnapshot(git);
    expect(git.shown).toEqual([`${COMMIT}:${SNAPSHOT_PATH}`]);
    expect(snapshot.commit).toBe(COMMIT);
    expect(new TextDecoder().decode(snapshot.content)).toBe(snapshotText);
    expect(snapshot.sha256).toBe(source.sha256);
    // The record it writes is exactly the committed openapi/source.json.
    expect(JSON.parse(sourceRecord(snapshot))).toEqual(source);
  });

  it.each([" M backend/openapi/openapi.json\n", "M  backend/openapi/openapi.json\n", "?? backend/openapi/openapi.json\n"])(
    "refuses when the backend snapshot is not clean (%j), without reading it",
    (status) => {
      const git = fakeGit({ status: () => status });
      expect(() => readCommittedSnapshot(git)).toThrow(SyncRefused);
      expect(() => readCommittedSnapshot(git)).toThrow(/uncommitted changes/);
      expect(git.shown).toEqual([]);
    },
  );

  it.each(["", "\n", "not-a-sha", "427585a"])("refuses when no commit holds the snapshot (%j)", (lastCommit) => {
    const git = fakeGit({ lastCommit: () => lastCommit });
    expect(() => readCommittedSnapshot(git)).toThrow(/No commit found/);
    expect(git.shown).toEqual([]);
  });

  it.each([
    ["truncated JSON", bytes('{"openapi": "3.1.0"')],
    ["not UTF-8", new Uint8Array([0x7b, 0xff, 0x7d])],
  ])("refuses a committed snapshot that is %s", (_label, content) => {
    const git = fakeGit({ show: () => content });
    expect(() => readCommittedSnapshot(git)).toThrow(/is not valid JSON/);
  });
});
