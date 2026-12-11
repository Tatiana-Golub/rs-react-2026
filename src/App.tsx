import { useRef, useState } from 'react';
import { CurrentWeather } from './components/CurrentWeather/CurrentWeather';
import { SearchForm } from './components/SearchForm/SearchForm';
import { useWeather } from './hooks/useWeather';
import type { SearchRequest } from './hooks/useWeather';
import type { Units } from './types/weather';
import './App.css';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const attemptIdRef = useRef(0);

  const { status, weather, error } = useWeather(request);

  function handleSearch(city: string, selectedUnits: Units) {
    attemptIdRef.current += 1;

    setRequest({
      query: city,
      units: selectedUnits,
      attemptId: attemptIdRef.current,
    });
  }

  return (
    <main className="weather-dashboard">
      <h1 className="weather-dashboard__title">Weather Dashboard</h1>

      <section className="weather-dashboard__search" aria-label="Weather search">
        <SearchForm units={units} onUnitsChange={setUnits} onSearch={handleSearch} />
      </section>

      <section className="weather-dashboard__results" aria-label="Weather results">
        <h2 className="weather-dashboard__subtitle">Weather results</h2>

        {request === null && <p>Search for a city to see the current weather.</p>}

        {request !== null && status === 'loading' && <output>Loading weather...</output>}

        {request !== null && status === 'error' && <p role="alert">{error}</p>}

        {request !== null && status === 'success' && weather && (
          <CurrentWeather city={request.query} units={request.units} weather={weather} />
        )}
      </section>
    </main>
  );
}
