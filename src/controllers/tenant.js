import Tenant from '../models/tenant.js';
import { successResponse, errorResponse } from '../utils/response.js';

// US-002 — Configure custom domain
export const setDomain = async (req, res, next) => {
  try {
    const { domain } = req.body;
    const existing = await Tenant.findOne({ domain });
    if (existing && String(existing._id) !== String(req.tenant._id))
      return errorResponse(res, 409, 'This domain is already in use');

    const tenant = await Tenant.findByIdAndUpdate(req.tenant._id, { domain }, { new: true });
    successResponse(res, 200, 'Custom domain updated', { domain: tenant.domain });
  } catch (err) {
    next(err);
  }
};