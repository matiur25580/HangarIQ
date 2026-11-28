import type { OrganizationRole } from '../models/membership.model.js';

declare global {
  namespace Express {
    interface Request {
      auth?: { userId: string };
      tenant?: { organizationId: string; role: OrganizationRole };
    }
  }
}

export {};
