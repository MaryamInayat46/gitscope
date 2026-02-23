// ─────────────────────────────────────────────────────────────────────────────
// SortControls Component
//
// Lets the user choose how to sort search results.
// Demonstrates: typed props, conditional rendering, and array mapping.
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';
import type { SortConfig, SortField, SortDirection } from '../types/github';

interface SortControlsProps {
  config: SortConfig;
  onChange: (config: SortConfig) => void;
  totalCount: number;
  displayedCount: number;
}

// Define options as data (not hardcoded JSX) — easy to add/remove options
const SORT_OPTIONS: ReadonlyArray<{ field: SortField; label: string }> = [
  { field: 'stars',   label: '⭐ Stars'   },
  { field: 'forks',   label: '🍴 Forks'   },
  { field: 'updated', label: '🕐 Updated' },
  { field: 'name',    label: '🔤 Name'    },
];

export const SortControls: React.FC<SortControlsProps> = ({
  config,
  onChange,
  totalCount,
  displayedCount,
}) => {
  const handleFieldClick = (field: SortField) => {
    // Clicking the active field toggles direction; clicking a new field defaults to desc
    if (field === config.field) {
      onChange({ ...config, direction: config.direction === 'desc' ? 'asc' : 'desc' });
    } else {
      onChange({ field, direction: 'desc' });
    }
  };

  const directionLabel = (field: SortField): string => {
    if (field !== config.field) return '';
    return config.direction === 'desc' ? ' ↓' : ' ↑';
  };

  return (
    <div style={styles.wrapper}>
      <span style={styles.count}>
        Showing <strong>{displayedCount.toLocaleString()}</strong> of{' '}
        <strong>{totalCount.toLocaleString()}</strong> repositories
      </span>
      <div style={styles.controls}>
        <span style={styles.label}>Sort:</span>
        {SORT_OPTIONS.map(({ field, label }) => (
          <button
            key={field}
            style={{
              ...styles.btn,
              ...(config.field === field ? styles.btnActive : {}),
            }}
            onClick={() => handleFieldClick(field)}
          >
            {label}{directionLabel(field)}
          </button>
        ))}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    padding: '12px 0',
    borderBottom: '1px solid #21262d',
  },
  count: {
    color: '#7d8590',
    fontSize: '0.82rem',
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },
  label: {
    color: '#7d8590',
    fontSize: '0.8rem',
    marginRight: '2px',
  },
  btn: {
    background: 'transparent',
    border: '1px solid #30363d',
    borderRadius: '8px',
    color: '#7d8590',
    cursor: 'pointer',
    fontFamily: "'DM Sans', 'Sora', sans-serif",
    fontSize: '0.78rem',
    fontWeight: 500,
    padding: '5px 11px',
    transition: 'all 0.15s',
    whiteSpace: 'nowrap' as const,
  },
  btnActive: {
    background: '#1f6feb',
    borderColor: '#1f6feb',
    color: '#ffffff',
  },
};
