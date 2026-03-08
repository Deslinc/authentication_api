import crypto from 'crypto';
import Token from '../models/Token.model.js';
import { TOKEN_TYPES } from '../utils/constants.js';

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const createToken = async (userId, tenantId, type, expiresInMs) => {
  const raw = crypto.randomBytes(40).toString('hex');
  const hash = hashToken(raw);
  await Token.create({
    userId,
    tenantId,
    tokenHash: hash,
    type,
    expiresAt: new Date(Date.now() + expiresInMs)
  });
  return raw;
};

export const verifyAndConsumeToken = async (raw, type, userId = null) => {
  const hash = hashToken(raw);
  const query = { tokenHash: hash, type, used: false, expiresAt: { $gt: new Date() } };
  if (userId) query.userId = userId;

  const token = await Token.findOne(query);
  if (!token) return null;

  // US-005 — refresh token rotation: invalidate immediately on use
  token.used = true;
  await token.save();

  return token;
};

export const invalidateAllUserTokens = async (userId, type) => {
  await Token.updateMany({ userId, type, used: false }, { used: true });
};

export const INVITE_TTL    = 24 * 60 * 60 * 1000;  // 24 hours
export const RESET_TTL     = 60 * 60 * 1000;        // 1 hour
export const REFRESH_TTL   = 7 * 24 * 60 * 60 * 1000; // 7 days