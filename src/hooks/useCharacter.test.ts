import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApiError, fetchCharacter } from '../api/charactersApi';
import type { Character } from '../types/character';
import { useCharacter } from './useCharacter';

vi.mock('../api/charactersApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/charactersApi')>();

  return {
    ...actual,
    fetchCharacter: vi.fn(),
  };
});

const character: Character = {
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

describe('useCharacter', () => {
  it('starts in the loading state and then returns the character', async () => {
    vi.mocked(fetchCharacter).mockResolvedValue(character);

    const { result } = renderHook(() => useCharacter('1'));

    expect(result.current.status).toBe('loading');

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'success',
        data: character,
      });
    });
  });

  it('passes the character id and AbortSignal to the API', async () => {
    vi.mocked(fetchCharacter).mockResolvedValue(character);

    renderHook(() => useCharacter('42'));

    await waitFor(() => {
      expect(fetchCharacter).toHaveBeenCalledWith('42', expect.any(AbortSignal));
    });
  });

  it('returns an error state when the API request fails', async () => {
    const apiError = createApiError('Character not found', 'character-not-found', 404);

    vi.mocked(fetchCharacter).mockRejectedValue(apiError);

    const { result } = renderHook(() => useCharacter('999'));

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        error: apiError,
      });
    });
  });

  it('does not make a request when id is absent', () => {
    const { result } = renderHook(() => useCharacter());

    expect(result.current).toEqual({ status: 'idle' });
    expect(fetchCharacter).not.toHaveBeenCalled();
  });

  it('resets to idle when id becomes absent', async () => {
    vi.mocked(fetchCharacter).mockResolvedValue(character);

    const { result, rerender } = renderHook(({ id }) => useCharacter(id), {
      initialProps: { id: '1' as string | undefined },
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    rerender({ id: undefined });

    await waitFor(() => {
      expect(result.current).toEqual({ status: 'idle' });
    });

    expect(fetchCharacter).toHaveBeenCalledTimes(1);
  });

  it('aborts the previous request when id changes', async () => {
    vi.mocked(fetchCharacter).mockImplementation(() => new Promise<Character>(() => {}));

    const { rerender } = renderHook(({ id }) => useCharacter(id), { initialProps: { id: '1' } });

    await waitFor(() => {
      expect(fetchCharacter).toHaveBeenCalledTimes(1);
    });

    const previousSignal = vi.mocked(fetchCharacter).mock.calls[0]?.[1];

    rerender({ id: '2' });

    await waitFor(() => {
      expect(fetchCharacter).toHaveBeenCalledTimes(2);
    });

    expect(previousSignal?.aborted).toBe(true);
  });

  it('aborts the request when the hook unmounts', async () => {
    vi.mocked(fetchCharacter).mockImplementation(() => new Promise<Character>(() => {}));

    const { unmount } = renderHook(() => useCharacter('1'));

    await waitFor(() => {
      expect(fetchCharacter).toHaveBeenCalled();
    });

    const signal = vi.mocked(fetchCharacter).mock.calls[0]?.[1];

    expect(signal).toBeInstanceOf(AbortSignal);

    unmount();

    expect(signal?.aborted).toBe(true);
  });

  it('does not set an error state when the request is aborted', async () => {
    vi.mocked(fetchCharacter).mockRejectedValue(new DOMException('Aborted', 'AbortError'));

    const { result } = renderHook(() => useCharacter('1'));

    await waitFor(() => {
      expect(fetchCharacter).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('loading');
    });
  });

  it('returns loading immediately when id changes', async () => {
    const firstRequest = createDeferred<Character>();

    vi.mocked(fetchCharacter).mockReturnValue(firstRequest.promise);

    const { result, rerender } = renderHook(({ id }) => useCharacter(id), {
      initialProps: { id: '1' },
    });

    await waitFor(() => {
      expect(fetchCharacter).toHaveBeenCalledTimes(1);
    });

    await act(() => {
      firstRequest.resolve(character);
    });

    expect(result.current.status).toBe('success');

    vi.mocked(fetchCharacter).mockImplementation(() => new Promise<Character>(() => {}));

    rerender({ id: '2' });

    expect(result.current.status).toBe('loading');
  });

  it('ignores a response from an outdated request', async () => {
    const firstRequest = createDeferred<Character>();
    const secondRequest = createDeferred<Character>();

    const secondCharacter: Character = {
      ...character,
      id: 2,
      name: 'Morty Smith',
    };

    vi.mocked(fetchCharacter)
      .mockReturnValueOnce(firstRequest.promise)
      .mockReturnValueOnce(secondRequest.promise);

    const { result, rerender } = renderHook(({ id }) => useCharacter(id), {
      initialProps: { id: '1' },
    });

    await waitFor(() => {
      expect(fetchCharacter).toHaveBeenCalledTimes(1);
    });

    rerender({ id: '2' });

    await waitFor(() => {
      expect(fetchCharacter).toHaveBeenCalledTimes(2);
    });

    await act(() => {
      secondRequest.resolve(secondCharacter);
    });

    expect(result.current).toEqual({
      status: 'success',
      data: secondCharacter,
    });

    await act(() => {
      firstRequest.resolve(character);
    });

    expect(result.current).toEqual({
      status: 'success',
      data: secondCharacter,
    });
  });
});
