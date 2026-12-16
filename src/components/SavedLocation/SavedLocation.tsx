import type { Dispatch } from 'react';
import type { SavedLocationsAction } from '../../reducers/savedLocationsReducer';
import type { SavedLocation as SavedLocationType } from '../../types/weather';
import { LocationWeatherContent } from './LocationWeatherContent';
import { useLocationWeather } from './useLocationWeather';
import './SavedLocation.css';

interface SavedLocationProps {
  location: SavedLocationType;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocation({ location, dispatch }: SavedLocationProps) {
  useLocationWeather({ location, dispatch });

  function handleRemove() {
    dispatch({ type: 'remove', id: location.id });
  }

  function handleRefresh() {
    dispatch({ type: 'refresh', id: location.id });
  }

  return (
    <article className="weather-location-card">
      <div className="weather-location-card__actions">
        <button
          type="button"
          className="weather-location-card__button"
          onClick={handleRemove}
          aria-label={`Remove ${location.name}`}
        >
          Remove
        </button>

        <button
          type="button"
          className="weather-location-card__button"
          onClick={handleRefresh}
          disabled={location.status === 'loading'}
        >
          Refresh
        </button>
      </div>

      <LocationWeatherContent location={location} onRefresh={handleRefresh} />
    </article>
  );
}
