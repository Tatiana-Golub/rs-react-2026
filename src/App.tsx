import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { WeatherDashboard } from './WeatherDashboard/WeatherDashboard';
import './App.css';

export function App() {
  const [resetKey, setResetKey] = useState(0);

  function handleRetry() {
    setResetKey((currentKey) => currentKey + 1);
  }

  return (
    <ErrorBoundary key={resetKey} onRetry={handleRetry}>
      <WeatherDashboard />
    </ErrorBoundary>
  );
}
