import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { AppProviders } from "../app/AppProviders";
import { appRoutes } from "../app/AppRoutes";
import { AuthProvider, TOKEN_STORAGE_KEY } from "../auth/AuthContext";
import { TOKEN } from "./fakeBackend";

type TestRouter = ReturnType<typeof createMemoryRouter>;

let currentRouter: TestRouter | null = null;

/** The path (with query string) the router is currently showing. */
export function currentPath(): string {
  if (!currentRouter) return "";
  const { pathname, search } = currentRouter.state.location;
  return `${pathname}${search}`;
}

interface RenderAppOptions {
  route?: string;
  /** Browser history to start with (overrides `route`), e.g. to test Back/Forward. */
  history?: string[];
  /** Which `history` entry is current. Defaults to the last one. */
  historyIndex?: number;
  /** Put a token in sessionStorage first, as after an earlier login. */
  signedIn?: boolean;
}

/** Renders the real Console routes and providers in a memory data router. */
export function renderApp({ route = "/", history, historyIndex, signedIn = true }: RenderAppOptions = {}) {
  if (signedIn) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, TOKEN);
  }
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0 }, mutations: { retry: false } },
  });
  const entries = history ?? [route];
  const router = createMemoryRouter(appRoutes, {
    initialEntries: entries,
    initialIndex: historyIndex ?? entries.length - 1,
  });
  currentRouter = router;
  const user = userEvent.setup();
  const utils = render(
    <AppProviders queryClient={queryClient} testEnvironment>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </AppProviders>,
  );
  return { ...utils, user, queryClient, router };
}
