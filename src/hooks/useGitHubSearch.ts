// ─────────────────────────────────────────────────────────────────────────────
// useGitHubSearch — Custom React Hook
//
// ASYNC / API SHOWCASE
//
// This hook handles the full lifecycle of an async API call:
//   1. Debounce the query to avoid spamming the API
//   2. Cancel in-flight requests when a new query arrives (AbortController)
//   3. Cache results with our LRU Cache to avoid redundant network calls
//   4. Model state as a discriminated union (idle | loading | success | error)
//
// AbortController is an underused but important API — it prevents a
// "stale response" bug where a slow earlier request resolves after a faster
// later one and overwrites the UI with outdated data.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useReducer, useRef } from 'react';
import type { SearchResponse, FetchState } from '../types/github';
import { LRUCache } from '../utils/LRUCache';
import { useDebounce } from './useDebounce';

const GITHUB_API = 'https://api.github.com/search/repositories';
const PER_PAGE   = 30;

// A module-level cache shared across all hook instances.
// Capacity 20 means we remember the last 20 unique searches in memory.
const searchCache = new LRUCache<string, SearchResponse>(20);

// ── Reducer ───────────────────────────────────────────────────────────────
// Using useReducer (instead of multiple useState calls) because our state
// transitions are related — they should always change together atomically.

type Action<T> =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: T }
  | { type: 'FETCH_ERROR';   message: string }
  | { type: 'RESET' };

function fetchReducer<T>(
  _state: FetchState<T>,
  action: Action<T>
): FetchState<T> {
  switch (action.type) {
    case 'FETCH_START':   return { status: 'loading' };
    case 'FETCH_SUCCESS': return { status: 'success', data: action.payload };
    case 'FETCH_ERROR':   return { status: 'error', message: action.message };
    case 'RESET':         return { status: 'idle' };
  }
}

// ── Hook ──────────────────────────────────────────────────────────────────

interface UseGitHubSearchResult {
  state: FetchState<SearchResponse>;
  query: string;
}

export function useGitHubSearch(rawQuery: string): UseGitHubSearchResult {
  // Debounce: don't fetch until the user pauses typing for 450ms
  const query = useDebounce(rawQuery.trim(), 450);

  const [state, dispatch] = useReducer(
    fetchReducer<SearchResponse>,
    { status: 'idle' }
  );

  // useRef keeps a reference to the AbortController across renders
  // without causing re-renders when it changes
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!query) {
      dispatch({ type: 'RESET' });
      return;
    }

    // ── Cache hit: serve immediately ──────────────────────────────────────
    const cached = searchCache.get(query);
    if (cached) {
      dispatch({ type: 'FETCH_SUCCESS', payload: cached });
      return;
    }

    // ── Abort any previous in-flight request ──────────────────────────────
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    const fetchData = async () => {
      dispatch({ type: 'FETCH_START' });

      try {
        const url = `${GITHUB_API}?q=${encodeURIComponent(query)}&per_page=${PER_PAGE}&sort=stars`;

        const response = await fetch(url, {
          signal:  abortRef.current!.signal,
          headers: { Accept: 'application/vnd.github.v3+json' },
        });

        if (!response.ok) {
          // GitHub returns 403 when rate-limited
          if (response.status === 403) {
            throw new Error('GitHub rate limit reached. Please wait a minute and try again.');
          }
          throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
        }

        const data: SearchResponse = await response.json() as SearchResponse;

        // Store in cache before dispatching so the next identical query is instant
        searchCache.set(query, data);
        dispatch({ type: 'FETCH_SUCCESS', payload: data });

      } catch (err) {
        // AbortError is not a real error — it just means a newer request took over
        if (err instanceof DOMException && err.name === 'AbortError') return;

        const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
        dispatch({ type: 'FETCH_ERROR', message });
      }
    };

    void fetchData();

    // Cleanup: abort the request if the component unmounts or query changes
    return () => abortRef.current?.abort();
  }, [query]);

  return { state, query };
}
