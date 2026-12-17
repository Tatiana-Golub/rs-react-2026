import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApiError, fetchCharacters } from '../api/charactersApi';
import type { CharacterListResponse } from '../types/character';
import { useCharacters } from './useCharacters';

vi.mock('../api/charactersApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/charactersApi')>();

  return {
    ...actual,
    fetchCharacters: vi.fn(),
    fetchCharacter: vi.fn(),
  };
});

const characterList: CharacterListResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth', url: '' },
      location: { name: 'Earth', url: '' },
      image: 'rick.png',
      episode: [],
      url: '',
      created: '',
    },
  ],
};

function createDeferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('useCharacters', () => {
  it('starts in the loading state and then returns the character list', async () => {
    vi.mocked(fetchCharacters).mockResolvedValue(characterList);

    const { result } = renderHook(() => useCharacters({ page: 1, search: '' }));

    expect(result.current.status).toBe('loading');

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'success',
        data: characterList,
      });
    });
  });

  it('passes page, search and AbortSignal to the API', async () => {
    vi.mocked(fetchCharacters).mockResolvedValue(characterList);

    renderHook(() => useCharacters({ page: 3, search: 'Rick' }));

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalledWith(
        { page: 3, search: 'Rick' },
        expect.any(AbortSignal),
      );
    });
  });

  it('returns an error state when the API request fails', async () => {
    const apiError = createApiError('Server error', 'server-error', 500);

    vi.mocked(fetchCharacters).mockRejectedValue(apiError);

    const { result } = renderHook(() => useCharacters({ page: 1, search: '' }));

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        error: apiError,
      });
    });
  });

  it('aborts the request when the hook unmounts', async () => {
    vi.mocked(fetchCharacters).mockImplementation(
      () => new Promise<CharacterListResponse>(() => {}),
    );

    const { unmount } = renderHook(() => useCharacters({ page: 1, search: '' }));

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalled();
    });

    const signal = vi.mocked(fetchCharacters).mock.calls[0]?.[1];

    expect(signal).toBeInstanceOf(AbortSignal);

    unmount();

    expect(signal?.aborted).toBe(true);
  });

  it('does not set an error state when the request is aborted', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new DOMException('Aborted', 'AbortError'));

    const { result } = renderHook(() => useCharacters({ page: 1, search: '' }));

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('loading');
    });
  });

  it('aborts the previous request when page changes', async () => {
    vi.mocked(fetchCharacters).mockImplementation(
      () => new Promise<CharacterListResponse>(() => {}),
    );

    const { rerender } = renderHook(({ page }) => useCharacters({ page, search: '' }), {
      initialProps: { page: 1 },
    });

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalledTimes(1);
    });

    const previousSignal = vi.mocked(fetchCharacters).mock.calls[0]?.[1];

    rerender({ page: 2 });

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalledTimes(2);
    });

    expect(previousSignal?.aborted).toBe(true);
  });

  it('returns loading immediately when request parameters change', async () => {
    const firstRequest = createDeferred<CharacterListResponse>();

    vi.mocked(fetchCharacters).mockReturnValue(firstRequest.promise);

    const { result, rerender } = renderHook(({ page }) => useCharacters({ page, search: '' }), {
      initialProps: { page: 1 },
    });

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalledTimes(1);
    });

    await act(() => {
      firstRequest.resolve(characterList);
    });

    expect(result.current.status).toBe('success');

    vi.mocked(fetchCharacters).mockImplementation(
      () => new Promise<CharacterListResponse>(() => {}),
    );

    rerender({ page: 2 });

    expect(result.current.status).toBe('loading');
  });

  it('ignores a response from an outdated request', async () => {
    const firstRequest = createDeferred<CharacterListResponse>();
    const secondRequest = createDeferred<CharacterListResponse>();

    const secondCharacterList: CharacterListResponse = {
      ...characterList,
      results: [
        {
          ...characterList.results[0],
          id: 2,
          name: 'Morty Smith',
        },
      ],
    };

    vi.mocked(fetchCharacters)
      .mockReturnValueOnce(firstRequest.promise)
      .mockReturnValueOnce(secondRequest.promise);

    const { result, rerender } = renderHook(({ page }) => useCharacters({ page, search: '' }), {
      initialProps: { page: 1 },
    });

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalledTimes(1);
    });

    rerender({ page: 2 });

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalledTimes(2);
    });

    await act(() => {
      secondRequest.resolve(secondCharacterList);
    });

    expect(result.current).toEqual({
      status: 'success',
      data: secondCharacterList,
    });

    await act(() => {
      firstRequest.resolve(characterList);
    });

    expect(result.current).toEqual({
      status: 'success',
      data: secondCharacterList,
    });
  });
});
