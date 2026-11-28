import { Schema, model } from 'mongoose';
const aircraftAuditEventSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  actorUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true, maxlength: 100 },
  aircraftId: { type: Schema.Types.ObjectId, ref: 'Aircraft', required: true },
  metadata: { type: Schema.Types.Mixed, default: {} }
}, { timestamps: true, versionKey: false, strict: true });
aircraftAuditEventSchema.index({ organizationId: 1, aircraftId: 1, createdAt: -1 });
export const AircraftAuditEvent = model('AircraftAuditEvent', aircraftAuditEventSchema);
