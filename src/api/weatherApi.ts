import type { WeatherSnapshot } from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
}

interface ForecastCurrent {
  temperature_2m: number;
  weather_code: number;
}

export interface LocationWeatherResult {
  name: string;
  latitude: number;
  longitude: number;
  weather: WeatherSnapshot;
}

export class CityNotFoundError extends Error {
  constructor(city: string) {
    super(`No location found for "${city}"`);
    this.name = 'CityNotFoundError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readFirstLocation(data: unknown, city: string): GeocodingResult {
  if (!isRecord(data)) {
    throw new TypeError('Unexpected geocoding response');
  }

  const results = data.results;

  if (results === undefined) {
    throw new CityNotFoundError(city);
  }

  if (!Array.isArray(results)) {
    throw new TypeError('Unexpected geocoding response');
  }

  if (results.length === 0) {
    throw new CityNotFoundError(city);
  }

  const first: unknown = results[0];

  if (!isRecord(first)) {
    throw new TypeError('Unexpected geocoding response');
  }

  const { name, latitude, longitude } = first;

  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new TypeError('Unexpected geocoding response');
  }

  return {
    name: typeof name === 'string' ? name : city,
    latitude,
    longitude,
  };
}

function readCurrentWeather(data: unknown): ForecastCurrent {
  if (!isRecord(data)) {
    throw new TypeError('Unexpected weather response');
  }

  const current = data.current;

  if (!isRecord(current)) {
    throw new TypeError('Unexpected weather response');
  }

  const { temperature_2m: temperature, weather_code: code } = current;

  if (
    typeof temperature !== 'number' ||
    typeof code !== 'number' ||
    !Number.isFinite(temperature) ||
    !Number.isFinite(code)
  ) {
    throw new TypeError('Unexpected weather response');
  }

  return { temperature_2m: temperature, weather_code: code };
}

async function geocodeCity(city: string, signal: AbortSignal): Promise<GeocodingResult> {
  const url = new URL(GEOCODING_URL);
  url.searchParams.set('name', city);
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Geocoding request failed with status ${response.status}`);
  }

  const data: unknown = await response.json();

  return readFirstLocation(data, city);
}

async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<ForecastCurrent> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set('temperature_unit', 'celsius');
  url.searchParams.set('timezone', 'auto');

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Weather request failed with status ${response.status}`);
  }

  const data: unknown = await response.json();

  return readCurrentWeather(data);
}

function createWeatherSnapshot(current: ForecastCurrent): WeatherSnapshot {
  return {
    tempC: current.temperature_2m,
    code: current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function fetchWeatherByCoordinates(
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<WeatherSnapshot> {
  const current = await fetchCurrentWeather(latitude, longitude, signal);

  return createWeatherSnapshot(current);
}

export async function fetchLocationByCity(
  query: string,
  signal: AbortSignal,
): Promise<LocationWeatherResult> {
  const location = await geocodeCity(query, signal);
  const weather = await fetchWeatherByCoordinates(location.latitude, location.longitude, signal);

  return {
    ...location,
    weather,
  };
}
