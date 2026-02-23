// ─────────────────────────────────────────────────────────────────────────────
// useDebounce — Custom React Hook
//
// PATTERNS SHOWCASE
//
// Debouncing delays executing a function until a certain amount of time has
// passed without it being called again. This prevents firing an API request
// on every single keystroke — essential for good UX and staying within rate
// limits.
//
// Uses a TypeScript GENERIC <T> so this hook works for any value type:
//   useDebounce<string>(query, 400)
//   useDebounce<number>(count, 300)
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';

/**
 * Returns a debounced version of `value` that only updates after
 * `delay` milliseconds have elapsed since the last change.
 *
 * @param value - The value to debounce
 * @param delay - Milliseconds to wait (default: 400ms)
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Schedule an update after the delay
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: cancel the timer if value changes before delay elapses.
    // This is the core of debouncing — only the LAST call "wins".
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
