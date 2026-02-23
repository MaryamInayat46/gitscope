// ─────────────────────────────────────────────────────────────────────────────
// sortRepositories Tests
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, expect } from 'vitest';
import { sortRepositories, filterRepositories } from '../utils/sortRepositories';
import type { GitHubRepo } from '../types/github';

// ── Test fixtures ──────────────────────────────────────────────────────────
// Minimal stub that satisfies the GitHubRepo interface for testing purposes
function makeRepo(overrides: Partial<GitHubRepo> & { id: number; name: string }): GitHubRepo {
  return {
    full_name:           `owner/${overrides.name}`,
    description:         null,
    html_url:            `https://github.com/owner/${overrides.name}`,
    stargazers_count:    0,
    forks_count:         0,
    open_issues_count:   0,
    language:            null,
    updated_at:          '2024-01-01T00:00:00Z',
    created_at:          '2023-01-01T00:00:00Z',
    topics:              [],
    license:             null,
    owner:               { login: 'owner', avatar_url: '', html_url: '' },
    size:                0,
    watchers_count:      0,
    archived:            false,
    ...overrides,
  };
}

const REPOS: GitHubRepo[] = [
  makeRepo({ id: 1, name: 'alpha',   stargazers_count: 500,  forks_count: 10, updated_at: '2024-03-01T00:00:00Z', language: 'TypeScript', description: 'A react typescript app', topics: ['react', 'typescript'] }),
  makeRepo({ id: 2, name: 'beta',    stargazers_count: 1200, forks_count: 5,  updated_at: '2024-01-15T00:00:00Z', language: 'Python',     description: 'Machine learning library' }),
  makeRepo({ id: 3, name: 'gamma',   stargazers_count: 200,  forks_count: 50, updated_at: '2024-02-20T00:00:00Z', language: 'Rust',       topics: ['systems', 'performance'] }),
];

// ── sortRepositories ───────────────────────────────────────────────────────
describe('sortRepositories', () => {
  it('should not mutate the input array', () => {
    const original = [...REPOS];
    sortRepositories(REPOS, { field: 'stars', direction: 'desc' });
    expect(REPOS).toEqual(original);
  });

  it('should sort by stars descending', () => {
    const result = sortRepositories(REPOS, { field: 'stars', direction: 'desc' });
    expect(result[0].stargazers_count).toBe(1200);
    expect(result[1].stargazers_count).toBe(500);
    expect(result[2].stargazers_count).toBe(200);
  });

  it('should sort by stars ascending', () => {
    const result = sortRepositories(REPOS, { field: 'stars', direction: 'asc' });
    expect(result[0].stargazers_count).toBe(200);
    expect(result[2].stargazers_count).toBe(1200);
  });

  it('should sort by forks descending', () => {
    const result = sortRepositories(REPOS, { field: 'forks', direction: 'desc' });
    expect(result[0].forks_count).toBe(50);
    expect(result[1].forks_count).toBe(10);
    expect(result[2].forks_count).toBe(5);
  });

  it('should sort by name alphabetically ascending', () => {
    const result = sortRepositories(REPOS, { field: 'name', direction: 'asc' });
    expect(result.map(r => r.name)).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('should sort by name alphabetically descending', () => {
    const result = sortRepositories(REPOS, { field: 'name', direction: 'desc' });
    expect(result.map(r => r.name)).toEqual(['gamma', 'beta', 'alpha']);
  });

  it('should sort by updated date (most recent first)', () => {
    const result = sortRepositories(REPOS, { field: 'updated', direction: 'desc' });
    expect(result[0].updated_at).toBe('2024-03-01T00:00:00Z');
    expect(result[2].updated_at).toBe('2024-01-15T00:00:00Z');
  });

  it('should return an empty array when input is empty', () => {
    expect(sortRepositories([], { field: 'stars', direction: 'desc' })).toEqual([]);
  });
});

// ── filterRepositories ─────────────────────────────────────────────────────
describe('filterRepositories', () => {
  it('should return all repos when term is empty', () => {
    const result = filterRepositories(REPOS, '');
    expect(result).toHaveLength(REPOS.length);
  });

  it('should filter by repo name (case-insensitive)', () => {
    const result = filterRepositories(REPOS, 'ALPHA');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('alpha');
  });

  it('should filter by description', () => {
    const result = filterRepositories(REPOS, 'machine learning');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('beta');
  });

  it('should filter by language', () => {
    const result = filterRepositories(REPOS, 'rust');
    expect(result).toHaveLength(1);
    expect(result[0].language).toBe('Rust');
  });

  it('should filter by topic', () => {
    const result = filterRepositories(REPOS, 'typescript');
    // Matches both alpha's description AND its topic
    expect(result.some(r => r.name === 'alpha')).toBe(true);
  });

  it('should return empty array when no repos match', () => {
    const result = filterRepositories(REPOS, 'xyznotfound');
    expect(result).toHaveLength(0);
  });
});
