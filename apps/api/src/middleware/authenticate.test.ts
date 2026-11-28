import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';
import { env } from '../config/env.js';
import { authenticate } from './authenticate.js';

const response = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn() }) as unknown as Response;

describe('authenticate', () => {
  afterEach(() => vi.restoreAllMocks());

  it('rejects a missing bearer token', () => {
    const req = { header: vi.fn().mockReturnValue(undefined) } as unknown as Request;
    const res = response();
    const next = vi.fn() as NextFunction;
    authenticate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects an invalid token', async () => {
    const req = { header: vi.fn().mockReturnValue('Bearer invalid-token') } as unknown as Request;
    const res = response();
    const next = vi.fn() as NextFunction;
    authenticate(req, res, next);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects a suspended account even with a valid token', async () => {
    vi.spyOn(User, 'findById').mockReturnValue({ select: vi.fn().mockResolvedValue({ _id: '507f1f77bcf86cd799439011', status: 'suspended' }) } as never);
    const token = jwt.sign({}, env.JWT_ACCESS_SECRET, { subject: '507f1f77bcf86cd799439011', expiresIn: '1m' });
    const req = { header: vi.fn().mockReturnValue(`Bearer ${token}`) } as unknown as Request;
    const res = response();
    const next = vi.fn() as NextFunction;
    authenticate(req, res, next);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
