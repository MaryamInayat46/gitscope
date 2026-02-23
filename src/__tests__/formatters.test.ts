// ─────────────────────────────────────────────────────────────────────────────
// Formatters Tests
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, expect } from 'vitest';
import {
  formatCount,
  formatRelativeTime,
  formatRepoSize,
  truncate,
  getLanguageColor,
} from '../utils/formatters';

describe('formatCount', () => {
  it('should return the number as a string for values under 1000', () => {
    expect(formatCount(0)).toBe('0');
    expect(formatCount(42)).toBe('42');
    expect(formatCount(999)).toBe('999');
  });

  it('should use "k" suffix for thousands', () => {
    expect(formatCount(1000)).toBe('1.0k');
    expect(formatCount(1234)).toBe('1.2k');
    expect(formatCount(999_999)).toBe('1000.0k');
  });

  it('should use "M" suffix for millions', () => {
    expect(formatCount(1_000_000)).toBe('1.0M');
    expect(formatCount(1_200_000)).toBe('1.2M');
    expect(formatCount(50_000_000)).toBe('50.0M');
  });
});

describe('formatRelativeTime', () => {
  const minutesAgo = (n: number) =>
    new Date(Date.now() - n * 60 * 1000).toISOString();
  const hoursAgo = (n: number) =>
    new Date(Date.now() - n * 3600 * 1000).toISOString();
  const daysAgo = (n: number) =>
    new Date(Date.now() - n * 86400 * 1000).toISOString();

  it('should return "just now" for very recent dates', () => {
    expect(formatRelativeTime(new Date().toISOString())).toBe('just now');
  });

  it('should format minutes correctly', () => {
    expect(formatRelativeTime(minutesAgo(5))).toBe('5 minutes ago');
    expect(formatRelativeTime(minutesAgo(1))).toBe('1 minute ago');
  });

  it('should format hours correctly', () => {
    expect(formatRelativeTime(hoursAgo(3))).toBe('3 hours ago');
    expect(formatRelativeTime(hoursAgo(1))).toBe('1 hour ago');
  });

  it('should format days correctly', () => {
    expect(formatRelativeTime(daysAgo(2))).toBe('2 days ago');
  });
});

describe('formatRepoSize', () => {
  it('should show KB for sizes under 1024', () => {
    expect(formatRepoSize(512)).toBe('512 KB');
    expect(formatRepoSize(1)).toBe('1 KB');
  });

  it('should convert to MB for sizes 1024 and above', () => {
    expect(formatRepoSize(1024)).toBe('1.0 MB');
    expect(formatRepoSize(2048)).toBe('2.0 MB');
    expect(formatRepoSize(1536)).toBe('1.5 MB');
  });
});

describe('truncate', () => {
  it('should return the string unchanged if within limit', () => {
    expect(truncate('hello', 10)).toBe('hello');
    expect(truncate('hello', 5)).toBe('hello');
  });

  it('should truncate and append ellipsis if over limit', () => {
    const result = truncate('This is a long description', 12);
    expect(result.endsWith('…')).toBe(true);
    expect(result.length).toBeLessThanOrEqual(12);
  });

  it('should handle empty strings', () => {
    expect(truncate('', 10)).toBe('');
  });
});

describe('getLanguageColor', () => {
  it('should return the correct color for known languages', () => {
    expect(getLanguageColor('TypeScript')).toBe('#3178c6');
    expect(getLanguageColor('Python')).toBe('#3572A5');
    expect(getLanguageColor('Rust')).toBe('#dea584');
  });

  it('should return a fallback color for unknown languages', () => {
    expect(getLanguageColor('COBOL')).toBe('#8b949e');
    expect(getLanguageColor('')).toBe('#8b949e');
  });
});
