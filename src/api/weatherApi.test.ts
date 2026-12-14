import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CityNotFoundError, fetchLocationByCity, fetchWeatherByCoordinates } from './weatherApi';

const mockGeocodingResponse = {
  results: [
    {
      name: 'London',
      latitude: 51.5072,
      longitude: -0.1276,
    },
  ],
};

const mockWeatherResponse = {
  current: {
    temperature_2m: 18,
    weather_code: 1,
  },
};

function createResponse(data: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(data),
  } as unknown as Response;
}

describe('weatherApi', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('fetchWeatherByCoordinates', () => {
    it('fetches current weather by coordinates', async () => {
      const fetchMock = vi.mocked(fetch);
      fetchMock.mockResolvedValueOnce(createResponse(mockWeatherResponse));

      const controller = new AbortController();

      const result = await fetchWeatherByCoordinates(51.5072, -0.1276, controller.signal);

      expect(result).toEqual({
        tempC: 18,
        code: 1,
        fetchedAt: new Date('2026-12-14T12:00:00.000Z').getTime(),
      });

      expect(fetchMock).toHaveBeenCalledOnce();

      const [url, options] = fetchMock.mock.calls[0];

      expect(url).toBeInstanceOf(URL);
      expect((url as URL).searchParams.get('latitude')).toBe('51.5072');
      expect((url as URL).searchParams.get('longitude')).toBe('-0.1276');
      expect((url as URL).searchParams.get('current')).toBe('temperature_2m,weather_code');
      expect((url as URL).searchParams.get('temperature_unit')).toBe('celsius');
      expect((url as URL).searchParams.get('timezone')).toBe('auto');
      expect(options?.signal).toBe(controller.signal);
    });

    it('throws an error when the weather request fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(createResponse({}, false, 500));

      const controller = new AbortController();

      await expect(fetchWeatherByCoordinates(51.5072, -0.1276, controller.signal)).rejects.toThrow(
        'Weather request failed with status 500',
      );
    });

    it('throws an error when the weather response is invalid', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(createResponse({ current: null }));

      const controller = new AbortController();

      await expect(fetchWeatherByCoordinates(51.5072, -0.1276, controller.signal)).rejects.toThrow(
        'Unexpected weather response',
      );
    });

    it('throws an error when weather values are not numbers', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(
        createResponse({
          current: {
            temperature_2m: '18',
            weather_code: 1,
          },
        }),
      );

      const controller = new AbortController();

      await expect(fetchWeatherByCoordinates(51.5072, -0.1276, controller.signal)).rejects.toThrow(
        'Unexpected weather response',
      );
    });

    it('throws an error when weather values are not finite numbers', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(
        createResponse({
          current: {
            temperature_2m: Number.NaN,
            weather_code: 1,
          },
        }),
      );

      const controller = new AbortController();

      await expect(fetchWeatherByCoordinates(51.5072, -0.1276, controller.signal)).rejects.toThrow(
        'Unexpected weather response',
      );
    });
  });

  describe('fetchLocationByCity', () => {
    it('fetches a location and its current weather', async () => {
      const fetchMock = vi.mocked(fetch);

      fetchMock
        .mockResolvedValueOnce(createResponse(mockGeocodingResponse))
        .mockResolvedValueOnce(createResponse(mockWeatherResponse));

      const controller = new AbortController();

      const result = await fetchLocationByCity('London', controller.signal);

      expect(result).toEqual({
        name: 'London',
        latitude: 51.5072,
        longitude: -0.1276,
        weather: {
          tempC: 18,
          code: 1,
          fetchedAt: new Date('2026-12-14T12:00:00.000Z').getTime(),
        },
      });

      expect(fetchMock).toHaveBeenCalledTimes(2);

      const [geocodingUrl, geocodingOptions] = fetchMock.mock.calls[0];
      const [weatherUrl, weatherOptions] = fetchMock.mock.calls[1];

      expect((geocodingUrl as URL).searchParams.get('name')).toBe('London');
      expect((geocodingUrl as URL).searchParams.get('count')).toBe('1');
      expect((geocodingUrl as URL).searchParams.get('language')).toBe('en');
      expect((geocodingUrl as URL).searchParams.get('format')).toBe('json');

      expect((weatherUrl as URL).searchParams.get('latitude')).toBe('51.5072');
      expect((weatherUrl as URL).searchParams.get('longitude')).toBe('-0.1276');

      expect(geocodingOptions?.signal).toBe(controller.signal);
      expect(weatherOptions?.signal).toBe(controller.signal);
    });

    it('throws CityNotFoundError when the city is not found', async () => {
      const controller = new AbortController();
      const fetchMock = vi.mocked(fetch);

      fetchMock.mockResolvedValueOnce(createResponse({ results: [] }));

      await expect(fetchLocationByCity('Unknown City', controller.signal)).rejects.toMatchObject({
        name: 'CityNotFoundError',
        message: 'No location found for "Unknown City"',
      });

      expect(fetchMock).toHaveBeenCalledOnce();
    });

    it('throws CityNotFoundError when results are missing', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(createResponse({}));

      const controller = new AbortController();

      await expect(fetchLocationByCity('London', controller.signal)).rejects.toThrow(
        CityNotFoundError,
      );
    });

    it('uses the search query when the response has no city name', async () => {
      vi.mocked(fetch)
        .mockResolvedValueOnce(
          createResponse({
            results: [
              {
                latitude: 51.5072,
                longitude: -0.1276,
              },
            ],
          }),
        )
        .mockResolvedValueOnce(createResponse(mockWeatherResponse));

      const controller = new AbortController();

      const result = await fetchLocationByCity('London', controller.signal);

      expect(result.name).toBe('London');
    });

    it('throws an error when geocoding request fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(createResponse({}, false, 503));

      const controller = new AbortController();

      await expect(fetchLocationByCity('London', controller.signal)).rejects.toThrow(
        'Geocoding request failed with status 503',
      );
    });

    it('throws an error when geocoding response is invalid', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(createResponse({ results: 'London' }));

      const controller = new AbortController();

      await expect(fetchLocationByCity('London', controller.signal)).rejects.toThrow(
        'Unexpected geocoding response',
      );
    });

    it('throws an error when coordinates are invalid', async () => {
      vi.mocked(fetch).mockResolvedValueOnce(
        createResponse({
          results: [
            {
              name: 'London',
              latitude: '51.5072',
              longitude: -0.1276,
            },
          ],
        }),
      );

      const controller = new AbortController();

      await expect(fetchLocationByCity('London', controller.signal)).rejects.toThrow(
        'Unexpected geocoding response',
      );
    });

    it('does not fetch weather when the city is not found', async () => {
      const fetchMock = vi.mocked(fetch);

      fetchMock.mockResolvedValueOnce(createResponse({ results: [] }));

      const controller = new AbortController();

      await expect(fetchLocationByCity('Unknown City', controller.signal)).rejects.toThrow(
        CityNotFoundError,
      );

      expect(fetchMock).toHaveBeenCalledOnce();
    });
  });

  describe('CityNotFoundError', () => {
    it('creates an error with the correct name and message', () => {
      const error = new CityNotFoundError('London');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('CityNotFoundError');
      expect(error.message).toBe('No location found for "London"');
    });
  });
});
