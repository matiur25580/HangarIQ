import { Schema, model } from 'mongoose';

export const ORGANIZATION_ROLES = ['owner', 'admin', 'maintenance_manager', 'technician', 'viewer'] as const;
export type OrganizationRole = typeof ORGANIZATION_ROLES[number];

const membershipSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ORGANIZATION_ROLES, required: true },
  status: { type: String, enum: ['active', 'suspended'], default: 'active', required: true },
}, { timestamps: true });

membershipSchema.index({ organizationId: 1, userId: 1 }, { unique: true });
membershipSchema.index({ userId: 1, status: 1 });

export const Membership = model('Membership', membershipSchema);
