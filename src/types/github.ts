// ─────────────────────────────────────────────────────────────────────────────
// GitHub API Types
//
// Strongly-typed interfaces for every shape of data we receive from the
// GitHub REST API. Using `readonly` properties signals to readers (and the
// compiler) that we never mutate API responses — a common best practice.
// ─────────────────────────────────────────────────────────────────────────────

/** A GitHub repository as returned by the Search API */
export interface GitHubRepo {
  readonly id: number;
  readonly name: string;
  readonly full_name: string;
  readonly description: string | null;
  readonly html_url: string;
  readonly stargazers_count: number;
  readonly forks_count: number;
  readonly open_issues_count: number;
  readonly language: string | null;
  readonly updated_at: string; // ISO 8601
  readonly created_at: string;
  readonly topics: readonly string[];
  readonly license: GitHubLicense | null;
  readonly owner: GitHubUser;
  readonly size: number; // kilobytes
  readonly watchers_count: number;
  readonly archived: boolean;
}

export interface GitHubUser {
  readonly login: string;
  readonly avatar_url: string;
  readonly html_url: string;
}

export interface GitHubLicense {
  readonly key: string;
  readonly name: string;
}

/** Shape of a successful search response from /search/repositories */
export interface SearchResponse {
  readonly total_count: number;
  readonly incomplete_results: boolean;
  readonly items: readonly GitHubRepo[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Application-level Types
// ─────────────────────────────────────────────────────────────────────────────

/** All the fields we can sort by */
export type SortField = 'stars' | 'forks' | 'updated' | 'name';

/** Sort direction */
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

/** The possible states our async data can be in — a discriminated union */
export type FetchState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

/** Type guard: narrows FetchState to the success variant */
export function isSuccess<T>(
  state: FetchState<T>
): state is { status: 'success'; data: T } {
  return state.status === 'success';
}

/** Type guard: narrows FetchState to the error variant */
export function isError<T>(
  state: FetchState<T>
): state is { status: 'error'; message: string } {
  return state.status === 'error';
}
