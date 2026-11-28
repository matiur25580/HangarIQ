import mongoose from 'mongoose';
import type { RequestHandler } from 'express';
import { Membership, type OrganizationRole } from '../models/membership.model.js';
import { Organization } from '../models/organization.model.js';

export const requireTenant: RequestHandler = async (req, res, next) => {
  try {
    if (!req.auth?.userId) {
      res.status(401).json({ success: false, error: { code: 'AUTHENTICATION_REQUIRED', message: 'Sign in to continue' } });
      return;
    }

    const organizationId = req.header('x-organization-id');
    if (!organizationId || !mongoose.isValidObjectId(organizationId)) {
      res.status(400).json({ success: false, error: { code: 'ORGANIZATION_CONTEXT_REQUIRED', message: 'Provide a valid X-Organization-Id header' } });
      return;
    }

    const [membership, organization] = await Promise.all([
      Membership.findOne({ organizationId, userId: req.auth.userId, status: 'active' }).lean(),
      Organization.exists({ _id: organizationId, status: 'active' }),
    ]);

    if (!membership || !organization) {
      res.status(403).json({ success: false, error: { code: 'ORGANIZATION_ACCESS_DENIED', message: 'You are not an active member of this organization' } });
      return;
    }

    req.tenant = { organizationId: String(membership.organizationId), role: membership.role as OrganizationRole };
    next();
  } catch (error) {
    next(error);
  }
};
