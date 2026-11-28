import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';
import { RefreshSession } from '../models/refresh-session.model.js';
import { createRefreshToken, hashToken } from '../utils/crypto.js';

export const REFRESH_COOKIE_NAME = 'hangariq_refresh';

export const issueTokenPair = async (userId: string, familyId = randomUUID()) => {
  const accessToken = jwt.sign({}, env.JWT_ACCESS_SECRET, {
    subject: userId,
    expiresIn: env.ACCESS_TOKEN_TTL as jwt.SignOptions['expiresIn'],
  });
  const refreshToken = createRefreshToken();
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

  await RefreshSession.create({ userId, familyId, tokenHash, expiresAt });
  return { accessToken, refreshToken, expiresAt };
};

export const refreshTokenCookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/api/v1/auth',
  maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
});
