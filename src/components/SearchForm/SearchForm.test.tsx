import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Units } from '../../types/weather';
import { SearchForm } from './SearchForm';

vi.mock('../UnitSelector/UnitSelector', () => ({
  UnitSelector: ({
    units,
    onUnitsChange,
  }: {
    units: Units;
    onUnitsChange: (units: Units) => void;
  }) => (
    <label>
      Units
      <select
        aria-label="Units"
        value={units}
        onChange={(event) => onUnitsChange(event.target.value as Units)}
      >
        <option value="metric">Metric</option>
        <option value="imperial">Imperial</option>
      </select>
    </label>
  ),
}));

describe('SearchForm', () => {
  it('renders the city input and search button', () => {
    render(<SearchForm units="metric" onUnitsChange={vi.fn()} onSearch={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: 'City' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('calls onSearch with the entered city and selected units', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchForm units="imperial" onUnitsChange={vi.fn()} onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox', { name: 'City' }), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('London', 'imperial');
  });

  it('trims whitespace from the city name before searching', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchForm units="metric" onUnitsChange={vi.fn()} onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox', { name: 'City' }), '  London  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('London', 'metric');
  });

  it('does not search when the city input is empty', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchForm units="metric" onUnitsChange={vi.fn()} onSearch={onSearch} />);

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('does not search when the city input contains only whitespace', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchForm units="metric" onUnitsChange={vi.fn()} onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox', { name: 'City' }), '   ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('calls onUnitsChange when the selected units change', async () => {
    const user = userEvent.setup();
    const onUnitsChange = vi.fn();

    render(<SearchForm units="metric" onUnitsChange={onUnitsChange} onSearch={vi.fn()} />);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'imperial');

    expect(onUnitsChange).toHaveBeenCalledExactlyOnceWith('imperial');
  });
});
