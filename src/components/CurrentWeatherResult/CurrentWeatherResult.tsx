import type { LocationWeatherResult } from '../../api/weatherApi';
import type { Units } from '../../types/weather';
import { CurrentWeather } from '../CurrentWeather/CurrentWeather';
import './CurrentWeatherResult.css';

interface CurrentWeatherResultProps {
  location: LocationWeatherResult;
  units: Units;
  alreadySaved: boolean;
  onSave: () => void;
}

export function CurrentWeatherResult({
  location,
  units,
  alreadySaved,
  onSave,
}: CurrentWeatherResultProps) {
  return (
    <div className="current-weather-result">
      <CurrentWeather city={location.name} units={units} weather={location.weather} />

      {alreadySaved ? (
        <p className="current-weather-result__duplicate-message">Already saved with these units.</p>
      ) : (
        <button className="current-weather-result__save-button" type="button" onClick={onSave}>
          Save location
        </button>
      )}
    </div>
  );
}
