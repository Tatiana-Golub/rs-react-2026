import type { Dispatch } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SavedLocationsAction } from '../../reducers/savedLocationsReducer';
import type { SavedLocation as SavedLocationType } from '../../types/weather';
import { SavedLocation } from './SavedLocation';

vi.mock('./useLocationWeather', () => ({
  useLocationWeather: vi.fn(),
}));

const dispatch = vi.fn() as Dispatch<SavedLocationsAction>;

const weather = {
  tempC: 18,
  code: 1,
  fetchedAt: Date.now(),
};

const baseLocation: SavedLocationType = {
  id: '1',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  status: 'success',
  weather,
};

describe('SavedLocation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the location name and current weather', () => {
    render(<SavedLocation location={baseLocation} dispatch={dispatch} />);

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('18 °C')).toBeInTheDocument();
  });

  it('dispatches remove action when Remove button is clicked', async () => {
    const user = userEvent.setup();

    render(<SavedLocation location={baseLocation} dispatch={dispatch} />);

    await user.click(screen.getByRole('button', { name: 'Remove London' }));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'remove',
      id: '1',
    });
  });

  it('dispatches refresh action when Refresh button is clicked', async () => {
    const user = userEvent.setup();

    render(<SavedLocation location={baseLocation} dispatch={dispatch} />);

    await user.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'refresh',
      id: '1',
    });
  });

  it('disables Refresh button while location is loading', () => {
    const loadingLocation: SavedLocationType = {
      ...baseLocation,
      status: 'loading',
    };

    render(<SavedLocation location={loadingLocation} dispatch={dispatch} />);

    expect(screen.getByRole('button', { name: 'Refresh' })).toBeDisabled();
    expect(screen.getByText('Loading weather for London...')).toBeInTheDocument();
  });

  it('enables Refresh button when location is not loading', () => {
    render(<SavedLocation location={baseLocation} dispatch={dispatch} />);

    expect(screen.getByRole('button', { name: 'Refresh' })).toBeEnabled();
  });

  it('dispatches refresh action when Try again button is clicked', async () => {
    const user = userEvent.setup();

    const errorLocation: SavedLocationType = {
      ...baseLocation,
      status: 'error',
      error: 'Unable to load weather',
    };

    render(<SavedLocation location={errorLocation} dispatch={dispatch} />);

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'refresh',
      id: '1',
    });
  });
});
