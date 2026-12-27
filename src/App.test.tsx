import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { renderWithProviders } from './test/testUtils';
import { makeStore } from './store/store';

describe('App', () => {
  it('renders the home page', () => {
    const store = makeStore({ persist: false });

    renderWithProviders(<App />, { store });

    expect(screen.getByRole('heading', { name: /korean food/iu })).toBeInTheDocument();
  });
});
