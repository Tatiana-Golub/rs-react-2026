import { describe, expect, it } from 'vitest';
import { savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation, WeatherSnapshot } from '../types/weather';

const firstLocation: SavedLocation = {
  id: '52.52:13.405:metric',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  units: 'metric',
  status: 'success',
  weather: {
    tempC: 18,
    code: 1,
    fetchedAt: 1000,
  },
};

const secondLocation: SavedLocation = {
  id: '55.75:37.62:metric',
  name: 'Moscow',
  latitude: 55.75,
  longitude: 37.62,
  units: 'metric',
  status: 'loading',
};

const updatedWeather: WeatherSnapshot = {
  tempC: 22,
  code: 2,
  fetchedAt: 2000,
};

describe('savedLocationsReducer', () => {
  describe('add', () => {
    it('adds a new location', () => {
      const result = savedLocationsReducer([firstLocation], {
        type: 'add',
        location: secondLocation,
      });

      expect(result).toHaveLength(2);
      expect(result[1]).toEqual(secondLocation);
    });

    it('does not add a duplicate location', () => {
      const state = [firstLocation];

      const result = savedLocationsReducer(state, {
        type: 'add',
        location: { ...firstLocation, id: 'another-id' },
      });

      expect(result).toBe(state);
      expect(result).toHaveLength(1);
    });

    it('allows the same coordinates with different units', () => {
      const imperialLocation: SavedLocation = {
        ...firstLocation,
        id: '52.52:13.405:imperial',
        units: 'imperial',
      };

      const result = savedLocationsReducer([firstLocation], {
        type: 'add',
        location: imperialLocation,
      });

      expect(result).toHaveLength(2);
      expect(result[1]).toEqual(imperialLocation);
    });
  });

  describe('remove', () => {
    it('removes a location by id', () => {
      const result = savedLocationsReducer([firstLocation, secondLocation], {
        type: 'remove',
        id: firstLocation.id,
      });

      expect(result).toEqual([secondLocation]);
    });

    it('keeps all locations when the id does not exist', () => {
      const state = [firstLocation];

      const result = savedLocationsReducer(state, {
        type: 'remove',
        id: 'unknown-id',
      });

      expect(result).toEqual(state);
      expect(result).not.toBe(state);
    });
  });

  describe('refresh', () => {
    it('sets the location status to loading and clears its error', () => {
      const locationWithError: SavedLocation = {
        ...firstLocation,
        status: 'error',
        error: 'Network error',
      };

      const result = savedLocationsReducer([locationWithError], {
        type: 'refresh',
        id: locationWithError.id,
      });

      expect(result[0]).toEqual({
        ...locationWithError,
        status: 'loading',
        error: undefined,
      });
    });

    it('does not modify other locations', () => {
      const result = savedLocationsReducer([firstLocation, secondLocation], {
        type: 'refresh',
        id: firstLocation.id,
      });

      expect(result[1]).toBe(secondLocation);
    });
  });

  describe('success', () => {
    it('updates weather and sets the status to success', () => {
      const locationWithError: SavedLocation = {
        ...firstLocation,
        status: 'error',
        error: 'Network error',
      };

      const result = savedLocationsReducer([locationWithError], {
        type: 'success',
        id: locationWithError.id,
        weather: updatedWeather,
      });

      expect(result[0]).toEqual({
        ...locationWithError,
        weather: updatedWeather,
        status: 'success',
        error: undefined,
      });
    });

    it('does not modify other locations', () => {
      const result = savedLocationsReducer([firstLocation, secondLocation], {
        type: 'success',
        id: firstLocation.id,
        weather: updatedWeather,
      });

      expect(result[1]).toBe(secondLocation);
    });
  });

  describe('error', () => {
    it('sets the location status to error and stores the error message', () => {
      const result = savedLocationsReducer([firstLocation], {
        type: 'error',
        id: firstLocation.id,
        error: 'Unable to load weather',
      });

      expect(result[0]).toEqual({
        ...firstLocation,
        status: 'error',
        error: 'Unable to load weather',
      });
    });

    it('does not modify other locations', () => {
      const result = savedLocationsReducer([firstLocation, secondLocation], {
        type: 'error',
        id: firstLocation.id,
        error: 'Network error',
      });

      expect(result[1]).toBe(secondLocation);
    });
  });
});
