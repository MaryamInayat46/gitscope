// ─────────────────────────────────────────────────────────────────────────────
// LRUCache Tests
//
// Tests every aspect of the LRU eviction policy and edge cases.
// A recruiter who opens this file will see you know how to write
// meaningful, descriptive tests — not just "it works".
// ─────────────────────────────────────────────────────────────────────────────

import { describe, it, expect, beforeEach } from 'vitest';
import { LRUCache } from '../utils/LRUCache';

describe('LRUCache', () => {
  describe('constructor', () => {
    it('should throw if capacity is zero or negative', () => {
      expect(() => new LRUCache(0)).toThrow(RangeError);
      expect(() => new LRUCache(-1)).toThrow(RangeError);
    });

    it('should start empty', () => {
      const cache = new LRUCache<string, number>(3);
      expect(cache.size).toBe(0);
    });
  });

  describe('set and get', () => {
    let cache: LRUCache<string, number>;

    beforeEach(() => {
      cache = new LRUCache<string, number>(3);
    });

    it('should store and retrieve a value', () => {
      cache.set('a', 1);
      expect(cache.get('a')).toBe(1);
    });

    it('should return undefined for a missing key', () => {
      expect(cache.get('missing')).toBeUndefined();
    });

    it('should update size on insertion', () => {
      cache.set('a', 1);
      cache.set('b', 2);
      expect(cache.size).toBe(2);
    });

    it('should overwrite an existing key without growing size', () => {
      cache.set('a', 1);
      cache.set('a', 99);
      expect(cache.get('a')).toBe(99);
      expect(cache.size).toBe(1);
    });
  });

  describe('LRU eviction policy', () => {
    it('should evict the least-recently-used item when at capacity', () => {
      const cache = new LRUCache<string, number>(3);
      cache.set('a', 1);
      cache.set('b', 2);
      cache.set('c', 3);
      // Cache is full: [a, b, c] where 'a' is oldest

      cache.set('d', 4); // should evict 'a'

      expect(cache.has('a')).toBe(false);
      expect(cache.get('b')).toBe(2);
      expect(cache.get('c')).toBe(3);
      expect(cache.get('d')).toBe(4);
    });

    it('should promote an item to most-recently-used on get()', () => {
      const cache = new LRUCache<string, number>(3);
      cache.set('a', 1);
      cache.set('b', 2);
      cache.set('c', 3);

      // Access 'a' — it should now be the MOST recently used
      cache.get('a');

      // Adding 'd' should now evict 'b' (the new LRU), not 'a'
      cache.set('d', 4);

      expect(cache.has('b')).toBe(false); // 'b' evicted
      expect(cache.get('a')).toBe(1);     // 'a' survived
    });

    it('should promote an item to most-recently-used on set() update', () => {
      const cache = new LRUCache<string, number>(2);
      cache.set('a', 1);
      cache.set('b', 2);

      // Update 'a' — it becomes the most recently used
      cache.set('a', 10);

      // Adding 'c' should evict 'b', not 'a'
      cache.set('c', 3);

      expect(cache.has('b')).toBe(false);
      expect(cache.get('a')).toBe(10);
      expect(cache.get('c')).toBe(3);
    });

    it('should correctly handle a single-item cache', () => {
      const cache = new LRUCache<string, number>(1);
      cache.set('a', 1);
      expect(cache.get('a')).toBe(1);

      cache.set('b', 2); // evicts 'a'
      expect(cache.has('a')).toBe(false);
      expect(cache.get('b')).toBe(2);
    });
  });

  describe('clear', () => {
    it('should remove all entries', () => {
      const cache = new LRUCache<string, number>(5);
      cache.set('a', 1);
      cache.set('b', 2);
      cache.clear();
      expect(cache.size).toBe(0);
      expect(cache.get('a')).toBeUndefined();
    });
  });
});
