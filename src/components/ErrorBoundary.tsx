import React, { Component, type ReactNode } from 'react';
import { StatusView } from '@/components/ui';
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <StatusView message="Something went wrong. Please try again." onRetry={() => this.setState({ failed: false })} />
      : this.props.children;
  }
}
