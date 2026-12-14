import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { LocationWeatherResult } from '../api/weatherApi';
import { useSavedLocations } from './useSavedLocations';

const STORAGE_KEY = 'weather-dashboard-locations';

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

describe('useSavedLocations', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts with an empty list when localStorage is empty', () => {
    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([]);
  });

  it('restores saved locations with loading status', () => {
    const persistedLocations = [
      {
        id: '52.52:13.405:metric',
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.405,
        units: 'metric',
      },
    ];

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedLocations));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([
      {
        ...persistedLocations[0],
        status: 'loading',
      },
    ]);
  });

  it('ignores invalid persisted data', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([{ name: 'Berlin', latitude: 52.52 }]));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([]);
  });

  it('ignores malformed JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{invalid json');

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([]);
  });

  it('adds a location with weather and success status', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(berlin, 'metric');
    });

    expect(result.current.locations).toEqual([
      {
        id: '52.52:13.405:metric',
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.405,
        units: 'metric',
        weather: berlin.weather,
        status: 'success',
      },
    ]);
  });

  it('creates different IDs for the same coordinates with different units', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(berlin, 'metric');
      result.current.addLocation(berlin, 'imperial');
    });

    expect(result.current.locations).toHaveLength(2);
    expect(result.current.locations.map(({ id }) => id)).toEqual([
      '52.52:13.405:metric',
      '52.52:13.405:imperial',
    ]);
  });

  it('does not add the same location twice', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(berlin, 'metric');
      result.current.addLocation(berlin, 'metric');
    });

    expect(result.current.locations).toHaveLength(1);
  });

  it('persists locations without weather and status', async () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(berlin, 'metric');
    });

    await waitFor(() => {
      const storedValue = window.localStorage.getItem(STORAGE_KEY);

      expect(storedValue).not.toBeNull();
      expect(JSON.parse(storedValue!)).toEqual([
        {
          id: '52.52:13.405:metric',
          name: 'Berlin',
          latitude: 52.52,
          longitude: 13.405,
          units: 'metric',
        },
      ]);
    });
  });

  it('updates localStorage when a location is removed', async () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.addLocation(berlin, 'metric');
      result.current.addLocation(moscow, 'metric');
    });

    act(() => {
      result.current.dispatch({
        type: 'remove',
        id: '52.52:13.405:metric',
      });
    });

    await waitFor(() => {
      const storedValue = window.localStorage.getItem(STORAGE_KEY);

      expect(JSON.parse(storedValue!)).toEqual([
        {
          id: '55.75:37.62:metric',
          name: 'Moscow',
          latitude: 55.75,
          longitude: 37.62,
          units: 'metric',
        },
      ]);
    });
  });
});
