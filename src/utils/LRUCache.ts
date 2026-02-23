// ─────────────────────────────────────────────────────────────────────────────
// LRU Cache  (Least-Recently-Used)
//
// DATA STRUCTURE SHOWCASE
//
// An LRU cache stores a fixed number of items and evicts the one that was
// accessed least recently when it runs out of space.
//
// Why this is impressive:
//   - Uses JavaScript's Map which preserves insertion order — that property
//     is the key to the LRU algorithm.
//   - get() and set() are both O(1) time complexity.
//   - Uses TypeScript generics so it works for ANY key/value types.
//
// How it works:
//   Map entries are ordered by insertion. We treat the *first* entry as the
//   least-recently-used. On every access (get or set), we delete the entry
//   and re-insert it — pushing it to the "most recently used" end.
//   When capacity is full, we evict Map.keys().next().value (the oldest).
// ─────────────────────────────────────────────────────────────────────────────

export class LRUCache<K, V> {
  private readonly capacity: number;
  private readonly cache: Map<K, V>;

  constructor(capacity: number) {
    if (capacity <= 0) throw new RangeError('LRUCache capacity must be > 0');
    this.capacity = capacity;
    this.cache = new Map();
  }

  /**
   * Retrieve a value by key. Returns undefined if not cached.
   * O(1) — promotes the entry to "most recently used".
   */
  get(key: K): V | undefined {
    if (!this.cache.has(key)) return undefined;

    // Promote to most-recently-used by re-inserting at the end
    const value = this.cache.get(key) as V;
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  /**
   * Store a key/value pair.
   * O(1) — evicts the least-recently-used entry if at capacity.
   */
  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key); // remove old position first
    } else if (this.cache.size >= this.capacity) {
      // Evict the oldest entry (first key in Map insertion order)
      const oldestKey = this.cache.keys().next().value as K;
      this.cache.delete(oldestKey);
    }
    this.cache.set(key, value);
  }

  /** Check membership without affecting LRU order */
  has(key: K): boolean {
    return this.cache.has(key);
  }

  /** Number of items currently in cache */
  get size(): number {
    return this.cache.size;
  }

  /** Remove all entries */
  clear(): void {
    this.cache.clear();
  }
}
