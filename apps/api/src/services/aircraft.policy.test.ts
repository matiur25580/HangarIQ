import { describe, expect, it } from 'vitest';
import { canTransitionAircraft } from './aircraft.policy.js';
describe('aircraft lifecycle policy', () => {
  it('allows active aircraft to be grounded or placed in maintenance', () => {
    expect(canTransitionAircraft('active', 'grounded')).toBe(true);
    expect(canTransitionAircraft('active', 'in_maintenance')).toBe(true);
  });
  it('does not allow retired aircraft to return to service', () => {
    expect(canTransitionAircraft('retired', 'active')).toBe(false);
    expect(canTransitionAircraft('retired', 'grounded')).toBe(false);
  });
  it('rejects unknown statuses and unsupported transitions', () => {
    expect(canTransitionAircraft('active', 'completed')).toBe(false);
    expect(canTransitionAircraft('unknown', 'active')).toBe(false);
  });
});
