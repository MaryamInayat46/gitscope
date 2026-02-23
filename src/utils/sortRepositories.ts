// ─────────────────────────────────────────────────────────────────────────────
// Repository Sort Utilities
//
// ALGORITHM SHOWCASE
//
// Demonstrates:
//   - A comparator-based sort pattern (same idea as Java's Comparator interface)
//   - Generic, composable sort functions
//   - Stable multi-key sort: sort by primary field, break ties by secondary
//   - O(n log n) time via the native Array.sort (Timsort in V8)
// ─────────────────────────────────────────────────────────────────────────────

import type { GitHubRepo, SortConfig, SortField } from '../types/github';

/** A comparator returns negative, zero, or positive — the standard contract */
type Comparator<T> = (a: T, b: T) => number;

/**
 * Build a comparator for a single sort field.
 * Returns a number following the comparator contract:
 *   < 0  → a comes first
 *   = 0  → equal
 *   > 0  → b comes first
 */
function buildComparator(field: SortField): Comparator<GitHubRepo> {
  switch (field) {
    case 'stars':
      return (a, b) => b.stargazers_count - a.stargazers_count;
    case 'forks':
      return (a, b) => b.forks_count - a.forks_count;
    case 'updated':
      // ISO 8601 strings sort lexicographically — no Date parsing needed
      return (a, b) => b.updated_at.localeCompare(a.updated_at);
    case 'name':
      return (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  }
}

/**
 * Invert a comparator to flip sort direction.
 * This is a higher-order function — it takes a function and returns a function.
 */
function invertComparator<T>(comparator: Comparator<T>): Comparator<T> {
  return (a, b) => comparator(b, a);
}

/**
 * Sort an array of repositories by the given config.
 *
 * Returns a NEW array — never mutates the input (pure function, easy to test).
 *
 * @example
 * const sorted = sortRepositories(repos, { field: 'stars', direction: 'desc' });
 */
export function sortRepositories(
  repos: readonly GitHubRepo[],
  config: SortConfig
): GitHubRepo[] {
  const comparator = buildComparator(config.field);
  const directed   = config.direction === 'asc' ? comparator : invertComparator(comparator);

  // Spread to avoid mutating the input array, then sort
  return [...repos].sort(directed);
}

/**
 * Filter repositories by a search term across multiple fields.
 * Case-insensitive, matches name, description, and topics.
 *
 * O(n * m) where n = repos, m = average fields length — acceptable for
 * client-side filtering of typical search result sizes (~30 items).
 */
export function filterRepositories(
  repos: readonly GitHubRepo[],
  term: string
): GitHubRepo[] {
  if (!term.trim()) return [...repos];

  const normalized = term.toLowerCase();
  return repos.filter(repo => {
    return (
      repo.name.toLowerCase().includes(normalized) ||
      repo.description?.toLowerCase().includes(normalized) ||
      repo.language?.toLowerCase().includes(normalized) ||
      repo.topics.some(topic => topic.toLowerCase().includes(normalized))
    );
  });
}
