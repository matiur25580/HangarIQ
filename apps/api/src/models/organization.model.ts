import { Schema, model } from 'mongoose';

const organizationSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  slug: { type: String, required: true, lowercase: true, trim: true, unique: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['active', 'suspended'], default: 'active', required: true },
}, { timestamps: true });

export const Organization = model('Organization', organizationSchema);
