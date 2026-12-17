import type {
  Character,
  CharacterListResponse,
  CharacterLocation,
  CharacterPagination,
} from '../types/character';

const API_URL = 'https://rickandmortyapi.com/api/character';

interface CharacterSearchParams {
  page: number;
  search: string;
}

function createApiError(message: string, status: number) {
  return Object.assign(new Error(message), {
    name: 'ApiError',
    status,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isCharacterLocation(value: unknown): value is CharacterLocation {
  return isRecord(value) && isString(value.name) && isString(value.url);
}

function isCharacter(value: unknown): value is Character {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    isString(value.name) &&
    isString(value.status) &&
    isString(value.species) &&
    isString(value.type) &&
    isString(value.gender) &&
    isCharacterLocation(value.origin) &&
    isCharacterLocation(value.location) &&
    isString(value.image) &&
    Array.isArray(value.episode) &&
    value.episode.every(isString) &&
    isString(value.url) &&
    isString(value.created)
  );
}

function isCharacterPagination(value: unknown): value is CharacterPagination {
  return (
    isRecord(value) &&
    typeof value.count === 'number' &&
    typeof value.pages === 'number' &&
    isNullableString(value.next) &&
    isNullableString(value.prev)
  );
}

function isCharacterListResponse(value: unknown): value is CharacterListResponse {
  return (
    isRecord(value) &&
    isCharacterPagination(value.info) &&
    Array.isArray(value.results) &&
    value.results.every(isCharacter)
  );
}

async function readJson(response: Response): Promise<unknown> {
  try {
    const data: unknown = await response.json();
    return data;
  } catch {
    throw createApiError('The server returned an invalid response.', response.status);
  }
}

function getErrorMessage(data: unknown): string {
  if (isRecord(data) && isString(data.error)) {
    return data.error;
  }

  return 'The request failed. Please try again.';
}

function hasApiError(data: unknown): boolean {
  return isRecord(data) && isString(data.error);
}

function createEmptyCharacterList(): CharacterListResponse {
  return {
    info: {
      count: 0,
      pages: 0,
      next: null,
      prev: null,
    },
    results: [],
  };
}

export async function fetchCharacters(
  params: CharacterSearchParams,
  signal: AbortSignal,
): Promise<CharacterListResponse> {
  const url = new URL(API_URL);

  url.searchParams.set('page', String(params.page));

  const search = params.search.trim();

  if (search) {
    url.searchParams.set('name', search);
  }

  const response = await fetch(url, { signal });
  const data = await readJson(response);

  if (!response.ok) {
    if (response.status === 404 && search && hasApiError(data)) {
      return createEmptyCharacterList();
    }

    throw createApiError(getErrorMessage(data), response.status);
  }

  if (!isCharacterListResponse(data)) {
    throw createApiError('The server returned data in an unexpected format.', response.status);
  }

  return data;
}

export async function fetchCharacter(id: string, signal: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    signal,
  });

  const data = await readJson(response);

  if (!response.ok) {
    throw createApiError(getErrorMessage(data), response.status);
  }

  if (!isCharacter(data)) {
    throw createApiError('The server returned data in an unexpected format.', response.status);
  }

  return data;
}
