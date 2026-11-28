import { Schema, model } from 'mongoose';

const refreshTokenFamilySchema = new Schema({
  familyId: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  currentTokenHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  revokedAt: { type: Date, default: null },
}, { timestamps: true });

export const RefreshTokenFamily = model('RefreshTokenFamily', refreshTokenFamilySchema);
