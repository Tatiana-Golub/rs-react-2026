import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacter, fetchCharacters } from './charactersApi';
import type { Character, CharacterListResponse } from '../types/character';

const character: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: 'https://rickandmortyapi.com/api/location/1' },
  location: { name: 'Earth', url: 'https://rickandmortyapi.com/api/location/1' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: 'https://rickandmortyapi.com/api/character/1',
  created: '2017-11-04T18:48:46.250Z',
};

const characterList: CharacterListResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [character],
};

function mockResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacters', () => {
  it('fetches characters with page and search parameters', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockResponse(characterList));

    const result = await fetchCharacters({ page: 2, search: 'Rick' }, new AbortController().signal);

    expect(result).toEqual(characterList);

    const [url] = fetchSpy.mock.calls[0];
    const requestUrl = new URL(String(url));

    expect(requestUrl.searchParams.get('page')).toBe('2');
    expect(requestUrl.searchParams.get('name')).toBe('Rick');
  });

  it('returns an empty list when a search has no results', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse({ error: 'There is nothing here' }, 404),
    );

    const result = await fetchCharacters(
      { page: 1, search: 'Unknown' },
      new AbortController().signal,
    );

    expect(result).toEqual({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
  });

  it('throws a page-not-found error for a 404 without search', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse({ error: 'There is nothing here' }, 404),
    );

    await expect(
      fetchCharacters({ page: 999, search: '' }, new AbortController().signal),
    ).rejects.toMatchObject({
      kind: 'page-not-found',
      status: 404,
    });
  });

  it('throws an invalid-response error for an unexpected response shape', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockResponse({ info: {}, results: 'invalid' }));

    await expect(
      fetchCharacters({ page: 1, search: '' }, new AbortController().signal),
    ).rejects.toMatchObject({ kind: 'invalid-response' });
  });

  it('passes the AbortSignal to fetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockResponse(characterList));
    const controller = new AbortController();

    await fetchCharacters({ page: 1, search: '' }, controller.signal);

    expect(fetchSpy.mock.calls[0][1]?.signal).toBe(controller.signal);
  });

  it('does not wrap an AbortError', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');

    vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError);

    await expect(
      fetchCharacters({ page: 1, search: '' }, new AbortController().signal),
    ).rejects.toBe(abortError);
  });

  it('throws a server-error for a 500 response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse({ error: 'Internal Server Error' }, 500),
    );

    await expect(
      fetchCharacters({ page: 1, search: '' }, new AbortController().signal),
    ).rejects.toMatchObject({
      kind: 'server-error',
      status: 500,
    });
  });

  it('throws a network-error when fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network failed'));

    await expect(
      fetchCharacters({ page: 1, search: '' }, new AbortController().signal),
    ).rejects.toMatchObject({ kind: 'network-error' });
  });
});

describe('fetchCharacter', () => {
  it('fetches a character by ID', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockResponse(character));

    const result = await fetchCharacter('1', new AbortController().signal);

    expect(result).toEqual(character);
    expect(String(fetchSpy.mock.calls[0][0])).toContain('/character/1');
  });

  it('encodes the character ID in the request URL', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockResponse(character));

    await fetchCharacter('rick/sanchez', new AbortController().signal);

    expect(String(fetchSpy.mock.calls[0][0])).toContain('rick%2Fsanchez');
  });

  it('throws a character-not-found error for a 404 response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse({ error: 'Character not found' }, 404),
    );

    await expect(fetchCharacter('999', new AbortController().signal)).rejects.toMatchObject({
      kind: 'character-not-found',
      status: 404,
    });
  });

  it('throws an invalid-response error for an unexpected response shape', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockResponse({ id: 'invalid', name: 123 }));

    await expect(fetchCharacter('1', new AbortController().signal)).rejects.toMatchObject({
      kind: 'invalid-response',
    });
  });

  it('throws a server-error for a 500 response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse({ error: 'Internal Server Error' }, 500),
    );

    await expect(fetchCharacter('1', new AbortController().signal)).rejects.toMatchObject({
      kind: 'server-error',
      status: 500,
    });
  });
});
