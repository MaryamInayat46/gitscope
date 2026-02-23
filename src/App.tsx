// ─────────────────────────────────────────────────────────────────────────────
// App — Root Component
//
// Orchestrates the application state and composes all child components.
// Demonstrates:
//   - useState for local UI state
//   - Deriving data (sorted + filtered repos) without storing it in state
//     (computed values in render are a best practice — avoid redundant state)
//   - Conditional rendering using the discriminated union FetchState
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import { SearchBar }    from './components/SearchBar';
import { SortControls } from './components/SortControls';
import { RepoCard }     from './components/RepoCard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useGitHubSearch } from './hooks/useGitHubSearch';
import { sortRepositories, filterRepositories } from './utils/sortRepositories';
import { isSuccess, isError } from './types/github';
import type { SortConfig } from './types/github';

const DEFAULT_SORT: SortConfig = { field: 'stars', direction: 'desc' };

const App: React.FC = () => {
  const [rawQuery, setRawQuery]   = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>(DEFAULT_SORT);
  const [localFilter, setLocalFilter] = useState('');

  const { state } = useGitHubSearch(rawQuery);

  // ── Derive display data (not stored in state — computed on each render) ──
  const displayedRepos = (() => {
    if (!isSuccess(state)) return [];
    const filtered = filterRepositories(state.data.items, localFilter);
    return sortRepositories(filtered, sortConfig);
  })();

  const totalCount = isSuccess(state) ? state.data.total_count : 0;

  return (
    <div style={styles.page}>
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header style={styles.header}>
        <div style={styles.logoRow}>
          <span style={styles.logoMark}>{'</>'}</span>
          <span style={styles.logoText}>GitScope</span>
        </div>
        <p style={styles.tagline}>
          Explore GitHub repositories — built with React + TypeScript
        </p>
      </header>

      {/* ── Search ──────────────────────────────────────────────────────── */}
      <main style={styles.main}>
        <SearchBar
          value={rawQuery}
          onChange={setRawQuery}
          isLoading={state.status === 'loading'}
        />

        {/* ── Results area ────────────────────────────────────────────── */}
        <div style={styles.results}>
          {/* Idle state */}
          {state.status === 'idle' && (
            <EmptyState
              icon="🔭"
              title="Search any topic"
              subtitle="Find repos by language, framework, or keyword"
            />
          )}

          {/* Loading skeleton */}
          {state.status === 'loading' && (
            <div style={styles.grid}>
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          )}

          {/* Error state */}
          {isError(state) && (
            <EmptyState icon="⚠️" title="Error" subtitle={state.message} isError />
          )}

          {/* Success state */}
          {isSuccess(state) && (
            <>
              {state.data.items.length === 0 ? (
                <EmptyState
                  icon="🔍"
                  title="No results"
                  subtitle={`No repositories found for "${rawQuery}"`}
                />
              ) : (
                <>
                  {/* Local filter + sort controls */}
                  <div style={styles.filterRow}>
                    <input
                      style={styles.filterInput}
                      type="text"
                      value={localFilter}
                      onChange={e => setLocalFilter(e.target.value)}
                      placeholder="Filter these results…"
                    />
                  </div>

                  <SortControls
                    config={sortConfig}
                    onChange={setSortConfig}
                    totalCount={totalCount}
                    displayedCount={displayedRepos.length}
                  />

                  <ErrorBoundary>
                    {displayedRepos.length === 0 ? (
                      <EmptyState
                        icon="🔍"
                        title="No matches"
                        subtitle="Try adjusting your filter"
                      />
                    ) : (
                      <div style={styles.grid}>
                        {displayedRepos.map(repo => (
                          <RepoCard key={repo.id} repo={repo} />
                        ))}
                      </div>
                    )}
                  </ErrorBoundary>
                </>
              )}
            </>
          )}
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer style={styles.footer}>
        Built with React · TypeScript · GitHub API ·{' '}
        <a href="https://github.com" style={styles.footerLink}>View source on GitHub</a>
      </footer>
    </div>
  );
};

// ── Sub-components (small enough to live in App.tsx) ─────────────────────────

interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle: string;
  isError?: boolean;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, subtitle, isError }) => (
  <div style={styles.emptyState}>
    <span style={styles.emptyIcon}>{icon}</span>
    <p style={{ ...styles.emptyTitle, ...(isError ? { color: '#f85149' } : {}) }}>{title}</p>
    <p style={styles.emptySubtitle}>{subtitle}</p>
  </div>
);

const SkeletonCard: React.FC = () => (
  <div style={styles.skeleton}>
    <div style={{ ...styles.skeletonLine, width: '60%', height: '16px' }} />
    <div style={{ ...styles.skeletonLine, width: '90%', height: '12px', marginTop: '12px' }} />
    <div style={{ ...styles.skeletonLine, width: '75%', height: '12px', marginTop: '6px' }} />
    <div style={{ ...styles.skeletonLine, width: '40%', height: '10px', marginTop: '16px' }} />
  </div>
);

// ── Styles ────────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: '#0d1117',
    color: '#e6edf3',
    fontFamily: "'Sora', sans-serif",
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    textAlign: 'center',
    padding: '52px 24px 36px',
    borderBottom: '1px solid #21262d',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '10px',
  },
  logoMark: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '1.6rem',
    color: '#58a6ff',
    fontWeight: 600,
  },
  logoText: {
    fontSize: '2rem',
    fontWeight: 600,
    letterSpacing: '-0.03em',
  },
  tagline: {
    color: '#7d8590',
    fontSize: '0.9rem',
    fontFamily: "'JetBrains Mono', monospace",
  },
  main: {
    flex: 1,
    padding: '40px 24px',
    maxWidth: '1100px',
    width: '100%',
    margin: '0 auto',
    boxSizing: 'border-box' as const,
  },
  results: {
    marginTop: '32px',
  },
  filterRow: {
    marginBottom: '8px',
  },
  filterInput: {
    background: '#161b22',
    border: '1px solid #30363d',
    borderRadius: '8px',
    color: '#e6edf3',
    fontFamily: "'Sora', sans-serif",
    fontSize: '0.85rem',
    padding: '9px 14px',
    outline: 'none',
    width: '280px',
  },
  grid: {
    marginTop: '20px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '14px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 24px',
  },
  emptyIcon: {
    fontSize: '2.5rem',
    display: 'block',
    marginBottom: '16px',
  },
  emptyTitle: {
    fontSize: '1.05rem',
    fontWeight: 600,
    marginBottom: '6px',
  },
  emptySubtitle: {
    color: '#7d8590',
    fontSize: '0.85rem',
  },
  skeleton: {
    background: '#161b22',
    border: '1px solid #21262d',
    borderRadius: '12px',
    padding: '18px 20px',
    minHeight: '130px',
  },
  skeletonLine: {
    background: '#21262d',
    borderRadius: '6px',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
  footer: {
    textAlign: 'center',
    padding: '24px',
    borderTop: '1px solid #21262d',
    color: '#7d8590',
    fontSize: '0.78rem',
    fontFamily: "'JetBrains Mono', monospace",
  },
  footerLink: {
    color: '#58a6ff',
    textDecoration: 'none',
  },
};

export default App;
