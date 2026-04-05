"use client";

import { useEffect, useState } from "react";

/**
 * Debounced value for product search inputs — reduces API churn under load.
 * Pair with TanStack Query `enabled` + `keepPreviousData` on the search query key.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
