import { useEffect, useReducer } from 'react';
import type { Dispatch } from 'react';
import { fetchCharacter } from '../api/charactersApi';
import type { Character } from '../types/character';
import {
  createInitialRequestState,
  getCurrentRequestState,
  isAbortError,
  requestReducer,
} from './requestState';
import type { RequestAction } from './requestState';

async function loadCharacter(
  id: string,
  signal: AbortSignal,
  isActive: () => boolean,
  dispatch: Dispatch<RequestAction<Character>>,
) {
  try {
    const data = await fetchCharacter(id, signal);

    if (isActive()) {
      dispatch({ type: 'success', key: id, data });
    }
  } catch (error: unknown) {
    if (!isActive() || isAbortError(error)) {
      return;
    }

    dispatch({ type: 'error', key: id, error });
  }
}

export function useCharacter(id?: string) {
  const [state, dispatch] = useReducer(
    requestReducer<Character>,
    createInitialRequestState<Character>(),
  );

  const requestKey = id || null;

  useEffect(() => {
    if (requestKey === null) {
      dispatch({ type: 'reset' });
      return;
    }

    const controller = new AbortController();
    let isActive = true;

    dispatch({ type: 'loading', key: requestKey });

    void loadCharacter(requestKey, controller.signal, () => isActive, dispatch);

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [requestKey]);

  return getCurrentRequestState(state, requestKey);
}
