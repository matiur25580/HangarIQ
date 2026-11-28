import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { Membership } from '../models/membership.model.js';
import { Organization } from '../models/organization.model.js';
import { requireTenant } from './require-tenant.js';

const makeResponse = () => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as unknown as Response;
  return res;
};

describe('requireTenant', () => {
  afterEach(() => vi.restoreAllMocks());

  it('rejects requests without a verified user', async () => {
    const req = { header: vi.fn().mockReturnValue('507f1f77bcf86cd799439011') } as unknown as Request;
    const res = makeResponse();
    const next = vi.fn() as NextFunction;

    await requireTenant(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects a missing tenant selector before querying membership', async () => {
    const lookup = vi.spyOn(Membership, 'findOne');
    const req = { auth: { userId: '507f1f77bcf86cd799439012' }, header: vi.fn().mockReturnValue(undefined) } as unknown as Request;
    const res = makeResponse();
    const next = vi.fn() as NextFunction;
    await requireTenant(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(lookup).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects a user who is not a member of the selected tenant', async () => {
    vi.spyOn(Membership, 'findOne').mockReturnValue({ lean: vi.fn().mockResolvedValue(null) } as never);
    vi.spyOn(Organization, 'exists').mockResolvedValue(true as never);
    const req = {
      auth: { userId: '507f1f77bcf86cd799439012' },
      header: vi.fn().mockReturnValue('507f1f77bcf86cd799439011'),
    } as unknown as Request;
    const res = makeResponse();
    const next = vi.fn() as NextFunction;

    await requireTenant(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches the role only after membership verification', async () => {
    vi.spyOn(Organization, 'exists').mockResolvedValue(true as never);
    vi.spyOn(Membership, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        organizationId: '507f1f77bcf86cd799439011',
        role: 'technician',
      }),
    } as never);
    const req = {
      auth: { userId: '507f1f77bcf86cd799439012' },
      header: vi.fn().mockReturnValue('507f1f77bcf86cd799439011'),
    } as unknown as Request;
    const res = makeResponse();
    const next = vi.fn() as NextFunction;

    await requireTenant(req, res, next);

    expect(req.tenant).toEqual({ organizationId: '507f1f77bcf86cd799439011', role: 'technician' });
    expect(next).toHaveBeenCalledOnce();
  });
});
