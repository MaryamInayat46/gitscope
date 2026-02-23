// ─────────────────────────────────────────────────────────────────────────────
// Formatters
//
// Pure utility functions — no side effects, no dependencies, trivial to test.
// Keeping presentation logic here (not in components) is a clean architecture
// pattern called "separation of concerns".
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Format a large number with K/M suffixes for compact display.
 *
 * @example
 * formatCount(1234)      // "1.2k"
 * formatCount(1_200_000) // "1.2M"
 * formatCount(42)        // "42"
 */
export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

/**
 * Return a human-readable relative time string.
 *
 * @example
 * formatRelativeTime("2024-01-01T00:00:00Z") // "2 months ago"
 */
export function formatRelativeTime(isoDate: string): string {
  const seconds = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);

  const intervals: ReadonlyArray<[number, string]> = [
    [31_536_000, 'year'],
    [2_592_000,  'month'],
    [604_800,    'week'],
    [86_400,     'day'],
    [3_600,      'hour'],
    [60,         'minute'],
  ];

  for (const [threshold, unit] of intervals) {
    const count = Math.floor(seconds / threshold);
    if (count >= 1) {
      return `${count} ${unit}${count !== 1 ? 's' : ''} ago`;
    }
  }

  return 'just now';
}

/**
 * Convert kilobytes to a readable file size string.
 *
 * @example
 * formatRepoSize(1024)  // "1.0 MB"
 * formatRepoSize(512)   // "512 KB"
 */
export function formatRepoSize(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

/**
 * Truncate a string to a maximum length, appending "…" if cut.
 * Useful for keeping UI consistent with long descriptions.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1).trimEnd() + '…';
}

/**
 * Map programming language names to a representative color.
 * A small lookup table demonstrates using Record<K, V> for type-safe maps.
 */
const LANGUAGE_COLORS: Readonly<Record<string, string>> = {
  TypeScript:  '#3178c6',
  JavaScript:  '#f1e05a',
  Python:      '#3572A5',
  Rust:        '#dea584',
  Go:          '#00ADD8',
  Java:        '#b07219',
  'C++':       '#f34b7d',
  C:           '#555555',
  Ruby:        '#701516',
  Swift:       '#F05138',
  Kotlin:      '#A97BFF',
  PHP:         '#4F5D95',
  CSS:         '#563d7c',
  HTML:        '#e34c26',
  Shell:       '#89e051',
  Dart:        '#00B4AB',
  Scala:       '#c22d40',
  Haskell:     '#5e5086',
};

export function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language] ?? '#8b949e';
}
