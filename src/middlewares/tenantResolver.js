import Tenant from '../models/tenant.js';
import { errorResponse } from '../utils/response.js';

// US-003 — Resolve tenant from domain header
export const resolveTenant = async (req, res, next) => {
  const host = req.hostname;
  const tenant = await Tenant.findOne({ domain: host });
  if (!tenant) return errorResponse(res, 404, 'Organisation not found');
  req.tenant = tenant;
  next();
};