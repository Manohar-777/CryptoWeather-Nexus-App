"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";

/**
 * SRE Error Boundary — Graceful Degradation Component
 *
 * Catches unhandled JavaScript errors in the React component tree
 * and renders a fallback UI instead of crashing the entire page.
 *
 * SRE Principles Applied:
 * - Graceful degradation over hard failures
 * - Error observability (console + future integration with error tracking)
 * - User-facing transparency with retry capability
 */

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
  componentName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorCount: number;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorCount: 0 };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Structured error log for observability (Splunk / Datadog / CloudWatch)
    const errorEvent = {
      timestamp: new Date().toISOString(),
      level: "ERROR",
      component: this.props.componentName || "Unknown",
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "SSR",
    };

    console.error("[SRE ErrorBoundary]", JSON.stringify(errorEvent));

    this.setState((prev) => ({ errorCount: prev.errorCount + 1 }));
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 bg-gray-800/80 rounded-2xl border border-red-500/30 text-white max-w-md mx-auto my-8">
          <div className="text-4xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold mb-2 text-red-400">
            Something went wrong
          </h3>
          <p className="text-gray-300 text-center mb-4">
            {this.props.fallbackMessage ||
              "This section encountered an error. The rest of the app is still working."}
          </p>
          <p className="text-xs text-gray-500 mb-4 font-mono">
            {this.state.error?.message}
          </p>
          <button
            onClick={this.handleRetry}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium"
          >
            🔄 Retry
          </button>
          {this.state.errorCount > 2 && (
            <p className="text-xs text-yellow-400 mt-3">
              Multiple errors detected. Try refreshing the page.
            </p>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
