import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchWeatherByCoordinates } from '../../api/weatherApi';
import type { SavedLocationsAction } from '../../reducers/savedLocationsReducer';
import type { SavedLocation, WeatherSnapshot } from '../../types/weather';
import { useLocationWeather } from './useLocationWeather';

vi.mock('../../api/weatherApi', () => ({
  fetchWeatherByCoordinates: vi.fn(),
}));

const mockWeather: WeatherSnapshot = {
  tempC: 18,
  code: 1,
  fetchedAt: 1765713600000,
};

const mockLocation: SavedLocation = {
  id: 'location-1',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  status: 'loading',
};

describe('useLocationWeather', () => {
  const dispatch = vi.fn<(action: SavedLocationsAction) => void>();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches weather and dispatches success when the location is loading', async () => {
    vi.mocked(fetchWeatherByCoordinates).mockResolvedValue(mockWeather);

    renderHook(() => useLocationWeather({ location: mockLocation, dispatch }));

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'success',
        id: 'location-1',
        weather: mockWeather,
      });
    });

    expect(fetchWeatherByCoordinates).toHaveBeenCalledWith(
      51.5072,
      -0.1276,
      expect.any(AbortSignal),
    );
  });

  it('does not fetch weather when the location is not loading', () => {
    const location: SavedLocation = {
      ...mockLocation,
      status: 'success',
    };

    renderHook(() => useLocationWeather({ location, dispatch }));

    expect(fetchWeatherByCoordinates).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('dispatches error when the weather request fails', async () => {
    vi.mocked(fetchWeatherByCoordinates).mockRejectedValue(new Error('Network error'));

    renderHook(() => useLocationWeather({ location: mockLocation, dispatch }));

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'error',
        id: 'location-1',
        error: 'Unable to load the weather. Please try again.',
      });
    });
  });

  it('does not dispatch error when the request fails with AbortError', async () => {
    vi.mocked(fetchWeatherByCoordinates).mockRejectedValue(
      new DOMException('Request aborted', 'AbortError'),
    );

    renderHook(() => useLocationWeather({ location: mockLocation, dispatch }));

    await waitFor(() => {
      expect(fetchWeatherByCoordinates).toHaveBeenCalledOnce();
    });

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('aborts the request when the component unmounts', async () => {
    let requestSignal: AbortSignal | undefined;

    vi.mocked(fetchWeatherByCoordinates).mockImplementation((_latitude, _longitude, signal) => {
      requestSignal = signal;
      return new Promise(() => {});
    });

    const { unmount } = renderHook(() => useLocationWeather({ location: mockLocation, dispatch }));

    await waitFor(() => {
      expect(fetchWeatherByCoordinates).toHaveBeenCalledOnce();
    });

    unmount();

    expect(requestSignal?.aborted).toBe(true);
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('does not dispatch success if the request resolves after unmount', async () => {
    let resolveRequest!: (weather: WeatherSnapshot) => void;

    vi.mocked(fetchWeatherByCoordinates).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    const { unmount } = renderHook(() => useLocationWeather({ location: mockLocation, dispatch }));

    await waitFor(() => {
      expect(resolveRequest).toBeDefined();
    });

    unmount();
    resolveRequest(mockWeather);

    await Promise.resolve();

    expect(dispatch).not.toHaveBeenCalled();
  });
});
