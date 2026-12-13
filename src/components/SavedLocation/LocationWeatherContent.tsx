import type { SavedLocation } from '../../types/weather';
import { CurrentWeather } from '../CurrentWeather/CurrentWeather';

interface LocationWeatherContentProps {
  location: SavedLocation;
  onRefresh: () => void;
}

export function LocationWeatherContent({ location, onRefresh }: LocationWeatherContentProps) {
  if (location.status === 'loading') {
    return <output>Loading weather for {location.name}...</output>;
  }

  if (location.status === 'error') {
    return (
      <div role="alert" className="weather-location-card__error">
        <p>{location.error}</p>
        <button type="button" onClick={onRefresh}>
          Try again
        </button>
      </div>
    );
  }

  if (location.status === 'success' && location.weather) {
    return (
      <CurrentWeather city={location.name} units={location.units} weather={location.weather} />
    );
  }

  return null;
}
