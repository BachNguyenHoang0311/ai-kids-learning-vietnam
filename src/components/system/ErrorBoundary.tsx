import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from '../ui/Feedback';
import { PrimaryButton } from '../ui/Button';
import { appHref } from '../../config/runtime';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string | null;
}

/**
 * Application-level error boundary (Phase 10, item 41). A single broken module — a bad
 * activity, a corrupted saved drawing, anything — should show the child a friendly retry
 * screen instead of a blank page or a raw stack trace.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: null };

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: error instanceof Error ? error.message : 'Unknown error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Parent Mode can inspect this via the browser console; kept out of the child-facing UI.
    console.error('AI Kids Learning Vietnam crashed:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div data-testid="error-boundary" className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4">
        <ErrorState title="Hoạt động này cần thử lại." description="Ối! Mình thử lại nhé 😊" />
        <div className="flex gap-3">
          <PrimaryButton onClick={this.handleReset}>Thử lại</PrimaryButton>
          <a
            href={appHref('/world')}
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-stone-200 bg-white px-6 py-3 font-heading font-bold text-stone-600 shadow-sm transition-transform active:scale-95 hover:scale-105 dark:border-slate-600 dark:bg-slate-800 dark:text-stone-200"
          >
            Về trang chủ
          </a>
        </div>
      </div>
    );
  }
}
