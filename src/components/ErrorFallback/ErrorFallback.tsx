import './ErrorFallback.css';

interface ErrorFallbackProps {
  onRetry: () => void;
}

export function ErrorFallback({ onRetry }: ErrorFallbackProps) {
  return (
    <main className="error-fallback">
      <div className="error-fallback__content">
        <h1 className="error-fallback__title">Something went wrong</h1>

        <p className="error-fallback__message">
          The weather dashboard encountered an unexpected error.
        </p>

        <button className="error-fallback__retry-button" type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    </main>
  );
}
