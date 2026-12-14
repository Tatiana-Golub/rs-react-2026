import type { Dispatch } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SavedLocationsAction } from '../../reducers/savedLocationsReducer';
import type { SavedLocation as SavedLocationType } from '../../types/weather';
import { SavedLocation } from './SavedLocation';
import { useLocationWeather } from './useLocationWeather';

vi.mock('./useLocationWeather', () => ({
  useLocationWeather: vi.fn(),
}));

vi.mock('./LocationWeatherContent', () => ({
  LocationWeatherContent: ({
    location,
    onRefresh,
  }: {
    location: SavedLocationType;
    onRefresh: () => void;
  }) => (
    <div data-testid="location-weather-content">
      <span>{location.name}</span>
      <button type="button" onClick={onRefresh}>
        Content refresh
      </button>
    </div>
  ),
}));

const dispatch = vi.fn() as Dispatch<SavedLocationsAction>;

const location: SavedLocationType = {
  id: '1',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  units: 'metric',
  status: 'idle',
};

describe('SavedLocation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders LocationWeatherContent with the location name', () => {
    render(<SavedLocation location={location} dispatch={dispatch} />);

    expect(screen.getByTestId('location-weather-content')).toBeInTheDocument();
    expect(screen.getByText('London')).toBeInTheDocument();
  });

  it('calls useLocationWeather with the location and dispatch', () => {
    render(<SavedLocation location={location} dispatch={dispatch} />);

    expect(useLocationWeather).toHaveBeenCalledWith({
      location,
      dispatch,
    });
  });

  it('dispatches remove action when Remove button is clicked', () => {
    render(<SavedLocation location={location} dispatch={dispatch} />);

    fireEvent.click(screen.getByRole('button', { name: 'Remove London' }));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'remove',
      id: '1',
    });
  });

  it('dispatches refresh action when Refresh button is clicked', () => {
    render(<SavedLocation location={location} dispatch={dispatch} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'refresh',
      id: '1',
    });
  });

  it('disables Refresh button while location is loading', () => {
    const loadingLocation = {
      ...location,
      status: 'loading',
    } as SavedLocationType;

    render(<SavedLocation location={loadingLocation} dispatch={dispatch} />);

    expect(screen.getByRole('button', { name: 'Refresh' })).toBeDisabled();
  });

  it('enables Refresh button when location is not loading', () => {
    render(<SavedLocation location={location} dispatch={dispatch} />);

    expect(screen.getByRole('button', { name: 'Refresh' })).toBeEnabled();
  });

  it('passes the refresh handler to LocationWeatherContent', () => {
    render(<SavedLocation location={location} dispatch={dispatch} />);

    fireEvent.click(screen.getByRole('button', { name: 'Content refresh' }));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'refresh',
      id: '1',
    });
  });
});
