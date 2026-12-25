// The "Demo" marker (ADR-0009 §5): screenshots and feedback from the Nityagati
// Demo organization must never be mistaken for real data.
//
// Decided by the owner on 2026-12-25: the organization is recognized by its
// exact name. This is a visual marker only, never a security check; which
// organizations may use the Web ERP is decided by the backend allow-list
// (C13). No organization ID is stored in the web app.

export const DEMO_ORGANIZATION_NAME = "Nityagati Demo";

/** True only for the exact name: no trimming, no case folding. */
export function isDemoOrganization(name: string | null | undefined): boolean {
  return name === DEMO_ORGANIZATION_NAME;
}
