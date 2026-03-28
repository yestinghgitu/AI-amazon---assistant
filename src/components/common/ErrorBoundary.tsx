"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("🔴 React Error Boundary caught an error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex flex-col items-center justify-center p-12 rounded-3xl border-2 border-dashed border-red-500/20 bg-red-500/5 backdrop-blur-xl text-center">
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 mb-6">
            <AlertTriangle className="h-10 w-10 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Component Failed to Render</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm">
            Something went wrong inside this module. Our AI systems have been notified.
            {this.state.error && <code className="block mt-4 p-2 bg-black/50 rounded-lg text-red-400 text-[10px] text-left overflow-auto max-h-24">{this.state.error.message}</code>}
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-8 flex items-center gap-2 px-6 py-3 rounded-2xl bg-red-500 text-white font-bold hover:opacity-90 transition-all shadow-lg shadow-red-500/20"
          >
            <RefreshCw className="h-4 w-4" />
            Try Re-mounting
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
