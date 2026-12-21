import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCharacter } from './hooks/useCharacter';
import { useCharacters } from './hooks/useCharacters';
import { App } from './App';

vi.mock('./hooks/useCharacters', () => ({
  useCharacters: vi.fn(),
}));

vi.mock('./hooks/useCharacter', () => ({
  useCharacter: vi.fn(),
}));

function LocationProbe() {
  const location = useLocation();

  return (
    <output aria-label="Current URL">
      {location.pathname}
      {location.search}
    </output>
  );
}

interface RenderAppOptions {
  initialEntry?: string;
}

function renderApp({ initialEntry = '/' }: RenderAppOptions = {}) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('App', () => {
  beforeEach(() => {
    vi.mocked(useCharacters).mockReturnValue({ status: 'loading' });
    vi.mocked(useCharacter).mockReturnValue({ status: 'loading' });
  });

  it('redirects the root URL to the characters page with the default page parameter', async () => {
    renderApp();

    expect(
      await screen.findByRole('heading', {
        name: 'Rick and Morty Characters',
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
  });

  it('renders the characters page for the requested URL', () => {
    renderApp({ initialEntry: '/characters?page=2' });

    expect(
      screen.getByRole('heading', {
        name: 'Rick and Morty Characters',
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=2');
  });

  it('renders character details inside the characters page', () => {
    renderApp({ initialEntry: '/characters/183?page=2&search=rick' });

    expect(
      screen.getByRole('heading', {
        name: 'Rick and Morty Characters',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('Loading character...')).toBeInTheDocument();

    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters/183?page=2&search=rick',
    );
  });

  it('renders the About page', () => {
    renderApp({ initialEntry: '/about' });

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('renders the Not Found page for an unknown URL', () => {
    renderApp({ initialEntry: '/unknown' });

    expect(screen.getByRole('heading', { level: 1, name: '404' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'Page Not Found' })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Back to Characters' })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
  });

  it('navigates to the About page from the header', async () => {
    const user = userEvent.setup();

    renderApp({ initialEntry: '/characters?page=2&search=rick' });

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();

    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/about');
  });

  it('navigates to the characters page from the header without preserving search parameters', async () => {
    const user = userEvent.setup();

    renderApp({ initialEntry: '/characters/183?page=2&search=rick' });

    await user.click(screen.getByRole('link', { name: 'Characters' }));

    expect(
      screen.getByRole('heading', {
        name: 'Rick and Morty Characters',
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
    });
  });
});
