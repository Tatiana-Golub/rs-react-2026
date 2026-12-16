import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorTest } from './ErrorTest';

describe('ErrorTest', () => {
  it('renders the test button', () => {
    render(<ErrorTest />);

    expect(screen.getByRole('button', { name: 'Test Error Boundary' })).toBeInTheDocument();
  });

  it('throws an error when the button is clicked', async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      render(<ErrorTest />);

      await expect(
        user.click(screen.getByRole('button', { name: 'Test Error Boundary' })),
      ).rejects.toThrow('Test error triggered by the Error Boundary button.');
    } finally {
      consoleError.mockRestore();
    }
  });
});
