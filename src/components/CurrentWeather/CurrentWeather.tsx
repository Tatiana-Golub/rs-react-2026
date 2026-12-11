import type { Units, WeatherSnapshot } from '../../types/weather';
import './CurrentWeather.css';

interface CurrentWeatherProps {
  city: string;
  units: Units;
  weather: WeatherSnapshot;
}

export function CurrentWeather({ city, units, weather }: CurrentWeatherProps) {
  const temperature =
    units === 'imperial' ? Math.round((weather.tempC * 9) / 5 + 32) : Math.round(weather.tempC);

  const temperatureUnit = units === 'imperial' ? '°F' : '°C';

  return (
    <article className="weather-current">
      <h3 className="weather-current__city">{city}</h3>

      <dl className="weather-current__details">
        <div className="weather-current__item">
          <dt className="weather-current__label">Temperature</dt>
          <dd className="weather-current__value">
            {temperature} {temperatureUnit}
          </dd>
        </div>

        <div className="weather-current__item">
          <dt className="weather-current__label">WMO weather code</dt>
          <dd className="weather-current__value">{weather.code}</dd>
        </div>
      </dl>
    </article>
  );
}
