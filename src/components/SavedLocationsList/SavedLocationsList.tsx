import type { Dispatch } from 'react';
import { SavedLocation } from '../SavedLocation/SavedLocation';
import type { SavedLocationsAction } from '../../reducers/savedLocationsReducer';
import type { SavedLocation as SavedLocationType } from '../../types/weather';

interface SavedLocationsListProps {
  locations: SavedLocationType[];
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationsList({ locations, dispatch }: SavedLocationsListProps) {
  return (
    <section className="weather-dashboard__results" aria-label="Saved locations">
      <h2 className="weather-dashboard__subtitle">Saved locations</h2>

      {locations.length === 0 && (
        <p>No saved locations yet. Search for a city and click Save to add it here.</p>
      )}

      <div className="weather-dashboard__location-list">
        {locations.map((location) => (
          <SavedLocation key={location.id} location={location} dispatch={dispatch} />
        ))}
      </div>
    </section>
  );
}
