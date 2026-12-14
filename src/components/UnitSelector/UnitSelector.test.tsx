import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { UnitSelector } from './UnitSelector';

describe('UnitSelector', () => {
  it('renders the temperature units label and options', () => {
    render(<UnitSelector units="metric" onUnitsChange={vi.fn()} />);

    expect(screen.getByLabelText('Temperature units')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Metric (°C)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Imperial (°F)' })).toBeInTheDocument();
  });

  it('selects metric units when units prop is metric', () => {
    render(<UnitSelector units="metric" onUnitsChange={vi.fn()} />);

    expect(screen.getByRole('combobox', { name: 'Temperature units' })).toHaveValue('metric');
  });

  it('selects imperial units when units prop is imperial', () => {
    render(<UnitSelector units="imperial" onUnitsChange={vi.fn()} />);

    expect(screen.getByRole('combobox', { name: 'Temperature units' })).toHaveValue('imperial');
  });

  it('calls onUnitsChange with imperial when imperial units are selected', async () => {
    const user = userEvent.setup();
    const onUnitsChange = vi.fn();

    render(<UnitSelector units="metric" onUnitsChange={onUnitsChange} />);

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Temperature units' }),
      'imperial',
    );

    expect(onUnitsChange).toHaveBeenCalledExactlyOnceWith('imperial');
  });

  it('calls onUnitsChange with metric when metric units are selected', async () => {
    const user = userEvent.setup();
    const onUnitsChange = vi.fn();

    render(<UnitSelector units="imperial" onUnitsChange={onUnitsChange} />);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Temperature units' }), 'metric');

    expect(onUnitsChange).toHaveBeenCalledExactlyOnceWith('metric');
  });
});
