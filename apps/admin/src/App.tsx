import { createBrowserRouter, RouterProvider } from "react-router";
import { AppProviders } from "./app/AppProviders";
import { appRoutes } from "./app/AppRoutes";
import { AuthProvider } from "./auth/AuthContext";

const router = createBrowserRouter(appRoutes);

// AuthProvider sits above the router: it uses no router hooks, and every
// route (including /login) can read the session.
export default function App() {
  return (
    <AppProviders>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </AppProviders>
  );
}
