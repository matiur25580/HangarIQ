import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';
import { RefreshSession } from '../models/refresh-session.model.js';
import { RefreshTokenFamily } from '../models/refresh-token-family.model.js';
import { createRefreshToken, hashToken } from '../utils/crypto.js';

export const REFRESH_COOKIE_NAME = 'hangariq_refresh';

const createAccessToken = (userId: string) => jwt.sign({}, env.JWT_ACCESS_SECRET, {
  subject: userId,
  expiresIn: env.ACCESS_TOKEN_TTL as jwt.SignOptions['expiresIn'],
});

const getRefreshExpiry = () =>
  new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

export const issueTokenPair = async (userId: string) => {
  const accessToken = createAccessToken(userId);
  const refreshToken = createRefreshToken();
  const tokenHash = hashToken(refreshToken);
  const familyId = randomUUID();
  const expiresAt = getRefreshExpiry();

  await RefreshTokenFamily.create({ familyId, userId, currentTokenHash: tokenHash, expiresAt });
  await RefreshSession.create({ userId, familyId, tokenHash, expiresAt });
  return { accessToken, refreshToken, expiresAt };
};

export const rotateTokenPair = async (userId: string, familyId: string, previousTokenHash: string) => {
  const accessToken = createAccessToken(userId);
  const refreshToken = createRefreshToken();
  const tokenHash = hashToken(refreshToken);
  const expiresAt = getRefreshExpiry();
  const now = new Date();

  const family = await RefreshTokenFamily.findOneAndUpdate(
    { familyId, userId, currentTokenHash: previousTokenHash, revokedAt: null, expiresAt: { $gt: now } },
    { $set: { currentTokenHash: tokenHash, expiresAt } },
    { new: true },
  );

  if (!family) return null;

  await RefreshSession.updateOne(
    { tokenHash: previousTokenHash, familyId, revokedAt: null },
    { $set: { revokedAt: now, replacedByTokenHash: tokenHash } },
  );
  await RefreshSession.create({ userId, familyId, tokenHash, expiresAt });
  return { accessToken, refreshToken, expiresAt };
};

export const revokeTokenFamily = async (familyId: string) => {
  const now = new Date();
  await RefreshTokenFamily.updateOne({ familyId, revokedAt: null }, { $set: { revokedAt: now } });
  await RefreshSession.updateMany({ familyId, revokedAt: null }, { $set: { revokedAt: now } });
};

export const refreshTokenCookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/api/v1/auth',
  maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
});
