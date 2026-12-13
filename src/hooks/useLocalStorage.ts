import { useCallback, useRef } from 'react';

export function useLocalStorage<T>(key: string, isValid: (value: unknown) => value is T) {
  const lastSerializedRef = useRef<string | null>(null);

  const read = useCallback((): T | null => {
    try {
      const storedValue = window.localStorage.getItem(key);

      if (storedValue === null) {
        return null;
      }

      const parsedValue: unknown = JSON.parse(storedValue);

      if (!isValid(parsedValue)) {
        return null;
      }

      lastSerializedRef.current = storedValue;

      return parsedValue;
    } catch {
      return null;
    }
  }, [key, isValid]);

  const write = useCallback(
    (value: T): void => {
      try {
        const serializedValue = JSON.stringify(value);

        if (serializedValue === lastSerializedRef.current) {
          return;
        }

        window.localStorage.setItem(key, serializedValue);
        lastSerializedRef.current = serializedValue;
      } catch {
        // Storage may be unavailable or full.
      }
    },
    [key],
  );

  return { read, write };
}
