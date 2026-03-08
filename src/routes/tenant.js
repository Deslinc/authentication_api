import { Router } from 'express';
import { setDomain } from '../controllers/tenant.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRole } from '../middlewares/rbac.js';
import { resolveTenant } from '../middlewares/tenantResolver.js';
import { validate } from '../middlewares/validate.js';
import Joi from 'joi';
import { ROLES } from '../utils/constants.js';

const router = Router();
const domainSchema = Joi.object({ domain: Joi.string().domain().lowercase().trim().required() });

// US-002 — Only Super Admin can set domain
router.patch('/domain', resolveTenant, authenticate, requireRole(ROLES.SUPER_ADMIN), validate(domainSchema), setDomain);

export default router;