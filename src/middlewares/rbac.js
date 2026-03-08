import { ROLE_HIERARCHY } from '../utils/constants.js';
import { errorResponse } from '../utils/response.js';

// US-017 — Role-Based Access Control
export const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return errorResponse(res, 403, 'Forbidden');
  }
  next();
};

export const canManageRole = (actorRole, targetRole) => {
  const actorIndex = ROLE_HIERARCHY.indexOf(actorRole);
  const targetIndex = ROLE_HIERARCHY.indexOf(targetRole);
  return actorIndex < targetIndex; // lower index = higher privilege
};