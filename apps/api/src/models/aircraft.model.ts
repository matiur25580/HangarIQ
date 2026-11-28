import { Schema, model } from 'mongoose';
export const AIRCRAFT_CATEGORIES = ['commercial', 'cargo', 'business', 'training', 'helicopter', 'other'] as const;
export const AIRCRAFT_STATUSES = ['active', 'grounded', 'in_maintenance', 'retired'] as const;
const statusHistorySchema = new Schema({
  from: { type: String, enum: [...AIRCRAFT_STATUSES, null], default: null },
  to: { type: String, enum: AIRCRAFT_STATUSES, required: true },
  actorUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, trim: true, maxlength: 500, default: '' },
  at: { type: Date, required: true, default: Date.now }
}, { _id: false });
const aircraftSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, immutable: true },
  registrationMark: { type: String, required: true, uppercase: true, trim: true, minlength: 2, maxlength: 12 },
  serialNumber: { type: String, required: true, uppercase: true, trim: true, minlength: 2, maxlength: 64 },
  manufacturer: { type: String, required: true, trim: true, maxlength: 100 },
  model: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, enum: AIRCRAFT_CATEGORIES, required: true },
  manufactureYear: { type: Number, required: true, min: 1950, max: 2100 },
  baseAirportCode: { type: String, uppercase: true, trim: true, maxlength: 4, default: null },
  operatorName: { type: String, trim: true, maxlength: 140, default: '' },
  totalFlightHours: { type: Schema.Types.Decimal128, required: true, default: '0' },
  totalFlightCycles: { type: Number, required: true, min: 0, default: 0 },
  lastInspectionAt: { type: Date, default: null },
  nextInspectionDueAt: { type: Date, default: null },
  status: { type: String, enum: AIRCRAFT_STATUSES, required: true, default: 'active', index: true },
  statusHistory: { type: [statusHistorySchema], default: [] },
  notes: { type: String, trim: true, maxlength: 1200, default: '' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true, versionKey: true });
aircraftSchema.index({ organizationId: 1, registrationMark: 1 }, { unique: true });
aircraftSchema.index({ organizationId: 1, serialNumber: 1 }, { unique: true });
aircraftSchema.index({ organizationId: 1, status: 1, category: 1 });
aircraftSchema.index({ organizationId: 1, updatedAt: -1 });
export const Aircraft = model('Aircraft', aircraftSchema);
