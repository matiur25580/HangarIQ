import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { requireTenant } from '../middleware/require-tenant.js';
import { authorizeRoles } from '../middleware/authorize-roles.js';
import { Aircraft, AIRCRAFT_STATUSES } from '../models/aircraft.model.js';
import { AircraftAuditEvent } from '../models/aircraft-audit-event.model.js';
import { createAircraftSchema, updateAircraftSchema, aircraftStatusSchema, aircraftListSchema } from './aircraft.schemas.js';
import { canTransitionAircraft, isNonDecreasingUtilization } from '../services/aircraft.policy.js';
import { asyncHandler } from '../utils/async-handler.js';

export const aircraftRouter = Router();
aircraftRouter.use(authenticate, requireTenant);
const writeRoles = ['owner', 'admin', 'maintenance_manager'] as const;
const duplicate = (error: unknown) => typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
const validId = (id: string) => mongoose.isValidObjectId(id);
const audit = (organizationId: string, actorUserId: string, aircraftId: string, action: string, metadata: Record<string, unknown> = {}) =>
  AircraftAuditEvent.create({ organizationId, actorUserId, aircraftId, action, metadata });

aircraftRouter.get('/summary', asyncHandler(async (req, res) => {
  const rows = await Aircraft.aggregate([
    { $match: { organizationId: new mongoose.Types.ObjectId(req.tenant!.organizationId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  const counts = Object.fromEntries(AIRCRAFT_STATUSES.map(status => [status, 0]));
  for (const row of rows) counts[row._id] = row.count;
  res.status(200).json({ success: true, data: { total: rows.reduce((sum, row) => sum + row.count, 0), byStatus: counts } });
}));

aircraftRouter.get('/', asyncHandler(async (req, res) => {
  const parsed = aircraftListSchema.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Aircraft filters are invalid.', details: parsed.error.flatten().fieldErrors } }); return; }
  const { page, limit, search, status, category, sort, order } = parsed.data;
  const filter: Record<string, unknown> = { organizationId: req.tenant!.organizationId };
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ['registrationMark', 'serialNumber', 'manufacturer', 'model'].map(field => ({ [field]: { $regex: escaped, $options: 'i' } }));
  }
  const [aircraft, total] = await Promise.all([
    Aircraft.find(filter).sort({ [sort]: order === 'asc' ? 1 : -1, _id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Aircraft.countDocuments(filter)
  ]);
  res.status(200).json({ success: true, data: { aircraft, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}));

aircraftRouter.post('/', authorizeRoles(...writeRoles), asyncHandler(async (req, res) => {
  const parsed = createAircraftSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Aircraft details are invalid.', details: parsed.error.flatten().fieldErrors } }); return; }
  const organizationId = req.tenant!.organizationId;
  try {
    const aircraft = await Aircraft.create({
      ...parsed.data,
      organizationId,
      totalFlightHours: mongoose.Types.Decimal128.fromString(parsed.data.totalFlightHours),
      lastInspectionAt: parsed.data.lastInspectionAt ? new Date(parsed.data.lastInspectionAt) : null,
      nextInspectionDueAt: parsed.data.nextInspectionDueAt ? new Date(parsed.data.nextInspectionDueAt) : null,
      status: 'active',
      statusHistory: [{ from: null, to: 'active', actorUserId: req.auth!.userId, reason: 'Aircraft registered', at: new Date() }],
      createdBy: req.auth!.userId, updatedBy: req.auth!.userId
    });
    await audit(organizationId, req.auth!.userId, String(aircraft._id), 'aircraft.created', { registrationMark: aircraft.registrationMark, serialNumber: aircraft.serialNumber });
    res.status(201).json({ success: true, data: { aircraft } });
  } catch (error) {
    if (duplicate(error)) { res.status(409).json({ success: false, error: { code: 'AIRCRAFT_IDENTIFIER_CONFLICT', message: 'Registration mark or serial number is already registered in this organization.' } }); return; }
    throw error;
  }
}));

aircraftRouter.get('/:aircraftId', asyncHandler(async (req, res) => {
  const aircraftId = String(req.params.aircraftId ?? '');
  if (!validId(aircraftId)) { res.status(400).json({ success: false, error: { code: 'INVALID_AIRCRAFT_ID', message: 'Aircraft identifier is invalid.' } }); return; }
  const aircraft = await Aircraft.findOne({ _id: aircraftId, organizationId: req.tenant!.organizationId }).lean();
  if (!aircraft) { res.status(404).json({ success: false, error: { code: 'AIRCRAFT_NOT_FOUND', message: 'Aircraft was not found.' } }); return; }
  res.status(200).json({ success: true, data: { aircraft } });
}));

aircraftRouter.patch('/:aircraftId', authorizeRoles(...writeRoles), asyncHandler(async (req, res) => {
  const aircraftId = String(req.params.aircraftId ?? '');
  if (!validId(aircraftId)) { res.status(400).json({ success: false, error: { code: 'INVALID_AIRCRAFT_ID', message: 'Aircraft identifier is invalid.' } }); return; }
  const parsed = updateAircraftSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Aircraft update is invalid.', details: parsed.error.flatten().fieldErrors } }); return; }
  const aircraft = await Aircraft.findOne({ _id: aircraftId, organizationId: req.tenant!.organizationId });
  if (!aircraft) { res.status(404).json({ success: false, error: { code: 'AIRCRAFT_NOT_FOUND', message: 'Aircraft was not found.' } }); return; }
  if (aircraft.status === 'retired') { res.status(409).json({ success: false, error: { code: 'AIRCRAFT_RETIRED', message: 'Retired aircraft records are read-only.' } }); return; }
  const previousHours = aircraft.totalFlightHours?.toString() ?? '0';
  const nextHours = parsed.data.totalFlightHours ?? previousHours;
  const nextCycles = parsed.data.totalFlightCycles ?? aircraft.totalFlightCycles;
  if (!isNonDecreasingUtilization(previousHours, nextHours, aircraft.totalFlightCycles, nextCycles)) {
    res.status(409).json({ success: false, error: { code: 'UTILIZATION_CANNOT_DECREASE', message: 'Flight hours and cycles cannot decrease without a dedicated correction workflow.' } }); return;
  }
  const update: Record<string, unknown> = { ...parsed.data, updatedBy: req.auth!.userId };
  if (parsed.data.totalFlightHours !== undefined) update.totalFlightHours = mongoose.Types.Decimal128.fromString(parsed.data.totalFlightHours);
  if (parsed.data.lastInspectionAt !== undefined) update.lastInspectionAt = parsed.data.lastInspectionAt ? new Date(parsed.data.lastInspectionAt) : null;
  if (parsed.data.nextInspectionDueAt !== undefined) update.nextInspectionDueAt = parsed.data.nextInspectionDueAt ? new Date(parsed.data.nextInspectionDueAt) : null;
  Object.assign(aircraft, update);
  await aircraft.save();
  await audit(req.tenant!.organizationId, req.auth!.userId, String(aircraft._id), 'aircraft.updated', { changedFields: Object.keys(parsed.data) });
  res.status(200).json({ success: true, data: { aircraft } });
}));

aircraftRouter.patch('/:aircraftId/status', authorizeRoles(...writeRoles), asyncHandler(async (req, res) => {
  const aircraftId = String(req.params.aircraftId ?? '');
  if (!validId(aircraftId)) { res.status(400).json({ success: false, error: { code: 'INVALID_AIRCRAFT_ID', message: 'Aircraft identifier is invalid.' } }); return; }
  const parsed = aircraftStatusSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'A target status and reason are required.' } }); return; }
  const aircraft = await Aircraft.findOne({ _id: aircraftId, organizationId: req.tenant!.organizationId });
  if (!aircraft) { res.status(404).json({ success: false, error: { code: 'AIRCRAFT_NOT_FOUND', message: 'Aircraft was not found.' } }); return; }
  if (!canTransitionAircraft(aircraft.status, parsed.data.status)) { res.status(409).json({ success: false, error: { code: 'INVALID_AIRCRAFT_TRANSITION', message: 'This aircraft status transition is not permitted.' } }); return; }
  const updated = await Aircraft.findOneAndUpdate(
    { _id: aircraft._id, organizationId: req.tenant!.organizationId, status: aircraft.status },
    { $set: { status: parsed.data.status, updatedBy: req.auth!.userId }, $push: { statusHistory: { from: aircraft.status, to: parsed.data.status, actorUserId: req.auth!.userId, reason: parsed.data.reason, at: new Date() } } },
    { new: true, runValidators: true }
  );
  if (!updated) { res.status(409).json({ success: false, error: { code: 'AIRCRAFT_STATE_CHANGED', message: 'Aircraft status changed by another operator. Refresh and try again.' } }); return; }
  await audit(req.tenant!.organizationId, req.auth!.userId, String(aircraft._id), 'aircraft.status_changed', { from: aircraft.status, to: parsed.data.status, reason: parsed.data.reason });
  res.status(200).json({ success: true, data: { aircraft: updated } });
}));
