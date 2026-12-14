import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

async function searchForLondon(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('textbox'), 'London');
  await user.click(screen.getByRole('button', { name: /search/iu }));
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
      const user = userEvent.setup();
      mockFetchSuccess();

      render(<WeatherDashboard />);
      await searchForLondon(user);

      expect(await screen.findByText('London')).toBeInTheDocument();
      expect(screen.getByText('18 °C')).toBeInTheDocument();
    });

    it('does not save a location when the search fails', async () => {
      const user = userEvent.setup();
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

      render(<WeatherDashboard />);
      await searchForLondon(user);

      expect(await screen.findByRole('alert')).toBeInTheDocument();

      expect(screen.queryByRole('button', { name: /save/iu })).not.toBeInTheDocument();
    });
  });

  describe('saved locations', () => {
    it('saves a successfully searched location', async () => {
      const user = userEvent.setup();
      mockFetchSuccess();

      render(<WeatherDashboard />);
      await searchForLondon(user);

      await user.click(await screen.findByRole('button', { name: /save/iu }));

      const savedLocations = screen.getByRole('region', {
        name: 'Saved locations',
      });

      expect(within(savedLocations).getByText('London')).toBeInTheDocument();
    });

    it('does not add the same location twice', async () => {
      const user = userEvent.setup();
      mockFetchSuccess();

      render(<WeatherDashboard />);
      await searchForLondon(user);

      await user.click(await screen.findByRole('button', { name: /save/iu }));

      expect(await screen.findByText('Already saved with these units.')).toBeInTheDocument();

      expect(screen.queryByRole('button', { name: /save/iu })).not.toBeInTheDocument();

      const savedLocations = screen.getByRole('region', {
        name: 'Saved locations',
      });

      await waitFor(() => {
        expect(within(savedLocations).getAllByText('London')).toHaveLength(1);
      });
    });
  });

  describe('units', () => {
    it('updates the selected units', async () => {
      const user = userEvent.setup();

      render(<WeatherDashboard />);

      const unitSelector = screen.getByRole('combobox');

      await user.selectOptions(unitSelector, 'imperial');

      expect(unitSelector).toHaveValue('imperial');
    });
  });
});
