// Types for sync-core.mjs, so the TypeScript tests can import it.

export declare const SNAPSHOT_PATH: string;

export declare class SyncRefused extends Error {}

export interface BackendGit {
  status(path: string): string;
  lastCommit(path: string): string;
  show(commit: string, path: string): Uint8Array;
}

export interface CommittedSnapshot {
  commit: string;
  content: Uint8Array;
  sha256: string;
}

export declare function readCommittedSnapshot(git: BackendGit): CommittedSnapshot;
export declare function sourceRecord(snapshot: { commit: string; sha256: string }): string;
