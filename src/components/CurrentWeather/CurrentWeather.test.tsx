import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { WeatherSnapshot } from '../../types/weather';
import { CurrentWeather } from './CurrentWeather';

const weather: WeatherSnapshot = {
  tempC: 20,
  code: 3,
  fetchedAt: 1797156000000,
};

describe('CurrentWeather', () => {
  it('renders the city name', () => {
    render(<CurrentWeather city="London" units="metric" weather={weather} />);

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
  });

  it('displays the temperature in Celsius for metric units', () => {
    render(<CurrentWeather city="London" units="metric" weather={weather} />);

    expect(screen.getByText('20 °C')).toBeInTheDocument();
  });

  it('displays the temperature in Fahrenheit for imperial units', () => {
    render(<CurrentWeather city="London" units="imperial" weather={weather} />);

    expect(screen.getByText('68 °F')).toBeInTheDocument();
  });

  it('rounds the temperature to the nearest integer', () => {
    const weatherWithDecimal: WeatherSnapshot = {
      ...weather,
      tempC: 20.6,
    };

    render(<CurrentWeather city="London" units="metric" weather={weatherWithDecimal} />);

    expect(screen.getByText('21 °C')).toBeInTheDocument();
  });

  it('displays a weather description instead of the WMO code', () => {
    render(<CurrentWeather city="London" units="metric" weather={weather} />);

    expect(screen.getByText('Overcast')).toBeInTheDocument();
    expect(screen.queryByText('3')).not.toBeInTheDocument();
  });
});
