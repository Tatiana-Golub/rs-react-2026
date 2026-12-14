import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Dispatch } from 'react';
import { SavedLocationsList } from './SavedLocationsList';
import type { SavedLocationsAction } from '../../reducers/savedLocationsReducer';
import type { SavedLocation as SavedLocationType } from '../../types/weather';

vi.mock('../SavedLocation/SavedLocation', () => ({
  SavedLocation: ({ location }: { location: SavedLocationType }) => (
    <div data-testid="saved-location">{location.name}</div>
  ),
}));

const mockDispatch = vi.fn() as Dispatch<SavedLocationsAction>;

const mockLocations: SavedLocationType[] = [
  {
    id: '1',
    name: 'London',
    latitude: 51.5072,
    longitude: -0.1276,
    units: 'metric',
    status: 'idle',
  },
  {
    id: '2',
    name: 'Paris',
    latitude: 48.8566,
    longitude: 2.3522,
    units: 'imperial',
    status: 'idle',
  },
];

describe('SavedLocationsList', () => {
  it('renders the section heading', () => {
    render(<SavedLocationsList locations={[]} dispatch={mockDispatch} />);

    expect(screen.getByRole('heading', { name: 'Saved locations' })).toBeInTheDocument();
  });

  it('renders an empty message when there are no saved locations', () => {
    render(<SavedLocationsList locations={[]} dispatch={mockDispatch} />);

    expect(
      screen.getByText('No saved locations yet. Search for a city and click Save to add it here.'),
    ).toBeInTheDocument();
  });

  it('renders all saved locations', () => {
    render(<SavedLocationsList locations={mockLocations} dispatch={mockDispatch} />);

    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();
  });

  it('renders the correct number of saved locations', () => {
    render(<SavedLocationsList locations={mockLocations} dispatch={mockDispatch} />);

    expect(screen.getAllByTestId('saved-location')).toHaveLength(2);
  });

  it('does not render the empty message when locations exist', () => {
    render(<SavedLocationsList locations={mockLocations} dispatch={mockDispatch} />);

    expect(screen.queryByText(/No saved locations yet/u)).not.toBeInTheDocument();
  });
});
