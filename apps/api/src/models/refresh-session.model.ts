import { Schema, model } from 'mongoose';

const refreshSessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  familyId: { type: String, required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  revokedAt: { type: Date, default: null },
  replacedByTokenHash: { type: String, default: null },
}, { timestamps: true });

refreshSessionSchema.index({ familyId: 1, revokedAt: 1 });

export const RefreshSession = model('RefreshSession', refreshSessionSchema);
