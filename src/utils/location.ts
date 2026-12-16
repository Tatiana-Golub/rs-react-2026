import type { Units } from '../types/weather';

export interface LocationIdentity {
  latitude: number;
  longitude: number;
  units: Units;
}

export function isSameLocation(first: LocationIdentity, second: LocationIdentity): boolean {
  return (
    first.latitude === second.latitude &&
    first.longitude === second.longitude &&
    first.units === second.units
  );
}

export function createLocationId(location: LocationIdentity): string {
  return `${location.latitude}:${location.longitude}:${location.units}`;
}
