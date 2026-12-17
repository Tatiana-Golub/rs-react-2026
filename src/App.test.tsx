import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App';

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
  it('redirects the root URL to the characters page with the default page parameter', async () => {
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Characters' })).toBeInTheDocument();

    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
  });

  it('renders the characters page for the requested URL', () => {
    renderApp({ initialEntry: '/characters?page=2' });

    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=2');
  });

  it('renders character details inside the characters page', () => {
    renderApp({ initialEntry: '/characters/183?page=2&search=rick' });

    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Character Details' })).toBeInTheDocument();
    expect(screen.getByText('Character ID: 183')).toBeInTheDocument();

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

    expect(screen.getByRole('heading', { name: /404.*page not found/iu })).toBeInTheDocument();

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

    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters');
  });
});
