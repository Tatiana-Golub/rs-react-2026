import { useEffect, useReducer } from 'react';
import { fetchCharacters } from '../api/charactersApi';
import type { CharacterListResponse } from '../types/character';
import {
  createInitialRequestState,
  getCurrentRequestState,
  isAbortError,
  requestReducer,
} from './requestState';

interface UseCharactersParams {
  page: number;
  search: string;
}

export function useCharacters({ page, search }: UseCharactersParams) {
  const [state, dispatch] = useReducer(
    requestReducer<CharacterListResponse>,
    createInitialRequestState<CharacterListResponse>(),
  );

  const requestKey = JSON.stringify([page, search]);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    dispatch({ type: 'loading', key: requestKey });

    async function loadCharacters() {
      try {
        const data = await fetchCharacters({ page, search }, controller.signal);

        if (isActive) {
          dispatch({ type: 'success', key: requestKey, data });
        }
      } catch (error: unknown) {
        if (!isActive || isAbortError(error)) {
          return;
        }

        dispatch({ type: 'error', key: requestKey, error });
      }
    }

    void loadCharacters();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [page, search, requestKey]);

  return getCurrentRequestState(state, requestKey);
}
