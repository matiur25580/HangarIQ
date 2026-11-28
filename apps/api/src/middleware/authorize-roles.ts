import type { RequestHandler } from 'express';
import type { OrganizationRole } from '../models/membership.model.js';

export const authorizeRoles = (...allowedRoles: OrganizationRole[]): RequestHandler =>
  (req, res, next) => {
    if (!req.tenant) {
      res.status(500).json({ success: false, error: { code: 'TENANT_CONTEXT_MISSING', message: 'Tenant authorization middleware is required' } });
      return;
    }
    if (!allowedRoles.includes(req.tenant.role)) {
      res.status(403).json({ success: false, error: { code: 'INSUFFICIENT_ROLE', message: 'Your organization role cannot perform this action' } });
      return;
    }
    next();
  };
