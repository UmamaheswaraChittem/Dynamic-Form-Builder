'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Persist a piece of state to localStorage (data persistence requirement).
 * SSR-safe: reads only after mount so server and client markup agree.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored != null) {
        setValue(JSON.parse(stored) as T);
      }
    } catch {
      // Corrupt or unavailable storage — fall back to the initial value.
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setAndPersist = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Ignore write failures (e.g. private mode quota).
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, setAndPersist, hydrated];
}
