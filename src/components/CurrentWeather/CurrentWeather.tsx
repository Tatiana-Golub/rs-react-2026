import type { Units, WeatherSnapshot } from '../../types/weather';
import { getWeatherCondition } from '../../utils/getWeatherCondition';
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
  const condition = getWeatherCondition(weather.code);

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
          <dt className="weather-current__label">Conditions</dt>
          <dd className="weather-current__value">
            <span aria-hidden="true">{condition.icon} </span>
            {condition.description}
          </dd>
        </div>
      </dl>
    </article>
  );
}
