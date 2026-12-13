import { useEffect } from 'react';
import { fetchWeatherByCoordinates } from '../../api/weatherApi';
import type { SavedLocationsAction } from '../../reducers/savedLocationsReducer';
import type { SavedLocation } from '../../types/weather';

interface UseLocationWeatherProps {
  location: SavedLocation;
  dispatch: React.Dispatch<SavedLocationsAction>;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

export function useLocationWeather({ location, dispatch }: UseLocationWeatherProps): void {
  useEffect(() => {
    if (location.status !== 'loading') {
      return;
    }

    const controller = new AbortController();

    async function loadWeather(): Promise<void> {
      try {
        const weather = await fetchWeatherByCoordinates(
          location.latitude,
          location.longitude,
          controller.signal,
        );

        if (!controller.signal.aborted) {
          dispatch({ type: 'success', id: location.id, weather });
        }
      } catch (error) {
        if (!controller.signal.aborted && !isAbortError(error)) {
          dispatch({
            type: 'error',
            id: location.id,
            error: 'Unable to load the weather. Please try again.',
          });
        }
      }
    }

    void loadWeather();

    return () => controller.abort();
  }, [location.id, location.latitude, location.longitude, location.status, dispatch]);
}
