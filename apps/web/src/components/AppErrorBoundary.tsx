import { Component, createRef, type ErrorInfo, type ReactNode } from "react";

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  error: Error | null;
  reference: string;
}

function createReference() {
  return `UI-${Date.now().toString(36).toUpperCase()}`;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = {
    error: null,
    reference: "",
  };

  private headingRef = createRef<HTMLHeadingElement>();

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      error,
      reference: createReference(),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    document.title = "Page unavailable — Kisan Sahayak";
    document
      .querySelector<HTMLMetaElement>('meta[name="robots"]')
      ?.setAttribute("content", "noindex,nofollow");
    console.error("Kisan Sahayak render failure", {
      name: error.name,
      reference: this.state.reference,
      componentStack: info.componentStack,
    });
    window.requestAnimationFrame(() => {
      this.headingRef.current?.focus({ preventScroll: true });
      this.headingRef.current?.scrollIntoView({ block: "start" });
    });
  }

  componentDidUpdate(_previousProps: AppErrorBoundaryProps, previousState: AppErrorBoundaryState) {
    if (!previousState.error && this.state.error) {
      this.headingRef.current?.focus({ preventScroll: true });
      this.headingRef.current?.scrollIntoView({ block: "start" });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="app-error-boundary">
        <a className="skip-link" href="#app-error-title">
          Skip to error details
        </a>
        <main className="app-error-boundary__card" aria-labelledby="app-error-title">
          <span className="eyebrow">Kisan Sahayak</span>
          <h1 id="app-error-title" ref={this.headingRef} tabIndex={-1}>
            This page could not be displayed.
          </h1>
          <p>
            Your last action may not have completed. Reload the page to try again, or return to the
            Kisan Sahayak home page.
          </p>
          <p className="app-error-boundary__reference">
            Error reference: <code>{this.state.reference}</code>
          </p>
          <div className="app-error-boundary__actions">
            <button
              className="button button--primary"
              type="button"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
            <a className="button button--secondary" href="/">
              Return home
            </a>
          </div>
        </main>
      </div>
    );
  }
}
