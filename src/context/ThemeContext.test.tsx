import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme } from './ThemeContext';

function ThemeConsumer() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle theme
      </button>
    </div>
  );
}

function InvalidConsumer() {
  useTheme();
  return null;
}

describe('ThemeContext', () => {
  it('uses light theme by default', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(document.documentElement).toHaveAttribute('theme', 'light');
    expect(localStorage.getItem('kimchi-theme')).toBe('light');
  });

  it('restores dark theme from localStorage', () => {
    localStorage.setItem('kimchi-theme', 'dark');

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveAttribute('theme', 'dark');
  });

  it('uses light theme when localStorage contains an invalid value', () => {
    localStorage.setItem('kimchi-theme', 'invalid');

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(document.documentElement).toHaveAttribute('theme', 'light');
    expect(localStorage.getItem('kimchi-theme')).toBe('light');
  });

  it('toggles theme and updates document attribute and localStorage', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Toggle theme' }));

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveAttribute('theme', 'dark');
    expect(localStorage.getItem('kimchi-theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Toggle theme' }));

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(document.documentElement).toHaveAttribute('theme', 'light');
    expect(localStorage.getItem('kimchi-theme')).toBe('light');
  });

  it('throws an error when useTheme is used outside ThemeProvider', () => {
    expect(() => render(<InvalidConsumer />)).toThrow(
      'useTheme must be used within a ThemeProvider',
    );
  });
});
