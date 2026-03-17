import Tenant from '../models/tenant.js';
import { errorResponse } from '../utils/response.js';

export const resolveTenant = async (req, res, next) => {
  try {
    let tenant = null;

    const host = req.hostname; // e.g. "gydgen.worksmart.com" or "localhost"

    // ── PRODUCTION ────────────────────────────────────────────
    // Extract subdomain from host e.g. "gydgen" from "gydgen.worksmart.com"
    const parts = host.split('.');
    const isSubdomain = parts.length >= 3; // gydgen.worksmart.com = 3 parts

    if (isSubdomain) {
      const subdomain = parts[0]; // "gydgen"
      tenant = await Tenant.findOne({ domain: subdomain });
    }

    // TESTING (Postman & Swagger) 
    // When running on localhost, read from header x-tenant-id
    if (!tenant && req.headers['x-tenant-id']) {
      tenant = await Tenant.findById(req.headers['x-tenant-id']);
    }

    // NOT FOUND 
    if (!tenant) {
      return errorResponse(res, 404, 'Organisation not found. Please provide a valid x-tenant-id header.');
    }

    req.tenant = tenant;
    next();
  } catch (err) {
    next(err);
  }
};