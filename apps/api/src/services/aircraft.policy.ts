import type { AircraftStatus } from './aircraft.types.js';
export const AIRCRAFT_TRANSITIONS: Record<AircraftStatus, readonly AircraftStatus[]> = {
  active: ['grounded', 'in_maintenance', 'retired'],
  grounded: ['active', 'in_maintenance', 'retired'],
  in_maintenance: ['active', 'grounded', 'retired'],
  retired: []
};
export function canTransitionAircraft(from: string, to: string): boolean {
  return from in AIRCRAFT_TRANSITIONS && AIRCRAFT_TRANSITIONS[from as AircraftStatus].includes(to as AircraftStatus);
}
