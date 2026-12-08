"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Like useState, but transparently persists to localStorage.
 *
 * The first render always uses `initial` (identical to the server render),
 * so there is no hydration mismatch. The stored value is loaded on mount,
 * and every change is written back.
 */
export function usePersistentState<T>(key: string, initial: T) {
  const [state, setState] = useState<T>(initial);
  const hydrated = useRef(false);

  // Load once on mount (client only).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setState(JSON.parse(raw) as T);
    } catch {
      /* ignore corrupt / unavailable storage */
    }
    hydrated.current = true;
  }, [key]);

  // Persist on change (skip the very first load pass).
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch (err) {
      // Most likely the ~5 MB localStorage quota was hit (too many / too large
      // images). Let the app surface a warning instead of losing data silently.
      const name = (err as { name?: string })?.name || "";
      if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED") {
        try {
          window.dispatchEvent(
            new CustomEvent("bizniva:storage-full", { detail: { key } })
          );
        } catch {
          /* ignore */
        }
      }
    }
  }, [key, state]);

  return [state, setState] as const;
}

/** Remove every Bizniva-owned key so the demo resets to seed data. */
export function clearPersistedState() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith("bizniva_")) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}
