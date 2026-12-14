import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { LocationWeatherResult } from '../../api/weatherApi';
import type { SearchRequest, UseWeatherResult } from '../../hooks/useWeather';
import { WeatherSearchFeedback } from './WeatherSearchFeedback';

const location: LocationWeatherResult = {
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  weather: {
    tempC: 18,
    code: 3,
    fetchedAt: 1797156000000,
  },
};

const request: SearchRequest = {
  query: 'London',
  units: 'metric',
  attemptId: 1,
};

describe('WeatherSearchFeedback', () => {
  it('renders loading feedback', () => {
    const weather: UseWeatherResult = {
      status: 'loading',
      location: undefined,
      error: undefined,
    };

    render(
      <WeatherSearchFeedback
        weather={weather}
        request={request}
        alreadySaved={false}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByText('Searching for weather...')).toBeInTheDocument();
  });

  it('renders an error message', () => {
    const weather: UseWeatherResult = {
      status: 'error',
      location: undefined,
      error: 'City not found',
    };

    render(
      <WeatherSearchFeedback
        weather={weather}
        request={request}
        alreadySaved={false}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('City not found');
  });

  it('renders the weather result after a successful search', () => {
    const weather: UseWeatherResult = {
      status: 'success',
      location,
      error: undefined,
    };

    render(
      <WeatherSearchFeedback
        weather={weather}
        request={request}
        alreadySaved={false}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('18 °C')).toBeInTheDocument();
  });

  it('uses the units from the search request', () => {
    const weather: UseWeatherResult = {
      status: 'success',
      location,
      error: undefined,
    };

    const imperialRequest: SearchRequest = {
      ...request,
      units: 'imperial',
    };

    render(
      <WeatherSearchFeedback
        weather={weather}
        request={imperialRequest}
        alreadySaved={false}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByText('64 °F')).toBeInTheDocument();
  });

  it('passes the save callback to the weather result', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const weather: UseWeatherResult = {
      status: 'success',
      location,
      error: undefined,
    };

    render(
      <WeatherSearchFeedback
        weather={weather}
        request={request}
        alreadySaved={false}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Save location' }));

    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when the search is idle', () => {
    const weather: UseWeatherResult = {
      status: 'idle',
      location: undefined,
      error: undefined,
    };

    const { container } = render(
      <WeatherSearchFeedback
        weather={weather}
        request={null}
        alreadySaved={false}
        onSave={vi.fn()}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when the search succeeds but request is null', () => {
    const weather: UseWeatherResult = {
      status: 'success',
      location,
      error: undefined,
    };

    const { container } = render(
      <WeatherSearchFeedback
        weather={weather}
        request={null}
        alreadySaved={false}
        onSave={vi.fn()}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
