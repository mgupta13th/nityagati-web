import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";
import { useBlocker } from "react-router";
import { confirmAction } from "./feedback";

// Protects something on screen that cannot be recovered once it is gone
// (a one-time generated password) from being lost by leaving the page.
//
// - Router navigations of every kind (sidebar, breadcrumbs, menu links,
//   navigate() calls, browser Back/Forward) are held by React Router's
//   useBlocker until the user confirms. This needs a data router.
// - Actions that end the page without navigating first (Sign out, which
//   clears the session) ask through useConfirmDiscard() before acting.
// - Closing or reloading the tab is covered separately by the page's
//   beforeunload handler.
//
// A session ended by the backend (401) cannot be held: the protected pages
// unmount when the session is cleared.

type DiscardCheck = () => Promise<boolean>;

const DiscardGuardContext = createContext<RefObject<DiscardCheck | null> | null>(null);

/** Wraps the signed-in shell so its own actions (Sign out) can ask the current page first. */
export function DiscardGuardProvider({ children }: { children: ReactNode }) {
  const check = useRef<DiscardCheck | null>(null);
  return <DiscardGuardContext.Provider value={check}>{children}</DiscardGuardContext.Provider>;
}

/**
 * Returns a function that resolves true when nothing on screen needs
 * protecting, or when the user agrees to discard it.
 */
export function useConfirmDiscard(): () => Promise<boolean> {
  const check = useContext(DiscardGuardContext);
  return useCallback(() => check?.current?.() ?? Promise.resolve(true), [check]);
}

interface DiscardGuardOptions {
  /** Protect while true. */
  when: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
}

export function useDiscardGuard({ when, title, message, confirmLabel, cancelLabel }: DiscardGuardOptions): void {
  const ask = useCallback(
    () => confirmAction({ title, message, confirmLabel, cancelLabel, destructive: true }),
    [title, message, confirmLabel, cancelLabel],
  );

  const check = useContext(DiscardGuardContext);
  useEffect(() => {
    if (!when || !check) return;
    check.current = ask;
    return () => {
      if (check.current === ask) check.current = null;
    };
  }, [when, check, ask]);

  const blocker = useBlocker(when);
  const { state } = blocker;
  // The blocker object is replaced on every router update; keep the latest
  // so the answer goes to the navigation that is currently held.
  const blockerRef = useRef(blocker);
  useEffect(() => {
    blockerRef.current = blocker;
  });

  useEffect(() => {
    if (state !== "blocked") return;
    let current = true;
    void ask().then((discard) => {
      const held = blockerRef.current;
      if (!current || held.state !== "blocked") return;
      if (discard) held.proceed();
      else held.reset();
    });
    return () => {
      current = false;
    };
  }, [state, ask]);
}
