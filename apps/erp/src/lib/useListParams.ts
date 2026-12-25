import { useCallback } from "react";
import { useSearchParams } from "react-router";

// The list conventions every list page follows (WEB-007 sprint F4): page,
// page size, sort and search text live in the URL, so a list survives reloads,
// can be shared as a link, and "back" from a detail page returns to the same
// view. Based on apps/admin/src/lib/useListParams.ts, extended with sort and
// page size. Lists send these to the backend where the API supports them.
//
// URL form: ?page=2&size=50&sort=-name&q=steel. A leading "-" on sort means
// descending. Defaults (page 1, the page's default size, no sort, no search)
// are left out of the URL.

export const PAGE_SIZES = [20, 50, 100] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

export interface ListSort {
  field: string;
  direction: "asc" | "desc";
}

function readPage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

function readSize(value: string | null, fallback: PageSize): PageSize {
  const size = Number(value);
  return (PAGE_SIZES as readonly number[]).includes(size) ? (size as PageSize) : fallback;
}

/** Reads `name` or `-name`; anything else (or a field the page does not allow) is no sort. */
export function readSort(value: string | null, allowed: readonly string[]): ListSort | null {
  if (!value) return null;
  const descending = value.startsWith("-");
  const field = descending ? value.slice(1) : value;
  return allowed.includes(field) ? { field, direction: descending ? "desc" : "asc" } : null;
}

interface ListParamsOptions {
  /** Fields this list can sort by. Default: none. */
  sortFields?: readonly string[];
  /** Page size when the URL names none. Default 20. */
  defaultSize?: PageSize;
}

export function useListParams({ sortFields = [], defaultSize = 20 }: ListParamsOptions = {}) {
  const [params, setParams] = useSearchParams();
  const page = readPage(params.get("page"));
  const size = readSize(params.get("size"), defaultSize);
  const sort = readSort(params.get("sort"), sortFields);
  const search = params.get("q") ?? "";

  const update = useCallback(
    (change: (next: URLSearchParams) => void) => {
      setParams((current) => {
        const next = new URLSearchParams(current);
        change(next);
        return next;
      });
    },
    [setParams],
  );

  const setPage = useCallback(
    (value: number) =>
      update((next) => {
        if (value <= 1) next.delete("page");
        else next.set("page", String(value));
      }),
    [update],
  );

  // Changing what is listed, or how much per page, always returns to page 1.
  const setSize = useCallback(
    (value: PageSize) =>
      update((next) => {
        next.delete("page");
        if (value === defaultSize) next.delete("size");
        else next.set("size", String(value));
      }),
    [update, defaultSize],
  );

  const setSort = useCallback(
    (value: ListSort | null) =>
      update((next) => {
        next.delete("page");
        if (value) next.set("sort", value.direction === "desc" ? `-${value.field}` : value.field);
        else next.delete("sort");
      }),
    [update],
  );

  const setSearch = useCallback(
    (value: string) =>
      update((next) => {
        next.delete("page");
        if (value) next.set("q", value);
        else next.delete("q");
      }),
    [update],
  );

  return { page, size, sort, search, setPage, setSize, setSort, setSearch };
}
