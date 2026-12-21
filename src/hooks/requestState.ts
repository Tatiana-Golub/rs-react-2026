export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: unknown };

export type RequestAction<T> =
  | { type: 'loading'; key: string }
  | { type: 'success'; key: string; data: T }
  | { type: 'error'; key: string; error: unknown }
  | { type: 'reset' };

interface KeyedRequestState<T> {
  key: string | null;
  request: RequestState<T>;
}

export function createInitialRequestState<T>(): KeyedRequestState<T> {
  return {
    key: null,
    request: { status: 'idle' },
  };
}

export function requestReducer<T>(
  _state: KeyedRequestState<T>,
  action: RequestAction<T>,
): KeyedRequestState<T> {
  switch (action.type) {
    case 'loading':
      return {
        key: action.key,
        request: { status: 'loading' },
      };

    case 'success':
      return {
        key: action.key,
        request: { status: 'success', data: action.data },
      };

    case 'error':
      return {
        key: action.key,
        request: { status: 'error', error: action.error },
      };

    case 'reset':
      return createInitialRequestState<T>();
  }
}

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

export function getCurrentRequestState<T>(
  state: KeyedRequestState<T>,
  currentKey: string | null,
): RequestState<T> {
  if (currentKey === null) {
    return { status: 'idle' };
  }

  if (state.key !== currentKey) {
    return { status: 'loading' };
  }

  return state.request;
}
