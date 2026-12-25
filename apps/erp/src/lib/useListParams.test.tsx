import { act, render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { readSort, useListParams } from "./useListParams";

type Params = ReturnType<typeof useListParams>;

// Renders the hook on a list page and returns its latest value and the URL.
function renderList(url: string, options?: Parameters<typeof useListParams>[0]) {
  const latest: { current: Params | null } = { current: null };
  function List() {
    latest.current = useListParams(options);
    return null;
  }
  const router = createMemoryRouter([{ path: "/parties", element: <List /> }], { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return {
    params: () => latest.current!,
    search: () => router.state.location.search,
    change: (fn: (p: Params) => void) => act(async () => fn(latest.current!)),
  };
}

const SORTABLE = { sortFields: ["name", "created_at"] };

describe("useListParams", () => {
  it("reads page, size, sort and search from the URL", () => {
    const list = renderList("/parties?page=3&size=50&sort=-name&q=steel", SORTABLE);
    expect(list.params()).toMatchObject({
      page: 3,
      size: 50,
      sort: { field: "name", direction: "desc" },
      search: "steel",
    });
  });

  it("falls back to defaults for missing or invalid values", () => {
    const list = renderList("/parties?page=0&size=33&sort=secret&q=", SORTABLE);
    expect(list.params()).toMatchObject({ page: 1, size: 20, sort: null, search: "" });
  });

  it("writes changes to the URL and leaves defaults out", async () => {
    const list = renderList("/parties", SORTABLE);
    await list.change((p) => p.setPage(2));
    expect(list.search()).toBe("?page=2");
    await list.change((p) => p.setPage(1));
    expect(list.search()).toBe("");
    await list.change((p) => p.setSort({ field: "created_at", direction: "desc" }));
    expect(list.search()).toBe("?sort=-created_at");
    await list.change((p) => p.setSize(100));
    expect(list.search()).toBe("?sort=-created_at&size=100");
    await list.change((p) => p.setSize(20));
    expect(list.search()).toBe("?sort=-created_at");
  });

  it("returns to page 1 when the search, sort or page size changes", async () => {
    const list = renderList("/parties?page=4&q=a", SORTABLE);
    await list.change((p) => p.setSearch("steel"));
    expect(list.search()).toBe("?q=steel");
    await list.change((p) => p.setPage(3));
    await list.change((p) => p.setSort({ field: "name", direction: "asc" }));
    expect(list.search()).toBe("?q=steel&sort=name");
    await list.change((p) => p.setPage(3));
    await list.change((p) => p.setSize(50));
    expect(list.search()).toBe("?q=steel&sort=name&size=50");
  });
});

describe("readSort", () => {
  it("accepts only the fields a list allows", () => {
    expect(readSort("name", ["name"])).toEqual({ field: "name", direction: "asc" });
    expect(readSort("-name", ["name"])).toEqual({ field: "name", direction: "desc" });
    expect(readSort("--name", ["name"])).toBeNull();
    expect(readSort("password", ["name"])).toBeNull();
    expect(readSort(null, ["name"])).toBeNull();
  });
});
