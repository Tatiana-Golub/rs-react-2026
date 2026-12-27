import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { renderWithProviders } from '../../test/testUtils';
import { NotFoundPage } from './NotFoundPage';
import { makeStore } from '../../store/store';

describe('NotFoundPage', () => {
  it('renders the 404 page content', () => {
    renderWithProviders(<NotFoundPage />, {
      store: makeStore({ persist: false }),
    });

    expect(screen.getByText('OOPS! SOMETHING WENT WRONG')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: '404' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText('Looks like this page is not on our menu.')).toBeInTheDocument();
  });

  it('renders a link to the home page', () => {
    renderWithProviders(<NotFoundPage />, {
      store: makeStore({ persist: false }),
    });

    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('navigates to the home page when the link is clicked', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Routes>
        <Route path="/" element={<h1>Home page</h1>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>,
      {
        store: makeStore({ persist: false }),
        initialEntries: ['/unknown-page'],
      },
    );

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to home' }));

    expect(screen.getByRole('heading', { name: 'Home page' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Page not found' })).not.toBeInTheDocument();
  });
});
