import { useCallback, useEffect, useReducer } from 'react';
import type { LocationWeatherResult } from '../api/weatherApi';
import { savedLocationsReducer } from '../reducers/savedLocationsReducer';
import { useLocalStorage } from './useLocalStorage';
import type { PersistedLocation, SavedLocation, Units } from '../types/weather';
import { createLocationId } from '../utils/location';

const STORAGE_KEY = 'weather-dashboard-locations';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPersistedLocation(value: unknown): value is PersistedLocation {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    Number.isFinite(value.latitude) &&
    typeof value.longitude === 'number' &&
    Number.isFinite(value.longitude) &&
    (value.units === 'metric' || value.units === 'imperial')
  );
}

function isPersistedLocations(value: unknown): value is PersistedLocation[] {
  return Array.isArray(value) && value.every((item) => isPersistedLocation(item));
}

export function useSavedLocations() {
  const { read, write } = useLocalStorage(STORAGE_KEY, isPersistedLocations);

  const [locations, dispatch] = useReducer(savedLocationsReducer, undefined, () =>
    (read() ?? []).map((location): SavedLocation => ({
      ...location,
      status: 'loading',
    })),
  );

  useEffect(() => {
    const persistedLocations: PersistedLocation[] = locations.map(
      ({ id, name, latitude, longitude, units }) => ({
        id,
        name,
        latitude,
        longitude,
        units,
      }),
    );

    write(persistedLocations);
  }, [locations, write]);

  const addLocation = useCallback((result: LocationWeatherResult, units: Units): void => {
    const location: SavedLocation = {
      id: createLocationId({
        latitude: result.latitude,
        longitude: result.longitude,
        units,
      }),
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      units,
      weather: result.weather,
      status: 'success',
    };

    dispatch({ type: 'add', location });
  }, []);

  return { locations, dispatch, addLocation };
}
