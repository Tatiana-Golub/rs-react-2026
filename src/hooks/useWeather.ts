import { useEffect, useRef, useState } from 'react';
import { CityNotFoundError, fetchWeatherByCity } from '../api/weatherApi';
import type { Status, Units, WeatherSnapshot } from '../types/weather';

export interface SearchRequest {
  query: string;
  units: Units;
  attemptId: number;
}

interface UseWeatherResult {
  status: Status;
  weather: WeatherSnapshot | undefined;
  error: string | undefined;
}

interface RequestResult {
  request: SearchRequest;
  status: Extract<Status, 'success' | 'error'>;
  weather?: WeatherSnapshot;
  error?: string;
}

type Outcome =
  | { kind: 'success'; weather: WeatherSnapshot }
  | { kind: 'not-found' }
  | { kind: 'failed' }
  | { kind: 'aborted' };

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

async function fetchOutcome(query: string, signal: AbortSignal): Promise<Outcome> {
  try {
    const weather = await fetchWeatherByCity(query, signal);
    return { kind: 'success', weather };
  } catch (caughtError) {
    if (isAbortError(caughtError)) {
      return { kind: 'aborted' };
    }

    if (caughtError instanceof CityNotFoundError) {
      return { kind: 'not-found' };
    }

    return { kind: 'failed' };
  }
}

function errorMessageFor(outcome: Extract<Outcome, { kind: 'not-found' } | { kind: 'failed' }>) {
  return outcome.kind === 'not-found'
    ? 'No such city was found. Please check the spelling.'
    : 'Unable to load the weather. Please check your connection and try again.';
}

export function useWeather(request: SearchRequest | null): UseWeatherResult {
  const [result, setResult] = useState<RequestResult | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (request === null) {
      return;
    }

    const currentRequest = request;
    const query = currentRequest.query;

    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    const controller = new AbortController();

    async function loadWeather(): Promise<void> {
      const outcome = await fetchOutcome(query, controller.signal);

      if (requestId !== requestIdRef.current || outcome.kind === 'aborted') {
        return;
      }

      if (outcome.kind === 'success') {
        setResult({ request: currentRequest, status: 'success', weather: outcome.weather });
        return;
      }

      setResult({ request: currentRequest, status: 'error', error: errorMessageFor(outcome) });
    }

    void loadWeather();

    return () => {
      controller.abort();
      requestIdRef.current += 1;
    };
  }, [request]);

  if (request === null) {
    return { status: 'idle', weather: undefined, error: undefined };
  }

  if (result === null || result.request.attemptId !== request.attemptId) {
    return { status: 'loading', weather: undefined, error: undefined };
  }

  return { status: result.status, weather: result.weather, error: result.error };
}
