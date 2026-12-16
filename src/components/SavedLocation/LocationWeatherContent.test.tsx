import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../../types/weather';
import { LocationWeatherContent } from './LocationWeatherContent';

const baseLocation: SavedLocation = {
  id: '1',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  status: 'idle',
};

const weather = {
  tempC: 18,
  code: 1,
  fetchedAt: Date.now(),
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

  it('calls onRefresh when Try again button is clicked', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();

    const location: SavedLocation = {
      ...baseLocation,
      status: 'error',
      error: 'Unable to load weather',
    };

    render(<LocationWeatherContent location={location} onRefresh={onRefresh} />);

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it('displays the temperature in Celsius for metric units', () => {
    const location: SavedLocation = {
      ...baseLocation,
      status: 'success',
      weather,
    };

    render(<LocationWeatherContent location={location} onRefresh={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('18 °C')).toBeInTheDocument();
  });

  it('converts the temperature to Fahrenheit for imperial units', () => {
    const location: SavedLocation = {
      ...baseLocation,
      units: 'imperial',
      status: 'success',
      weather,
    };

    render(<LocationWeatherContent location={location} onRefresh={vi.fn()} />);

    expect(screen.getByText('64 °F')).toBeInTheDocument();
  });

  it('renders nothing when location has no weather data', () => {
    const { container } = render(
      <LocationWeatherContent location={baseLocation} onRefresh={vi.fn()} />,
    );

    expect(container.firstChild).toBeNull();
  });
});
