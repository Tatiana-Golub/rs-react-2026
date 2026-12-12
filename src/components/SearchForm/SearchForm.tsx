import { useState } from 'react';
import type { SubmitEvent } from 'react';
import type { Units } from '../../types/weather';
import { UnitSelector } from '../UnitSelector/UnitSelector';
import './SearchForm.css';

interface SearchFormProps {
  units: Units;
  onUnitsChange: (units: Units) => void;
  onSearch: (city: string, units: Units) => void;
}

export function SearchForm({ units, onUnitsChange, onSearch }: SearchFormProps) {
  const [city, setCity] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedCity = city.trim();

    if (!trimmedCity) {
      return;
    }

    onSearch(trimmedCity, units);
  }

  return (
    <form className="weather-search-form" onSubmit={handleSubmit}>
      <div className="weather-search-form__field">
        <label className="weather-search-form__label" htmlFor="city">
          City
        </label>

        <input
          className="weather-search-form__input"
          id="city"
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Enter city name"
        />
      </div>

      <UnitSelector units={units} onUnitsChange={onUnitsChange} />

      <button className="weather-search-form__button" type="submit">
        Search
      </button>
    </form>
  );
}
