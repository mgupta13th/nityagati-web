import { useCallback } from "react";
import { useSearchParams } from "react-router";

function readPage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

/**
 * Page number and search text kept in the URL (?page=&q=), so a list
 * survives reloads and "back" from a details page returns to the same page.
 * Changing the search always returns to page 1.
 */
export function useListParams() {
  const [params, setParams] = useSearchParams();
  const page = readPage(params.get("page"));
  const search = params.get("q") ?? "";

  const setPage = useCallback(
    (next: number) => {
      setParams((current) => {
        const updated = new URLSearchParams(current);
        if (next <= 1) updated.delete("page");
        else updated.set("page", String(next));
        return updated;
      });
    },
    [setParams],
  );

  const setSearch = useCallback(
    (next: string) => {
      setParams((current) => {
        const updated = new URLSearchParams(current);
        updated.delete("page");
        if (next) updated.set("q", next);
        else updated.delete("q");
        return updated;
      });
    },
    [setParams],
  );

  return { page, search, setPage, setSearch };
}
