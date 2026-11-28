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

function flightHoursHundredths(value: string): bigint {
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole || '0') * 100n + BigInt(fraction.padEnd(2, '0').slice(0, 2));
}
export function isNonDecreasingUtilization(previousHours: string, nextHours: string, previousCycles: number, nextCycles: number): boolean {
  return flightHoursHundredths(nextHours) >= flightHoursHundredths(previousHours) && nextCycles >= previousCycles;
}
