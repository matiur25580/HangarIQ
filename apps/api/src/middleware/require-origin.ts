import type { RequestHandler } from 'express';
import { env } from '../config/env.js';

export const requireTrustedOrigin: RequestHandler = (req, res, next) => {
  const origin = req.header('origin');
  if (origin && origin !== env.CORS_ORIGIN) {
    res.status(403).json({ success: false, error: { code: 'UNTRUSTED_ORIGIN', message: 'Request origin is not allowed' } });
    return;
  }
  next();
};
