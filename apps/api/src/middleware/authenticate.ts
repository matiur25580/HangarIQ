import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/user.model.js';

export const authenticate: RequestHandler = (req, res, next) => {
  const header = req.header('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    res.status(401).json({ success: false, error: { code: 'AUTHENTICATION_REQUIRED', message: 'Sign in to continue' } });
    return;
  }

  let userId: string;
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
    if (typeof payload === 'string' || !payload.sub) throw new Error('Invalid token subject');
    userId = payload.sub;
  } catch {
    res.status(401).json({ success: false, error: { code: 'INVALID_ACCESS_TOKEN', message: 'Access token is invalid or expired' } });
    return;
  }

  void User.findById(userId).select('_id status').then((user) => {
    if (!user || user.status !== 'active') {
      res.status(401).json({ success: false, error: { code: 'ACCOUNT_UNAVAILABLE', message: 'Account is unavailable' } });
      return;
    }
    req.auth = { userId: String(user._id) };
    next();
  }).catch(next);
};
