import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/user.model.js';
import { RefreshSession } from '../models/refresh-session.model.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireTrustedOrigin } from '../middleware/require-origin.js';
import { asyncHandler } from '../utils/async-handler.js';
import { hashToken } from '../utils/crypto.js';
import { issueTokenPair, rotateTokenPair, revokeTokenFamily, REFRESH_COOKIE_NAME, refreshTokenCookieOptions } from '../services/token.service.js';

export const authRouter = Router();

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128).regex(/[A-Za-z]/, 'Password must contain a letter').regex(/[0-9]/, 'Password must contain a number'),
});
const registerSchema = credentialsSchema.extend({ name: z.string().trim().min(2).max(100) });

const sendSession = async (userId: string, res: import('express').Response, status = 200) => {
  const pair = await issueTokenPair(userId);
  res.cookie(REFRESH_COOKIE_NAME, pair.refreshToken, refreshTokenCookieOptions());
  res.status(status).json({ success: true, data: { accessToken: pair.accessToken, tokenType: 'Bearer' } });
};

authRouter.post('/register', asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Registration details are invalid', details: parsed.error.flatten().fieldErrors } });
    return;
  }

  const existing = await User.exists({ email: parsed.data.email });
  if (existing) {
    res.status(409).json({ success: false, error: { code: 'EMAIL_ALREADY_REGISTERED', message: 'An account with this email already exists' } });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await User.create({ name: parsed.data.name, email: parsed.data.email, passwordHash });
  await sendSession(String(user._id), res, 201);
}));

authRouter.post('/login', asyncHandler(async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Email or password is invalid' } });
    return;
  }

  const user = await User.findOne({ email: parsed.data.email }).select('+passwordHash');
  const passwordMatches = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
  if (!user || !passwordMatches || user.status !== 'active') {
    res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' } });
    return;
  }

  await sendSession(String(user._id), res);
}));

authRouter.post('/refresh', requireTrustedOrigin, asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (!rawToken) {
    res.status(401).json({ success: false, error: { code: 'REFRESH_TOKEN_REQUIRED', message: 'Refresh session is missing' } });
    return;
  }

  const tokenHash = hashToken(rawToken);
  const session = await RefreshSession.findOne({ tokenHash });
  if (!session) {
    res.clearCookie(REFRESH_COOKIE_NAME, refreshTokenCookieOptions());
    res.status(401).json({ success: false, error: { code: 'INVALID_REFRESH_TOKEN', message: 'Refresh session is invalid or expired' } });
    return;
  }

  if (session.revokedAt) {
    await revokeTokenFamily(session.familyId);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshTokenCookieOptions());
    res.status(401).json({ success: false, error: { code: 'REFRESH_TOKEN_REUSE_DETECTED', message: 'Session family was revoked; sign in again' } });
    return;
  }

  if (session.expiresAt.getTime() <= Date.now()) {
    res.clearCookie(REFRESH_COOKIE_NAME, refreshTokenCookieOptions());
    res.status(401).json({ success: false, error: { code: 'REFRESH_TOKEN_EXPIRED', message: 'Refresh session expired; sign in again' } });
    return;
  }

  const consumed = await RefreshSession.updateOne(
    { _id: session._id, revokedAt: null, expiresAt: { $gt: new Date() } },
    { $set: { revokedAt: new Date() } },
  );
  if (consumed.modifiedCount !== 1) {
    await RefreshSession.updateMany({ familyId: session.familyId, revokedAt: null }, { $set: { revokedAt: new Date() } });
    res.clearCookie(REFRESH_COOKIE_NAME, refreshTokenCookieOptions());
    res.status(401).json({ success: false, error: { code: 'REFRESH_TOKEN_REUSE_DETECTED', message: 'Session family was revoked; sign in again' } });
    return;
  }

  const user = await User.findById(session.userId);
  if (!user || user.status !== 'active') {
    await RefreshSession.updateMany({ familyId: session.familyId, revokedAt: null }, { $set: { revokedAt: new Date() } });
    res.clearCookie(REFRESH_COOKIE_NAME, refreshTokenCookieOptions());
    res.status(401).json({ success: false, error: { code: 'ACCOUNT_UNAVAILABLE', message: 'Account is unavailable' } });
    return;
  }

  const pair = await rotateTokenPair(String(user._id), session.familyId, tokenHash);
  if (!pair) {
    await revokeTokenFamily(session.familyId);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshTokenCookieOptions());
    res.status(401).json({ success: false, error: { code: 'REFRESH_TOKEN_REUSE_DETECTED', message: 'Session family was revoked; sign in again' } });
    return;
  }
  res.cookie(REFRESH_COOKIE_NAME, pair.refreshToken, refreshTokenCookieOptions());
  res.status(200).json({ success: true, data: { accessToken: pair.accessToken, tokenType: 'Bearer' } });
}));

authRouter.post('/logout', requireTrustedOrigin, asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (rawToken) {
    const session = await RefreshSession.findOne({ tokenHash: hashToken(rawToken) }).select('familyId');
    if (session) await revokeTokenFamily(session.familyId);
  }
  res.clearCookie(REFRESH_COOKIE_NAME, refreshTokenCookieOptions());
  res.status(200).json({ success: true, data: { message: 'Signed out' } });
}));

authRouter.get('/me', authenticate, asyncHandler(async (req, res) => {
  const user = await User.findById(req.auth?.userId).select('name email status createdAt');
  if (!user || user.status !== 'active') {
    res.status(401).json({ success: false, error: { code: 'ACCOUNT_UNAVAILABLE', message: 'Account is unavailable' } });
    return;
  }
  res.status(200).json({ success: true, data: { user } });
}));
