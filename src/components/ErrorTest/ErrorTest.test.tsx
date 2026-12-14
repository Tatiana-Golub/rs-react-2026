import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorTest } from './ErrorTest';

describe('ErrorTest', () => {
  it('renders the test button', () => {
    render(<ErrorTest />);

    expect(screen.getByRole('button', { name: 'Test Error Boundary' })).toBeInTheDocument();
  });

  it('throws an error when the button is clicked', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<ErrorTest />);
      fireEvent.click(screen.getByRole('button', { name: 'Test Error Boundary' }));
    }).toThrow('Test error triggered by the Error Boundary button.');

    consoleError.mockRestore();
  });
});
