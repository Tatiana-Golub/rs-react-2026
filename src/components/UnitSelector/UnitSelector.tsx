import type { Units } from '../../types/weather';
import type { ChangeEvent } from 'react';

interface UnitSelectorProps {
  units: Units;
  onUnitsChange: (units: Units) => void;
}

export function UnitSelector({ units, onUnitsChange }: UnitSelectorProps) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;

    if (value === 'metric' || value === 'imperial') {
      onUnitsChange(value);
    }
  }

  return (
    <div className="weather-unit-selector">
      <label className="weather-unit-selector__label" htmlFor="temperature-units">
        Temperature units
      </label>

      <select
        className="weather-unit-selector__select"
        id="temperature-units"
        value={units}
        onChange={handleChange}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
    </div>
  );
}
