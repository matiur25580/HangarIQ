import { describe, expect, it, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { authorizeRoles } from './authorize-roles.js';

const makeResponse = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn() }) as unknown as Response;

describe('authorizeRoles', () => {
  it('allows an explicitly permitted tenant role', () => {
    const req = { tenant: { organizationId: 'org-a', role: 'owner' } } as unknown as Request;
    const next = vi.fn() as NextFunction;
    authorizeRoles('owner', 'admin')(req, makeResponse(), next);
    expect(next).toHaveBeenCalledOnce();
  });

  it('denies a role outside the permission list', () => {
    const req = { tenant: { organizationId: 'org-a', role: 'viewer' } } as unknown as Request;
    const res = makeResponse();
    const next = vi.fn() as NextFunction;
    authorizeRoles('owner', 'admin')(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('fails closed when tenant context was not established', () => {
    const req = {} as Request;
    const res = makeResponse();
    const next = vi.fn() as NextFunction;
    authorizeRoles('owner')(req, res, next);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(next).not.toHaveBeenCalled();
  });
});
