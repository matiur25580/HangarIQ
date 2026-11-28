import { describe, expect, it } from 'vitest';
import { createAircraftSchema, updateAircraftSchema, aircraftStatusSchema } from './aircraft.schemas.js';
const valid = {
  registrationMark: 'VT-ABC', serialNumber: 'SN-2026-001', manufacturer: 'Airbus', model: 'A320neo',
  category: 'commercial', manufactureYear: 2024, baseAirportCode: 'VIDP', operatorName: 'Northstar Air',
  totalFlightHours: '1250.50', totalFlightCycles: 680, notes: 'Synthetic demo aircraft'
};
describe('aircraft registry schemas', () => {
  it('normalizes registration and serial identifiers', () => {
    const parsed = createAircraftSchema.parse({ ...valid, registrationMark: ' vt-abc ', serialNumber: ' sn-2026-001 ' });
    expect(parsed.registrationMark).toBe('VT-ABC');
    expect(parsed.serialNumber).toBe('SN-2026-001');
  });
  it('rejects malformed identifiers and negative flight totals', () => {
    expect(createAircraftSchema.safeParse({ ...valid, registrationMark: 'A/B/C' }).success).toBe(false);
    expect(createAircraftSchema.safeParse({ ...valid, totalFlightHours: '-1.5' }).success).toBe(false);
    expect(createAircraftSchema.safeParse({ ...valid, totalFlightCycles: -1 }).success).toBe(false);
  });
  it('does not allow clients to assign initial lifecycle status', () => {
    expect(createAircraftSchema.safeParse({ ...valid, status: 'retired' }).success).toBe(false);
  });
  it('requires at least one editable field and excludes identifiers from updates', () => {
    expect(updateAircraftSchema.safeParse({}).success).toBe(false);
    expect(updateAircraftSchema.safeParse({ registrationMark: 'VT-NEW' }).success).toBe(false);
    expect(updateAircraftSchema.safeParse({ operatorName: 'Northstar Air' }).success).toBe(true);
  });
  it('requires a reason for a status change', () => {
    expect(aircraftStatusSchema.safeParse({ status: 'grounded' }).success).toBe(false);
    expect(aircraftStatusSchema.safeParse({ status: 'grounded', reason: 'Inspection finding' }).success).toBe(true);
  });
});
