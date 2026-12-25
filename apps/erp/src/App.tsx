import { createBrowserRouter, RouterProvider } from "react-router";
import { AppProviders } from "./app/AppProviders";
import { appRoutes } from "./app/AppRoutes";
import { SessionProvider } from "./session/session";

const router = createBrowserRouter(appRoutes);

// SessionProvider sits above the router, as the Console's AuthProvider does.
// No session is provided yet: sign-in arrives with sprint F3, so every address
// shows the signed-out page until then.
export default function App() {
  return (
    <AppProviders>
      <SessionProvider>
        <RouterProvider router={router} />
      </SessionProvider>
    </AppProviders>
  );
}
