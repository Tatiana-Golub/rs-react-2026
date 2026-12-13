import type { SearchRequest, UseWeatherResult } from '../../hooks/useWeather';
import { CurrentWeatherResult } from '../CurrentWeatherResult/CurrentWeatherResult';

interface WeatherSearchFeedbackProps {
  weather: UseWeatherResult;
  request: SearchRequest | null;
  alreadySaved: boolean;
  onSave: () => void;
}

export function WeatherSearchFeedback({
  weather,
  request,
  alreadySaved,
  onSave,
}: WeatherSearchFeedbackProps) {
  if (weather.status === 'loading') {
    return <output>Searching for weather...</output>;
  }

  if (weather.status === 'error') {
    return <p role="alert">{weather.error}</p>;
  }

  if (weather.status === 'success' && request) {
    return (
      <CurrentWeatherResult
        location={weather.location}
        units={request.units}
        alreadySaved={alreadySaved}
        onSave={onSave}
      />
    );
  }

  return null;
}
