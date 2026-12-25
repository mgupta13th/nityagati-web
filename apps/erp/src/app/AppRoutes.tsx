import type { RouteObject } from "react-router";
import AppLayout from "../layouts/AppLayout";
import { ALL_NAV_ITEMS } from "../layouts/navigation";
import { InDevelopmentPage } from "../pages/InDevelopmentPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { SignedOutPage } from "../pages/SignedOutPage";
import { RequireSession } from "../session/session";

// Every menu entry has its own URL (ADR-0009 §5: the owner can reference
// exactly what is being reviewed). Each page shows "In development" until its
// sprint builds it. Everything requires a session, including the not-found
// page, so a signed-out visitor learns nothing about which pages exist.
//
// Route objects for a data router: createBrowserRouter in App.tsx,
// createMemoryRouter in tests (as in the Console).
export const appRoutes: RouteObject[] = [
  {
    element: (
      <RequireSession fallback={<SignedOutPage />}>
        <AppLayout />
      </RequireSession>
    ),
    children: [
      ...ALL_NAV_ITEMS.map((item): RouteObject =>
        item.to === "/"
          ? { index: true, element: <InDevelopmentPage item={item} /> }
          : { path: item.to.slice(1), element: <InDevelopmentPage item={item} /> },
      ),
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];
