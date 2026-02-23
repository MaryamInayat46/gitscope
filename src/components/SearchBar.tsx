// ─────────────────────────────────────────────────────────────────────────────
// SearchBar Component
//
// A controlled input component. "Controlled" means React owns the value
// (it lives in state), rather than the DOM. This is the React-idiomatic pattern.
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';

interface SearchBarProps {
  /** Current search query value */
  value: string;
  /** Called on every keystroke */
  onChange: (value: string) => void;
  /** Whether a search is currently in flight */
  isLoading: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, isLoading }) => {
  return (
    <div style={styles.wrapper}>
      <div style={styles.inputRow}>
        <span style={styles.icon}>
          {isLoading ? <Spinner /> : <SearchIcon />}
        </span>
        <input
          style={styles.input}
          type="search"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="Search GitHub repositories…"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          aria-label="Search repositories"
        />
        {value && (
          <button
            style={styles.clearBtn}
            onClick={() => onChange('')}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
      <p style={styles.hint}>
        Try: <Chip onClick={() => onChange('react hooks typescript')} label="react hooks typescript" />
        {' '}· <Chip onClick={() => onChange('rust web server')} label="rust web server" />
        {' '}· <Chip onClick={() => onChange('python machine learning')} label="python machine learning" />
      </p>
    </div>
  );
};

const Chip: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button style={styles.chip} onClick={onClick}>{label}</button>
);

const SearchIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const Spinner: React.FC = () => (
  <svg
    width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5"
    style={{ animation: 'spin 0.8s linear infinite' }}
  >
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
);

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    width: '100%',
    maxWidth: '680px',
    margin: '0 auto',
  },
  inputRow: {
    display: 'flex',
    alignItems: 'center',
    background: '#161b22',
    border: '1.5px solid #30363d',
    borderRadius: '12px',
    padding: '0 16px',
    gap: '12px',
    transition: 'border-color 0.2s',
  },
  icon: {
    color: '#7d8590',
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: '#e6edf3',
    fontFamily: "'Sora', sans-serif",
    fontSize: '1rem',
    padding: '14px 0',
  },
  clearBtn: {
    background: 'transparent',
    border: 'none',
    color: '#7d8590',
    fontSize: '1.4rem',
    cursor: 'pointer',
    padding: '0 4px',
    lineHeight: 1,
    transition: 'color 0.15s',
  },
  hint: {
    color: '#7d8590',
    fontSize: '0.8rem',
    textAlign: 'center',
  },
  chip: {
    background: 'transparent',
    border: 'none',
    color: '#58a6ff',
    cursor: 'pointer',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    padding: 0,
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
  },
};
