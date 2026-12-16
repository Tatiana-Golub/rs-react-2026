import type { SavedLocation, WeatherSnapshot } from '../types/weather';
import { isSameLocation } from '../utils/location';

export type SavedLocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refresh'; id: string }
  | { type: 'success'; id: string; weather: WeatherSnapshot }
  | { type: 'error'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      const alreadyExists = state.some((location) => isSameLocation(location, action.location));

      return alreadyExists ? state : [...state, action.location];
    }

    case 'remove':
      return state.filter((location) => location.id !== action.id);

    case 'refresh':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );

    case 'success':
      return state.map((location) =>
        location.id === action.id
          ? {
              ...location,
              weather: action.weather,
              status: 'success',
              error: undefined,
            }
          : location,
      );

    case 'error':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'error', error: action.error }
          : location,
      );

    default:
      return state;
  }
}
