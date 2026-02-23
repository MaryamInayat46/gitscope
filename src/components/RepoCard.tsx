// ─────────────────────────────────────────────────────────────────────────────
// RepoCard Component
//
// Displays a single GitHub repository. Demonstrates:
//   - Destructuring typed props
//   - Calling pure utility functions from the utils layer
//   - Conditional rendering (language dot, topics, license)
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';
import type { GitHubRepo } from '../types/github';
import {
  formatCount,
  formatRelativeTime,
  formatRepoSize,
  truncate,
  getLanguageColor,
} from '../utils/formatters';

interface RepoCardProps {
  repo: GitHubRepo;
}

export const RepoCard: React.FC<RepoCardProps> = ({ repo }) => {
  const visibleTopics = repo.topics.slice(0, 4);

  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      style={styles.card}
      onMouseEnter={e => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = '#388bfd';
        (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = '#21262d';
        (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)';
      }}
    >
      {/* Header row: avatar + name + archived badge */}
      <div style={styles.header}>
        <img
          src={repo.owner.avatar_url}
          alt={`${repo.owner.login}'s avatar`}
          style={styles.avatar}
        />
        <div style={styles.nameBlock}>
          <span style={styles.owner}>{repo.owner.login} /</span>
          <span style={styles.repoName}>{repo.name}</span>
        </div>
        {repo.archived && <span style={styles.archivedBadge}>Archived</span>}
      </div>

      {/* Description */}
      {repo.description && (
        <p style={styles.description}>
          {truncate(repo.description, 110)}
        </p>
      )}

      {/* Topics */}
      {visibleTopics.length > 0 && (
        <div style={styles.topics}>
          {visibleTopics.map(topic => (
            <span key={topic} style={styles.topic}>{topic}</span>
          ))}
          {repo.topics.length > 4 && (
            <span style={{ ...styles.topic, opacity: 0.6 }}>
              +{repo.topics.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Footer stats */}
      <div style={styles.footer}>
        {repo.language && (
          <span style={styles.stat}>
            <span
              style={{
                ...styles.langDot,
                background: getLanguageColor(repo.language),
              }}
            />
            {repo.language}
          </span>
        )}
        <span style={styles.stat}>⭐ {formatCount(repo.stargazers_count)}</span>
        <span style={styles.stat}>🍴 {formatCount(repo.forks_count)}</span>
        <span style={styles.stat}>💾 {formatRepoSize(repo.size)}</span>
        <span style={{ ...styles.stat, marginLeft: 'auto' }}>
          Updated {formatRelativeTime(repo.updated_at)}
        </span>
      </div>

      {/* License */}
      {repo.license && (
        <div style={styles.license}>{repo.license.name}</div>
      )}
    </a>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    display: 'block',
    background: '#0d1117',
    border: '1px solid #21262d',
    borderRadius: '12px',
    padding: '18px 20px',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'border-color 0.2s, transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '10px',
  },
  avatar: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  nameBlock: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '3px',
    flexWrap: 'wrap' as const,
    minWidth: 0,
  },
  owner: {
    color: '#7d8590',
    fontSize: '0.85rem',
  },
  repoName: {
    color: '#58a6ff',
    fontSize: '0.95rem',
    fontWeight: 600,
    fontFamily: "'JetBrains Mono', monospace",
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  },
  archivedBadge: {
    marginLeft: 'auto',
    background: 'rgba(187,128,9,0.15)',
    border: '1px solid rgba(187,128,9,0.4)',
    color: '#d29922',
    fontSize: '0.68rem',
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: '20px',
    flexShrink: 0,
  },
  description: {
    color: '#8b949e',
    fontSize: '0.85rem',
    lineHeight: 1.55,
    margin: '0 0 12px',
  },
  topics: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '6px',
    marginBottom: '14px',
  },
  topic: {
    background: 'rgba(56,139,253,0.1)',
    border: '1px solid rgba(56,139,253,0.2)',
    color: '#58a6ff',
    fontSize: '0.72rem',
    fontFamily: "'JetBrains Mono', monospace",
    padding: '2px 9px',
    borderRadius: '20px',
  },
  footer: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    alignItems: 'center',
    gap: '14px',
  },
  stat: {
    color: '#7d8590',
    fontSize: '0.78rem',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    whiteSpace: 'nowrap' as const,
  },
  langDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  license: {
    marginTop: '10px',
    color: '#7d8590',
    fontSize: '0.73rem',
    fontFamily: "'JetBrains Mono', monospace",
  },
};
