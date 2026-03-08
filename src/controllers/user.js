import * as UserService from '../services/user.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const inviteUser = async (req, res, next) => {
  try {
    const user = await UserService.inviteUser({
      ...req.body,
      tenantId: req.user.tenantId,
      invitedBy: req.user
    });
    successResponse(res, 201, 'Invitation sent', { id: user._id, email: user.email });
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};

export const resendInvite = async (req, res, next) => {
  try {
    await UserService.resendInvite({
      userId: req.params.userId,
      tenantId: req.user.tenantId,
      actor: req.user
    });
    successResponse(res, 200, 'Invitation resent');
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};

export const listUsers = async (req, res, next) => {
  try {
    const users = await UserService.listUsers(req.user.tenantId);
    successResponse(res, 200, 'Users fetched', users);
  } catch (err) {
    next(err);
  }
};

export const suspendUser = async (req, res, next) => {
  try {
    const user = await UserService.suspendUser({
      userId: req.params.userId,
      tenantId: req.user.tenantId
    });
    successResponse(res, 200, 'User suspended', { id: user._id, status: user.status });
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};

export const deactivateUser = async (req, res, next) => {
  try {
    const user = await UserService.deactivateUser({
      userId: req.params.userId,
      tenantId: req.user.tenantId
    });
    successResponse(res, 200, 'User deactivated', { id: user._id, status: user.status });
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};

export const updateRole = async (req, res, next) => {
  try {
    const user = await UserService.updateUserRole({
      userId: req.params.userId,
      role: req.body.role,
      tenantId: req.user.tenantId,
      actor: req.user
    });
    successResponse(res, 200, 'Role updated', { id: user._id, role: user.role });
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};