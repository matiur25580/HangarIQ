import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorize-roles.js';
import { requireTenant } from '../middleware/require-tenant.js';
import { Membership } from '../models/membership.model.js';
import { Organization } from '../models/organization.model.js';
import { User } from '../models/user.model.js';
import { asyncHandler } from '../utils/async-handler.js';
import { toSlug } from '../utils/slug.js';

export const organizationRouter = Router();
organizationRouter.use(authenticate);

const createOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(120),
});

organizationRouter.post('/', asyncHandler(async (req, res) => {
  const parsed = createOrganizationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Organization name is invalid', details: parsed.error.flatten().fieldErrors } });
    return;
  }

  const baseSlug = toSlug(parsed.data.name) || 'organization';
  const organization = await Organization.create({
    name: parsed.data.name,
    slug: `${baseSlug}-${randomUUID().slice(0, 8)}`,
    createdBy: req.auth!.userId,
  });

  try {
    await Membership.create({
      organizationId: organization._id,
      userId: req.auth!.userId,
      role: 'owner',
      status: 'active',
    });
  } catch (error) {
    await Organization.deleteOne({ _id: organization._id });
    throw error;
  }

  res.status(201).json({ success: true, data: { organization, membership: { role: 'owner' } } });
}));

organizationRouter.get('/', asyncHandler(async (req, res) => {
  const memberships = await Membership.find({ userId: req.auth!.userId, status: 'active' })
    .populate({ path: 'organizationId', match: { status: 'active' } })
    .lean();
  const organizations = memberships
    .filter((membership) => membership.organizationId)
    .map((membership) => ({ organization: membership.organizationId, role: membership.role }));
  res.status(200).json({ success: true, data: { organizations } });
}));

organizationRouter.get('/current', requireTenant, asyncHandler(async (req, res) => {
  const organization = await Organization.findOne({ _id: req.tenant!.organizationId, status: 'active' }).lean();
  if (!organization) {
    res.status(404).json({ success: false, error: { code: 'ORGANIZATION_NOT_FOUND', message: 'Organization was not found' } });
    return;
  }
  res.status(200).json({ success: true, data: { organization, role: req.tenant!.role } });
}));

organizationRouter.get('/current/members', requireTenant, authorizeRoles('owner', 'admin'), asyncHandler(async (req, res) => {
  const memberships = await Membership.find({ organizationId: req.tenant!.organizationId, status: 'active' })
    .select('userId role createdAt')
    .populate({ path: 'userId', model: User, select: 'name email status' })
    .lean();
  res.status(200).json({ success: true, data: { members: memberships } });
}));
