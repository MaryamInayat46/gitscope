// ─────────────────────────────────────────────────────────────────────────────
// ErrorBoundary Component
//
// Error Boundaries are a React pattern for catching JavaScript errors in the
// component tree and showing a fallback UI instead of crashing the whole app.
//
// They MUST be class components — this is one of the few valid reasons to
// write a class component in modern React, making it a great thing to have
// in a portfolio project to show you know both paradigms.
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  /** This lifecycle method is called when a child throws during rendering */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  /** Use this for side effects like logging to an error service */
  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div style={styles.wrapper}>
          <p style={styles.title}>Something went wrong</p>
          <p style={styles.message}>{this.state.error?.message}</p>
          <button
            style={styles.btn}
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    textAlign: 'center',
    padding: '48px 24px',
    color: '#f85149',
  },
  title: {
    fontSize: '1.1rem',
    fontWeight: 600,
    marginBottom: '8px',
  },
  message: {
    color: '#7d8590',
    fontSize: '0.85rem',
    marginBottom: '20px',
    fontFamily: "'JetBrains Mono', monospace",
  },
  btn: {
    background: 'transparent',
    border: '1px solid #f85149',
    color: '#f85149',
    borderRadius: '8px',
    padding: '8px 18px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontFamily: 'inherit',
  },
};
