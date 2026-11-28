import { describe, expect, it } from 'vitest';
import { canTransitionAircraft, isNonDecreasingUtilization } from './aircraft.policy.js';
describe('aircraft lifecycle policy', () => {
  it('allows active aircraft to be grounded or placed in maintenance', () => {
    expect(canTransitionAircraft('active', 'grounded')).toBe(true);
    expect(canTransitionAircraft('active', 'in_maintenance')).toBe(true);
  });
  it('does not allow retired aircraft to return to service', () => {
    expect(canTransitionAircraft('retired', 'active')).toBe(false);
    expect(canTransitionAircraft('retired', 'grounded')).toBe(false);
  });
  it('prevents accidental decreases in recorded flight hours and cycles', () => {
    expect(isNonDecreasingUtilization('120.50', '120.75', 100, 101)).toBe(true);
    expect(isNonDecreasingUtilization('120.50', '120.49', 100, 101)).toBe(false);
    expect(isNonDecreasingUtilization('120.50', '120.75', 100, 99)).toBe(false);
  });
  it('rejects unknown statuses and unsupported transitions', () => {
    expect(canTransitionAircraft('active', 'completed')).toBe(false);
    expect(canTransitionAircraft('unknown', 'active')).toBe(false);
  });
});
