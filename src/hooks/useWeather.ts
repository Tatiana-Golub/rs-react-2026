import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { CityNotFoundError, fetchLocationByCity } from '../api/weatherApi';
import type { LocationWeatherResult } from '../api/weatherApi';
import type { Units } from '../types/weather';

export interface SearchRequest {
  query: string;
  units: Units;
  attemptId: number;
}

type Outcome =
  | { kind: 'success'; location: LocationWeatherResult }
  | { kind: 'not-found' }
  | { kind: 'failed' }
  | { kind: 'aborted' };

type RequestResult =
  | {
      status: 'success';
      request: SearchRequest;
      location: LocationWeatherResult;
    }
  | {
      status: 'error';
      request: SearchRequest;
      error: string;
    };

export type UseWeatherResult =
  | {
      status: 'idle' | 'loading';
      location: undefined;
      error: undefined;
    }
  | {
      status: 'success';
      location: LocationWeatherResult;
      error: undefined;
    }
  | {
      status: 'error';
      location: undefined;
      error: string;
    };

async function loadWeather(request: SearchRequest, signal: AbortSignal): Promise<Outcome> {
  try {
    const location = await fetchLocationByCity(request.query, signal);

    return { kind: 'success', location };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { kind: 'aborted' };
    }

    if (error instanceof CityNotFoundError) {
      return { kind: 'not-found' };
    }

    return { kind: 'failed' };
  }
}

function getErrorMessage(kind: 'not-found' | 'failed'): string {
  if (kind === 'not-found') {
    return 'No such city was found. Please check the spelling.';
  }

  return 'Unable to load the weather. Please check your connection and try again.';
}

function useWeatherRequest(
  request: SearchRequest | null,
  setResult: Dispatch<SetStateAction<RequestResult | null>>,
): void {
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (!request) {
      return;
    }

    const controller = new AbortController();
    const requestId = ++requestIdRef.current;

    void loadWeather(request, controller.signal).then((outcome) => {
      if (requestId !== requestIdRef.current || outcome.kind === 'aborted') {
        return;
      }

      if (outcome.kind === 'success') {
        setResult({
          status: 'success',
          request,
          location: outcome.location,
        });
        return;
      }

      setResult({
        status: 'error',
        request,
        error: getErrorMessage(outcome.kind),
      });
    });

    return () => {
      controller.abort();
      requestIdRef.current += 1;
    };
  }, [request, setResult]);
}

function getWeatherResult(
  request: SearchRequest | null,
  result: RequestResult | null,
): UseWeatherResult {
  if (!request) {
    return {
      status: 'idle',
      location: undefined,
      error: undefined,
    };
  }

  if (!result || result.request.attemptId !== request.attemptId) {
    return {
      status: 'loading',
      location: undefined,
      error: undefined,
    };
  }

  if (result.status === 'success') {
    return {
      status: 'success',
      location: result.location,
      error: undefined,
    };
  }

  return {
    status: 'error',
    location: undefined,
    error: result.error,
  };
}

export function useWeather(request: SearchRequest | null): UseWeatherResult {
  const [result, setResult] = useState<RequestResult | null>(null);

  useWeatherRequest(request, setResult);

  return getWeatherResult(request, result);
}
