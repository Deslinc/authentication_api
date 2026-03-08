import User from '../models/User.model.js';
import * as TokenService from './token.service.js';
import * as EmailService from './email.service.js';
import { USER_STATUS, TOKEN_TYPES, ROLE_HIERARCHY } from '../utils/constants.js';
import { canManageRole } from '../middlewares/rbac.middleware.js';

// US-008 — Invite user
export const inviteUser = async ({ firstName, lastName, email, role, tenantId, invitedBy }) => {
  if (!canManageRole(invitedBy.role, role))
    throw { status: 403, message: 'You cannot assign a role equal to or higher than your own' };

  const existing = await User.findOne({ email, tenantId });
  if (existing) throw { status: 409, message: 'A user with this email already exists in your organisation' };

  const user = await User.create({
    tenantId, firstName, lastName, email,
    role, status: USER_STATUS.PENDING, invitedBy: invitedBy._id
  });

  const token = await TokenService.createToken(user._id, tenantId, TOKEN_TYPES.INVITE, TokenService.INVITE_TTL);
  await EmailService.sendInviteEmail({
    to: email,
    inviterName: `${invitedBy.firstName} ${invitedBy.lastName}`,
    orgName: invitedBy.tenantId?.name || 'WorkSmart HR',
    token
  });

  return user;
};

// US-012 — Resend invite
export const resendInvite = async ({ userId, tenantId, actor }) => {
  const user = await User.findOne({ _id: userId, tenantId });
  if (!user) throw { status: 404, message: 'User not found' };
  if (user.status !== USER_STATUS.PENDING)
    throw { status: 400, message: 'Can only resend invitations to pending users' };

  await TokenService.invalidateAllUserTokens(userId, TOKEN_TYPES.INVITE);
  const token = await TokenService.createToken(userId, tenantId, TOKEN_TYPES.INVITE, TokenService.INVITE_TTL);
  await EmailService.sendInviteEmail({
    to: user.email,
    inviterName: `${actor.firstName} ${actor.lastName}`,
    orgName: 'WorkSmart HR',
    token
  });
};

// US-019 — Suspend user
export const suspendUser = async ({ userId, tenantId }) => {
  const user = await User.findOneAndUpdate(
    { _id: userId, tenantId },
    { status: USER_STATUS.SUSPENDED },
    { new: true }
  );
  if (!user) throw { status: 404, message: 'User not found' };
  await TokenService.invalidateAllUserTokens(userId, TOKEN_TYPES.REFRESH);
  return user;
};

// US-020 — Deactivate user
export const deactivateUser = async ({ userId, tenantId }) => {
  const user = await User.findOneAndUpdate(
    { _id: userId, tenantId },
    { status: USER_STATUS.DEACTIVATED },
    { new: true }
  );
  if (!user) throw { status: 404, message: 'User not found' };
  await TokenService.invalidateAllUserTokens(userId, TOKEN_TYPES.REFRESH);
  return user;
};

// US-018 — Update role
export const updateUserRole = async ({ userId, role, tenantId, actor }) => {
  if (!canManageRole(actor.role, role))
    throw { status: 403, message: 'You cannot assign a role equal to or higher than your own' };

  const user = await User.findOneAndUpdate(
    { _id: userId, tenantId },
    { role },
    { new: true }
  );
  if (!user) throw { status: 404, message: 'User not found' };
  return user;
};

// List all users in tenant — US-018
export const listUsers = async (tenantId) =>
  User.find({ tenantId }, '-password');