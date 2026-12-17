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
  origin: {
    name: 'Earth (C-137)',
    url: 'https://rickandmortyapi.com/api/location/1',
  },
  location: {
    name: 'Citadel of Ricks',
    url: 'https://rickandmortyapi.com/api/location/3',
  },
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

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacters', () => {
  it('fetches a character list with page and search parameters', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(characterList), {
        status: 200,
      }),
    );

    const result = await fetchCharacters(
      { page: 2, search: 'Rick Sanchez' },
      new AbortController().signal,
    );

    const requestUrl = new URL(String(fetchMock.mock.calls[0]?.[0]));

    expect(requestUrl.searchParams.get('page')).toBe('2');
    expect(requestUrl.searchParams.get('name')).toBe('Rick Sanchez');
    expect(result).toEqual(characterList);
  });

  it('returns an empty list when a search request returns 404', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: 'Что угодно' }), {
        status: 404,
      }),
    );

    const result = await fetchCharacters(
      { page: 1, search: 'Unknown character' },
      new AbortController().signal,
    );

    expect(result).toEqual({
      info: {
        count: 0,
        pages: 0,
        next: null,
        prev: null,
      },
      results: [],
    });
  });

  it('throws an API error when a request without search returns 404', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: 'There is nothing here' }), {
        status: 404,
      }),
    );

    await expect(
      fetchCharacters({ page: 999, search: '' }, new AbortController().signal),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('throws an error when the response has an unexpected format', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          info: characterList.info,
          results: [{ id: 'oops' }],
        }),
        { status: 200 },
      ),
    );

    await expect(
      fetchCharacters({ page: 1, search: '' }, new AbortController().signal),
    ).rejects.toThrow('unexpected format');
  });

  it('passes the AbortSignal to fetch', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(characterList), {
        status: 200,
      }),
    );

    const controller = new AbortController();

    await fetchCharacters({ page: 1, search: '' }, controller.signal);

    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(controller.signal);
  });

  it('does not replace an AbortError with an API error', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const abortError = new DOMException('The operation was aborted.', 'AbortError');

    fetchMock.mockRejectedValue(abortError);

    await expect(
      fetchCharacters({ page: 1, search: '' }, new AbortController().signal),
    ).rejects.toBe(abortError);
  });
});

describe('fetchCharacter', () => {
  it('fetches a character by id', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(character), {
        status: 200,
      }),
    );

    const result = await fetchCharacter('1', new AbortController().signal);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character/1',
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
    expect(result).toEqual(character);
  });

  it('encodes the character id in the request URL', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(character), {
        status: 200,
      }),
    );

    await fetchCharacter('rick & morty/1', new AbortController().signal);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://rickandmortyapi.com/api/character/rick%20%26%20morty%2F1',
    );
  });

  it('throws an API error when the character is not found', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: 'Character not found' }), {
        status: 404,
      }),
    );

    await expect(fetchCharacter('999', new AbortController().signal)).rejects.toMatchObject({
      status: 404,
    });
  });
});
