import React from 'react';

/**
 * Generic React Error Boundary to catch render errors in child components.
 * It logs the error to console (or can be extended to report to a logging service)
 * and displays a fallback UI so the whole app does not crash.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render shows the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // You can log the error to an external service here.
    console.error('ErrorBoundary caught an error', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Simple fallback UI – can be styled or replaced with a custom component.
      return (
        <main className="error-boundary-fallback" role="alert">
          Something went wrong. Please try refreshing the page or contact support.
        </main>
      );
    }
    return this.props.children;
  }
}
