import { z } from 'zod';
import { AIRCRAFT_CATEGORIES, AIRCRAFT_STATUSES } from '../models/aircraft.model.js';
const flightHoursSchema = z.string().regex(/^\d{1,7}(?:\.\d{1,2})?$/, 'Flight hours must be a non-negative decimal with up to 2 places');
const fields = z.object({
  registrationMark: z.string().trim().toUpperCase().min(2).max(12).regex(/^[A-Z0-9-]+$/),
  serialNumber: z.string().trim().toUpperCase().min(2).max(64).regex(/^[A-Z0-9-]+$/),
  manufacturer: z.string().trim().min(2).max(100),
  model: z.string().trim().min(1).max(100),
  category: z.enum(AIRCRAFT_CATEGORIES),
  manufactureYear: z.number().int().min(1950).max(new Date().getUTCFullYear() + 1),
  baseAirportCode: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,4}$/).optional().nullable(),
  operatorName: z.string().trim().max(140).optional(),
  totalFlightHours: flightHoursSchema.default('0'),
  totalFlightCycles: z.number().int().min(0).max(10_000_000).default(0),
  lastInspectionAt: z.string().datetime({ offset: true }).optional().nullable(),
  nextInspectionDueAt: z.string().datetime({ offset: true }).optional().nullable(),
  notes: z.string().trim().max(1200).optional()
}).strict();
export const createAircraftSchema = fields;
const updateFields = fields.extend({
  totalFlightHours: flightHoursSchema.optional(),
  totalFlightCycles: z.number().int().min(0).max(10_000_000).optional()
});
export const updateAircraftSchema = updateFields.omit({ registrationMark: true, serialNumber: true }).partial().refine(value => Object.keys(value).length > 0, { message: 'At least one editable aircraft field is required.' });
export const aircraftStatusSchema = z.object({
  status: z.enum(AIRCRAFT_STATUSES),
  reason: z.string().trim().min(5).max(500)
}).strict();
export const aircraftListSchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  status: z.enum(AIRCRAFT_STATUSES).optional(),
  category: z.enum(AIRCRAFT_CATEGORIES).optional(),
  sort: z.enum(['registrationMark', 'manufacturer', 'model', 'manufactureYear', 'updatedAt']).default('registrationMark'),
  order: z.enum(['asc', 'desc']).default('asc')
}).strict();
