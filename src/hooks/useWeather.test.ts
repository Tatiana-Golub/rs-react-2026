import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CityNotFoundError, fetchLocationByCity } from '../api/weatherApi';
import type { LocationWeatherResult } from '../api/weatherApi';
import { useWeather } from './useWeather';
import type { SearchRequest } from './useWeather';

vi.mock('../api/weatherApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/weatherApi')>();

  return {
    ...actual,
    fetchLocationByCity: vi.fn(),
  };
});

const berlin: LocationWeatherResult = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  weather: {
    tempC: 18,
    code: 1,
    fetchedAt: 1000,
  },
};

const moscow: LocationWeatherResult = {
  name: 'Moscow',
  latitude: 55.75,
  longitude: 37.62,
  weather: {
    tempC: 22,
    code: 2,
    fetchedAt: 2000,
  },
};

const firstRequest: SearchRequest = {
  query: 'Berlin',
  units: 'metric',
  attemptId: 1,
};

describe('useWeather', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns idle when there is no search request', () => {
    const { result } = renderHook(() => useWeather(null));

    expect(result.current).toEqual({
      status: 'idle',
      location: undefined,
      error: undefined,
    });

    expect(fetchLocationByCity).not.toHaveBeenCalled();
  });

  it('returns loading while the request is pending', () => {
    vi.mocked(fetchLocationByCity).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useWeather(firstRequest));

    expect(result.current).toEqual({
      status: 'loading',
      location: undefined,
      error: undefined,
    });

    expect(fetchLocationByCity).toHaveBeenCalledWith('Berlin', expect.any(AbortSignal));
  });

  it('returns the location when the request succeeds', async () => {
    vi.mocked(fetchLocationByCity).mockResolvedValue(berlin);

    const { result } = renderHook(() => useWeather(firstRequest));

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'success',
        location: berlin,
        error: undefined,
      });
    });
  });

  it('returns a not-found message when the city does not exist', async () => {
    vi.mocked(fetchLocationByCity).mockRejectedValue(new CityNotFoundError('City not found'));

    const { result } = renderHook(() => useWeather(firstRequest));

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        location: undefined,
        error: 'No such city was found. Please check the spelling.',
      });
    });
  });

  it('returns a network error message when the request fails', async () => {
    vi.mocked(fetchLocationByCity).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useWeather(firstRequest));

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        location: undefined,
        error: 'Unable to load the weather. Please check your connection and try again.',
      });
    });
  });

  it('repeats the search when attemptId changes', async () => {
    vi.mocked(fetchLocationByCity).mockResolvedValueOnce(berlin).mockResolvedValueOnce(berlin);

    const { result, rerender } = renderHook(({ request }) => useWeather(request), {
      initialProps: { request: firstRequest },
    });

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    rerender({
      request: { ...firstRequest, attemptId: 2 },
    });

    expect(result.current.status).toBe('loading');

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(fetchLocationByCity).toHaveBeenCalledTimes(2);
  });

  it('aborts the previous request when a new search starts', async () => {
    let firstSignal: AbortSignal | undefined;
    let resolveFirstRequest: ((location: LocationWeatherResult) => void) | undefined;

    const firstPromise = new Promise<LocationWeatherResult>((resolve) => {
      resolveFirstRequest = resolve;
    });

    vi.mocked(fetchLocationByCity)
      .mockImplementationOnce((_query, signal) => {
        firstSignal = signal;
        return firstPromise;
      })
      .mockResolvedValueOnce(moscow);

    const { result, rerender } = renderHook(({ request }) => useWeather(request), {
      initialProps: { request: firstRequest },
    });

    rerender({
      request: { ...firstRequest, query: 'Moscow', attemptId: 2 },
    });

    expect(firstSignal?.aborted).toBe(true);

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'success',
        location: moscow,
        error: undefined,
      });
    });

    act(() => {
      resolveFirstRequest?.(berlin);
    });

    expect(result.current).toEqual({
      status: 'success',
      location: moscow,
      error: undefined,
    });
  });

  it('aborts the request when the hook unmounts', () => {
    let requestSignal: AbortSignal | undefined;

    vi.mocked(fetchLocationByCity).mockImplementation((_query, signal) => {
      requestSignal = signal;
      return new Promise(() => {});
    });

    const { unmount } = renderHook(() => useWeather(firstRequest));

    unmount();

    expect(requestSignal?.aborted).toBe(true);
  });
});
