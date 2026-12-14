import { fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('recovers from an error when the retry button is clicked', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /test error boundary/iu }));

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /test error boundary/iu })).toBeInTheDocument();
  });
});
