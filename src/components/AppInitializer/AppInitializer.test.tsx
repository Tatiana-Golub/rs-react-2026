import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { AppInitializer } from './AppInitializer';
import { renderWithProviders } from '../../test/testUtils';
import { makeStore } from '../../store/store';

describe('AppInitializer', () => {
  it('renders its children', () => {
    const store = makeStore({ persist: false });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([]),
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(
      <AppInitializer>
        <p>Application content</p>
      </AppInitializer>,
      { store },
    );

    expect(screen.getByText('Application content')).toBeInTheDocument();
  });

  it('fetches products when mounted', async () => {
    const store = makeStore({ persist: false });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([]),
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(
      <AppInitializer>
        <p>Application content</p>
      </AppInitializer>,
      { store },
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledOnce();
    });
  });

  it('does not fetch products again on rerender', async () => {
    const store = makeStore({ persist: false });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([]),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { rerender } = renderWithProviders(
      <AppInitializer>
        <p>Application content</p>
      </AppInitializer>,
      { store },
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledOnce();
    });

    rerender(
      <AppInitializer>
        <p>Updated application content</p>
      </AppInitializer>,
    );

    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
