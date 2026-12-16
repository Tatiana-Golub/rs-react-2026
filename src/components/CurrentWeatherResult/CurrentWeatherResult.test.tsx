import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { LocationWeatherResult } from '../../api/weatherApi';
import { CurrentWeatherResult } from './CurrentWeatherResult';

const location: LocationWeatherResult = {
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  weather: {
    tempC: 18,
    code: 3,
    fetchedAt: 1797156000000,
  },
};

describe('CurrentWeatherResult', () => {
  it('renders the current weather for the location', () => {
    render(
      <CurrentWeatherResult
        location={location}
        units="metric"
        alreadySaved={false}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('18 °C')).toBeInTheDocument();
    expect(screen.getByText('Overcast')).toBeInTheDocument();
  });

  it('renders the Save location button when the location is not saved', () => {
    render(
      <CurrentWeatherResult
        location={location}
        units="metric"
        alreadySaved={false}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Save location' })).toBeInTheDocument();
  });

  it('calls onSave when the Save location button is clicked', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <CurrentWeatherResult
        location={location}
        units="metric"
        alreadySaved={false}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Save location' }));

    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('renders a duplicate message instead of the Save button when already saved', () => {
    render(
      <CurrentWeatherResult
        location={location}
        units="metric"
        alreadySaved={true}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByText('Already saved with these units.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save location' })).not.toBeInTheDocument();
  });
});
