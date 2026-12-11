import { useState } from 'react';
import type { Units } from './types/weather';
import { SearchForm } from './components/SearchForm/SearchForm';
import './App.css';

export function App() {
  const [units, setUnits] = useState<Units>('metric');

  function handleSearch(city: string, selectedUnits: Units) {
    console.log('Search:', city, selectedUnits);
  }

  return (
    <main className="weather-dashboard">
      <h1 className="weather-dashboard__title">Weather Dashboard</h1>

      <section className="weather-dashboard__search" aria-label="Weather search">
        <SearchForm units={units} onUnitsChange={setUnits} onSearch={handleSearch} />
      </section>

      <section className="weather-dashboard__results" aria-label="Weather results">
        <h2 className="weather-dashboard__subtitle">Weather results</h2>
        {/* Current weather and saved locations will appear here. */}
      </section>
    </main>
  );
}
