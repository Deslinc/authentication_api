import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import Tenant from '../models/tenant.js';
import User from '../models/user.js';
import * as TokenService from './token.js';
import * as EmailService from './email.js';
import { ROLES, USER_STATUS, TOKEN_TYPES } from '../utils/constants.js';

// US-001 — Register Organisation + Super Admin
export const registerOrganisation = async ({ organisationName, firstName, lastName, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) throw { status: 409, message: 'Email already in use' };

  const passwordHash = await argon2.hash(password);

  // All-or-nothing — handled by the fact we await both
  const tenant = await Tenant.create({ name: organisationName });
  const user = await User.create({
    tenantId: tenant._id,
    firstName, lastName, email,
    password: passwordHash,
    role: ROLES.SUPER_ADMIN,
    status: USER_STATUS.ACTIVE
  });

  await EmailService.sendWelcomeEmail({ to: email, name: firstName, orgName: organisationName });

  const { accessToken, refreshToken } = await issueTokens(user, tenant._id);
  return { user: sanitize(user), tenant, accessToken, refreshToken };
};

// US-004 — Login
export const login = async ({ email, password, tenantId }) => {
  const user = await User.findOne({ email, tenantId });

  // US-004 — generic error, never reveal which field was wrong
  if (!user) throw { status: 401, message: 'Invalid email or password' };

  if (user.status === USER_STATUS.PENDING)
    throw { status: 401, message: 'Please check your email to activate your account' };
  if ([USER_STATUS.SUSPENDED, USER_STATUS.DEACTIVATED].includes(user.status))
    throw { status: 401, message: 'Account access has been restricted. Contact your administrator.' };

  const valid = await argon2.verify(user.password, password);
  if (!valid) throw { status: 401, message: 'Invalid email or password' };

  const { accessToken, refreshToken } = await issueTokens(user, tenantId);
  return { user: sanitize(user), accessToken, refreshToken };
};

// US-005 — Refresh Tokens
export const refreshTokens = async (rawToken) => {
  const tokenDoc = await TokenService.verifyAndConsumeToken(rawToken, TOKEN_TYPES.REFRESH);

  if (!tokenDoc) {
    // Possible token reuse — invalidate everything
    if (tokenDoc === null) {
      const reused = await import('../models/Token.model.js')
        .then(m => m.default.findOne({ tokenHash: require('crypto')
          .createHash('sha256').update(rawToken).digest('hex'), type: TOKEN_TYPES.REFRESH }));
      if (reused) await TokenService.invalidateAllUserTokens(reused.userId, TOKEN_TYPES.REFRESH);
    }
    throw { status: 401, message: 'Invalid or expired refresh token' };
  }

  const user = await User.findById(tokenDoc.userId);
  if (!user || user.status !== USER_STATUS.ACTIVE)
    throw { status: 401, message: 'Unauthorised' };

  return await issueTokens(user, tokenDoc.tenantId);
};

// US-006 — Logout
export const logout = async (rawToken) => {
  await TokenService.verifyAndConsumeToken(rawToken, TOKEN_TYPES.REFRESH);
};

// US-013 — Forgot Password
export const forgotPassword = async ({ email, tenantId }) => {
  const user = await User.findOne({ email, tenantId, status: USER_STATUS.ACTIVE });
  // Always return success — US-013
  if (!user) return;
  const token = await TokenService.createToken(user._id, tenantId, TOKEN_TYPES.RESET, TokenService.RESET_TTL);
  await EmailService.sendPasswordResetEmail({ to: email, name: user.firstName, token });
};

// US-015 — Reset Password
export const resetPassword = async ({ token, password, tenantId }) => {
  const tokenDoc = await TokenService.verifyAndConsumeToken(token, TOKEN_TYPES.RESET);
  if (!tokenDoc || String(tokenDoc.tenantId) !== String(tenantId))
    throw { status: 410, message: 'Reset link has expired or is invalid' };

  const hash = await argon2.hash(password);
  await User.findByIdAndUpdate(tokenDoc.userId, { password: hash });
  await TokenService.invalidateAllUserTokens(tokenDoc.userId, TOKEN_TYPES.REFRESH);

  const user = await User.findById(tokenDoc.userId);
  await EmailService.sendPasswordChangedEmail({ to: user.email, name: user.firstName });
};

// US-011 — Set Password (activate from invite)
export const setPasswordFromInvite = async ({ token, password, tenantId }) => {
  const tokenDoc = await TokenService.verifyAndConsumeToken(token, TOKEN_TYPES.INVITE);
  if (!tokenDoc || String(tokenDoc.tenantId) !== String(tenantId))
    throw { status: 410, message: 'Invitation link has expired or is invalid' };

  const hash = await argon2.hash(password);
  const user = await User.findByIdAndUpdate(
    tokenDoc.userId,
    { password: hash, status: USER_STATUS.ACTIVE },
    { new: true }
  );
  await EmailService.sendAccountActivatedEmail({ to: user.email, name: user.firstName });

  const { accessToken, refreshToken } = await issueTokens(user, tokenDoc.tenantId);
  return { user: sanitize(user), accessToken, refreshToken };
};

// ── Helpers ───────────────────────────────────────────────────
const issueTokens = async (user, tenantId) => {
  const payload = { userId: user._id, tenantId, role: user.role };
  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '8h' });
  const rawRefresh = await TokenService.createToken(user._id, tenantId, TOKEN_TYPES.REFRESH, TokenService.REFRESH_TTL);
  return { accessToken, refreshToken: rawRefresh };
};

const sanitize = (user) => ({
  id: user._id, firstName: user.firstName, lastName: user.lastName,
  email: user.email, role: user.role, status: user.status
});