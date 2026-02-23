# GitScope — GitHub Repository Explorer

A React + TypeScript app for exploring GitHub repositories, built to demonstrate real-world frontend engineering patterns.

**[Live Demo](https://yourusername.github.io/gitscope)** · **[GitHub Repo](https://github.com/yourusername/gitscope)**

---

## What It Does

Search any keyword to find GitHub repositories. Results can be sorted by stars, forks, last updated, or name, and filtered locally without an extra API call. Clicking any card opens the repo on GitHub.

---

## Technical Highlights

### TypeScript
- Fully typed with strict mode enabled (`"strict": true` in tsconfig)
- Discriminated union type (`FetchState<T>`) to model async state — no boolean flags like `isLoading` + `isError` that can get out of sync
- Type guards (`isSuccess`, `isError`) for safe type narrowing
- `readonly` on all API response interfaces to prevent accidental mutation

### React Architecture
- Custom hooks separate data-fetching logic from UI (`useGitHubSearch`, `useDebounce`)
- Derived state computed in render rather than stored in `useState` — avoids redundant state
- `useReducer` for atomic state transitions (no partial updates)
- Class-based `ErrorBoundary` — the one legitimate use of class components in modern React
- `useRef` for `AbortController` — persists across renders without triggering re-renders

### Async / API
- `AbortController` cancels in-flight requests when a new query arrives, preventing stale data from overwriting fresh results
- Debouncing (`useDebounce`) delays API calls until the user stops typing
- Graceful error handling with user-friendly messages for 403 rate-limit responses

### Data Structures
- **LRU Cache** implemented from scratch using `Map` (O(1) get and set). Caches the last 20 unique search queries in memory to avoid redundant API calls. See `src/utils/LRUCache.ts`.

### Algorithms
- Multi-key sort with a comparator pattern (`src/utils/sortRepositories.ts`)
- Higher-order `invertComparator` function to flip sort direction without duplicating logic
- Client-side multi-field filter across name, description, language, and topics

### Testing
- 30+ unit tests covering the LRU Cache, formatters, sort, and filter logic
- Tests for edge cases: empty arrays, single-item cache, eviction ordering, case-insensitive matching

---

## Project Structure

```
src/
├── types/
│   └── github.ts          # All TypeScript interfaces + type guards
├── hooks/
│   ├── useDebounce.ts      # Generic debounce hook
│   └── useGitHubSearch.ts  # Data fetching, caching, AbortController
├── utils/
│   ├── LRUCache.ts         # LRU Cache data structure (O(1) get/set)
│   ├── sortRepositories.ts # Sort + filter algorithms
│   └── formatters.ts       # Pure formatting utility functions
├── components/
│   ├── SearchBar.tsx
│   ├── SortControls.tsx
│   ├── RepoCard.tsx
│   └── ErrorBoundary.tsx   # Class component, React lifecycle
├── App.tsx                 # Root component, state orchestration
└── main.tsx                # Entry point, global styles
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm test

# Production build
npm run build
```

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI |
| TypeScript 5 (strict) | Type safety |
| Vite | Build tool |
| Vitest | Unit testing |
| GitHub REST API | Data source (no key needed) |
| `localStorage` | Not needed — LRU cache handles in-memory caching |

---

## API Notes

Uses the public [GitHub Search API](https://docs.github.com/en/rest/search/search). No API key required. Rate limit: 10 requests/minute unauthenticated. The LRU cache and debouncing together minimize how often the limit is hit.
