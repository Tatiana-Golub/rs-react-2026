import { useRef, useState } from 'react';
import { SavedLocationsList } from '../components/SavedLocationsList/SavedLocationsList';
import { SearchForm } from '../components/SearchForm/SearchForm';
import { WeatherSearchFeedback } from '../components/WeatherSearchFeedback/WeatherSearchFeedback';
import { useSavedLocations } from '../hooks/useSavedLocations';
import { useWeather } from '../hooks/useWeather';
import type { SearchRequest } from '../hooks/useWeather';
import type { SavedLocation, Units } from '../types/weather';
import { isSameLocation } from '../utils/location';
import { ErrorTest } from '../components/ErrorTest/ErrorTest';

function isLocationAlreadySaved(
  locations: SavedLocation[],
  latitude: number,
  longitude: number,
  units: Units,
): boolean {
  return locations.some((savedLocation) =>
    isSameLocation(savedLocation, { latitude, longitude, units }),
  );
}

export function WeatherDashboard() {
  const [units, setUnits] = useState<Units>('metric');
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const attemptIdRef = useRef(0);
  const { locations, dispatch, addLocation } = useSavedLocations();
  const weather = useWeather(request);

  function handleSearch(query: string, selectedUnits: Units) {
    attemptIdRef.current += 1;
    setRequest({
      query,
      units: selectedUnits,
      attemptId: attemptIdRef.current,
    });
  }

  function handleSave() {
    if (weather.status === 'success' && request) {
      addLocation(weather.location, request.units);
    }
  }
  const alreadySaved =
    weather.status === 'success' && request
      ? isLocationAlreadySaved(
          locations,
          weather.location.latitude,
          weather.location.longitude,
          request.units,
        )
      : false;

  return (
    <main className="weather-dashboard">
      <h1 className="weather-dashboard__title">Weather Dashboard</h1>
      <section className="weather-dashboard__search" aria-label="Weather search">
        <SearchForm units={units} onUnitsChange={setUnits} onSearch={handleSearch} />
        <WeatherSearchFeedback
          weather={weather}
          request={request}
          alreadySaved={alreadySaved}
          onSave={handleSave}
        />
      </section>
      <SavedLocationsList locations={locations} dispatch={dispatch} />
      <div className="error-test">
        <ErrorTest />
      </div>
    </main>
  );
}
