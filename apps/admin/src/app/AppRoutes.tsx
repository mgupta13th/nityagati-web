import { createRoutesFromElements, Route, type RouteObject } from "react-router";
import AccountPage from "../account/AccountPage";
import AuditEventsPage from "../audit/AuditEventsPage";
import LoginPage from "../auth/LoginPage";
import RequireAuth from "../auth/RequireAuth";
import { DiscardGuardProvider } from "../components/discardGuard";
import AppLayout from "../layouts/AppLayout";
import NotFoundPage from "../NotFoundPage";
import CreateOrganizationPage from "../organizations/CreateOrganizationPage";
import OrganizationDetailPage from "../organizations/OrganizationDetailPage";
import OrganizationsListPage from "../organizations/OrganizationsListPage";
import OrganizationUsersPage from "../organizations/OrganizationUsersPage";
import OverviewPage from "../overview/OverviewPage";
import CreateStaffPage from "../staff/CreateStaffPage";
import StaffListPage from "../staff/StaffListPage";

// Every path from the original Console is kept. "/" is now the Overview
// dashboard (approved in M1); the Organizations list stays at
// /organizations. Everything except /login requires a Platform Staff
// session, including the not-found page, so unknown URLs reveal nothing
// to signed-out visitors.
//
// The routes are route objects for a data router (createBrowserRouter in
// App.tsx, createMemoryRouter in tests). A data router is what makes
// useBlocker available, which protects one-time passwords from being lost
// by navigating away (see components/discardGuard.tsx).
export const appRoutes: RouteObject[] = createRoutesFromElements(
  <>
    <Route path="/login" element={<LoginPage />} />
    <Route
      element={
        <RequireAuth>
          <DiscardGuardProvider>
            <AppLayout />
          </DiscardGuardProvider>
        </RequireAuth>
      }
    >
      <Route index element={<OverviewPage />} />
      <Route path="organizations" element={<OrganizationsListPage />} />
      <Route path="organizations/new" element={<CreateOrganizationPage />} />
      <Route path="organizations/:organizationId" element={<OrganizationDetailPage />} />
      <Route path="organizations/:organizationId/users" element={<OrganizationUsersPage />} />
      <Route path="staff" element={<StaffListPage />} />
      <Route path="staff/new" element={<CreateStaffPage />} />
      <Route path="audit-events" element={<AuditEventsPage />} />
      <Route path="account" element={<AccountPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </>,
);
