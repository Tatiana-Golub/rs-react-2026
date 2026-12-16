import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

interface TestData {
  name: string;
  count: number;
}

const STORAGE_KEY = 'test-data';

const validData: TestData = {
  name: 'Berlin',
  count: 1,
};

function isValidTestData(value: unknown): value is TestData {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'count' in value &&
    typeof value.count === 'number'
  );
}

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('read', () => {
    it('returns null when there is no stored value', () => {
      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      expect(result.current.read()).toBeNull();
    });

    it('returns parsed data when the stored value is valid', () => {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(validData));

      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      expect(result.current.read()).toEqual(validData);
    });

    it('returns null when the stored data does not pass validation', () => {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ name: 'Berlin', count: 'invalid' }),
      );

      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      expect(result.current.read()).toBeNull();
    });

    it('returns null when the stored value contains invalid JSON', () => {
      window.localStorage.setItem(STORAGE_KEY, '{invalid json');

      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      expect(result.current.read()).toBeNull();
    });

    it('returns null when localStorage is unavailable', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage unavailable');
      });

      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      expect(result.current.read()).toBeNull();
    });
  });

  describe('write', () => {
    it('serializes and stores the provided value', () => {
      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      result.current.write(validData);

      expect(window.localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(validData));
    });

    it('does not write the same serialized value twice', () => {
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      result.current.write(validData);
      result.current.write(validData);

      expect(setItemSpy).toHaveBeenCalledTimes(1);
    });

    it('does not write a value that was already read from storage', () => {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(validData));

      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      expect(result.current.read()).toEqual(validData);

      result.current.write(validData);

      expect(setItemSpy).not.toHaveBeenCalled();
    });

    it('handles localStorage write errors without throwing', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage unavailable');
      });

      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      expect(() => result.current.write(validData)).not.toThrow();
    });

    it('handles circular references without throwing', () => {
      const circular: { self?: unknown } = {};
      circular.self = circular;

      const { result } = renderHook(() => useLocalStorage(STORAGE_KEY, isValidTestData));

      expect(() => result.current.write(circular as TestData)).not.toThrow();
    });
  });
});
