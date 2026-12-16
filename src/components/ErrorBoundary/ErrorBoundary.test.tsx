import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

vi.mock('../ErrorFallback/ErrorFallback', () => ({
  ErrorFallback: ({ onRetry }: { onRetry: () => void }) => (
    <div>
      <p>Something went wrong</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  ),
}));

interface ErrorThrowerProps {
  shouldThrow: boolean;
}

function ErrorThrower({ shouldThrow }: ErrorThrowerProps) {
  if (shouldThrow) {
    throw new Error('Test error');
  }

  return <p>Dashboard content</p>;
}

describe('ErrorBoundary', () => {
  const onRetry = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary onRetry={onRetry}>
        <p>Dashboard content</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Dashboard content')).toBeInTheDocument();
  });

  it('renders fallback UI when a child throws an error', () => {
    render(
      <ErrorBoundary onRetry={onRetry}>
        <ErrorThrower shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard content')).not.toBeInTheDocument();
  });

  it('passes onRetry to ErrorFallback', async () => {
    const user = userEvent.setup();

    render(
      <ErrorBoundary onRetry={onRetry}>
        <ErrorThrower shouldThrow />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('logs the caught error', () => {
    render(
      <ErrorBoundary onRetry={onRetry}>
        <ErrorThrower shouldThrow />
      </ErrorBoundary>,
    );

    expect(console.error).toHaveBeenCalledWith(
      'Weather Dashboard rendering error:',
      expect.objectContaining({ message: 'Test error' }),
      expect.any(Object),
    );
  });

  it('renders children again after the boundary is remounted', () => {
    const { rerender } = render(
      <ErrorBoundary key="error" onRetry={onRetry}>
        <ErrorThrower shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    rerender(
      <ErrorBoundary key="retry" onRetry={onRetry}>
        <ErrorThrower shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Dashboard content')).toBeInTheDocument();
  });
});
