import * as AuthService from '../services/auth.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const register = async (req, res, next) => {
  try {
    const result = await AuthService.registerOrganisation(req.body);
    successResponse(res, 201, 'Organisation registered successfully', result);
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const tenantId = req.tenant._id; // resolved by tenantResolver middleware
    const result = await AuthService.login({ ...req.body, tenantId });
    successResponse(res, 200, 'Login successful', result);
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return errorResponse(res, 400, 'Refresh token required');
    const tokens = await AuthService.refreshTokens(refreshToken);
    successResponse(res, 200, 'Token refreshed', tokens);
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return errorResponse(res, 400, 'Refresh token required');
    await AuthService.logout(refreshToken);
    successResponse(res, 200, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    await AuthService.forgotPassword({ ...req.body, tenantId: req.tenant._id });
    // Always same message — US-013
    successResponse(res, 200, 'If this email is registered, a reset link has been sent');
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    await AuthService.resetPassword({ ...req.body, tenantId: req.tenant._id });
    successResponse(res, 200, 'Password reset successfully');
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};

export const setPassword = async (req, res, next) => {
  try {
    const result = await AuthService.setPasswordFromInvite({ ...req.body, tenantId: req.tenant._id });
    successResponse(res, 200, 'Account activated successfully', result);
  } catch (err) {
    if (err.status) return errorResponse(res, err.status, err.message);
    next(err);
  }
};