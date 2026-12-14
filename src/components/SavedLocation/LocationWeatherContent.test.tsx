import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../../types/weather';
import { LocationWeatherContent } from './LocationWeatherContent';

vi.mock('../CurrentWeather/CurrentWeather', () => ({
  CurrentWeather: ({ city, units }: { city: string; units: string }) => (
    <div data-testid="current-weather">
      {city} - {units}
    </div>
  ),
}));

const baseLocation: SavedLocation = {
  id: '1',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  status: 'idle',
};

describe('LocationWeatherContent', () => {
  it('renders loading message when status is loading', () => {
    const location: SavedLocation = {
      ...baseLocation,
      status: 'loading',
    };

    render(<LocationWeatherContent location={location} onRefresh={vi.fn()} />);

    expect(screen.getByText('Loading weather for London...')).toBeInTheDocument();
  });

  it('renders error message and retry button when status is error', () => {
    const location: SavedLocation = {
      ...baseLocation,
      status: 'error',
      error: 'Unable to load weather',
    };

    render(<LocationWeatherContent location={location} onRefresh={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load weather');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('calls onRefresh when Try again button is clicked', () => {
    const onRefresh = vi.fn();

    const location: SavedLocation = {
      ...baseLocation,
      status: 'error',
      error: 'Unable to load weather',
    };

    render(<LocationWeatherContent location={location} onRefresh={onRefresh} />);

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it('renders CurrentWeather when status is success and weather exists', () => {
    const weather = {
      tempC: 18,
      code: 1,
      fetchedAt: Date.now(),
    };

    const location: SavedLocation = {
      ...baseLocation,
      status: 'success',
      weather,
    };

    render(<LocationWeatherContent location={location} onRefresh={vi.fn()} />);

    expect(screen.getByTestId('current-weather')).toHaveTextContent('London - metric');
  });

  it('renders nothing when location has no weather data', () => {
    const { container } = render(
      <LocationWeatherContent location={baseLocation} onRefresh={vi.fn()} />,
    );

    expect(container.firstChild).toBeNull();
  });
});
