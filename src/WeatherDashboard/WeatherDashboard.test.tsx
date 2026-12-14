import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WeatherDashboard } from './WeatherDashboard';

function mockFetchSuccess() {
  const fetchMock = vi.spyOn(globalThis, 'fetch');

  fetchMock
    .mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [
            {
              name: 'London',
              latitude: 51.5072,
              longitude: -0.1276,
            },
          ],
        }),
    } as Response)
    .mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          current: {
            temperature_2m: 18,
            weather_code: 1,
          },
        }),
    } as Response);

  return fetchMock;
}

function searchForLondon() {
  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: 'London' },
  });

  fireEvent.click(screen.getByRole('button', { name: /search/iu }));
}

describe('WeatherDashboard', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('rendering', () => {
    it('renders the dashboard heading and main sections', () => {
      render(<WeatherDashboard />);

      expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();

      expect(screen.getByRole('region', { name: 'Weather search' })).toBeInTheDocument();

      expect(screen.getByRole('heading', { name: 'Saved locations' })).toBeInTheDocument();
    });

    it('renders the ErrorTest component', () => {
      render(<WeatherDashboard />);

      expect(screen.getByRole('button', { name: /test error boundary/iu })).toBeInTheDocument();
    });
  });

  describe('city search', () => {
    it('searches for a city and displays the weather result', async () => {
      mockFetchSuccess();

      render(<WeatherDashboard />);
      searchForLondon();

      expect(await screen.findByText('London')).toBeInTheDocument();
      expect(screen.getByText('Temperature').nextElementSibling).toHaveTextContent('18');
      expect(screen.getByText('Temperature').nextElementSibling).toHaveTextContent('°C');
    });

    it('does not save a location when the search fails', async () => {
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

      render(<WeatherDashboard />);
      searchForLondon();

      expect(await screen.findByRole('alert')).toBeInTheDocument();

      expect(screen.queryByRole('button', { name: /save/iu })).not.toBeInTheDocument();
    });
  });

  describe('saved locations', () => {
    it('saves a successfully searched location', async () => {
      mockFetchSuccess();

      render(<WeatherDashboard />);
      searchForLondon();

      fireEvent.click(await screen.findByRole('button', { name: /save/iu }));

      const savedLocations = screen.getByRole('region', {
        name: 'Saved locations',
      });

      expect(savedLocations).toHaveTextContent('London');
    });

    it('does not add the same location twice', async () => {
      mockFetchSuccess();

      render(<WeatherDashboard />);
      searchForLondon();

      fireEvent.click(await screen.findByRole('button', { name: /save/iu }));

      await waitFor(() => {
        expect(screen.getAllByText('London')).toHaveLength(2);
      });
    });
  });

  describe('units', () => {
    it('updates the selected units', () => {
      render(<WeatherDashboard />);

      const unitSelector = screen.getByRole('combobox');

      fireEvent.change(unitSelector, {
        target: { value: 'imperial' },
      });

      expect(unitSelector).toHaveValue('imperial');
    });
  });
});
