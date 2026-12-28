import { useSyncExternalStore } from "react";

import { readTokens } from "./api/tokens";

// Tiny session store so the root layout can gate routes on sign-in state.
export type SessionState = "unknown" | "signed-in" | "signed-out";

let state: SessionState = "unknown";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getSession(): SessionState {
  return state;
}

export function setSession(next: SessionState) {
  state = next;
  emit();
}

export async function refreshSession(): Promise<void> {
  try {
    setSession((await readTokens()) ? "signed-in" : "signed-out");
  } catch {
    setSession("signed-out");
  }
}

export function useSession(): SessionState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSession,
    getSession,
  );
}
