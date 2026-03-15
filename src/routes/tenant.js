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

/**
 * @swagger
 * tags:
 *   name: Tenant
 *   description: Organisation & domain management
 */

/**
 * @swagger
 * /api/tenants/domain:
 *   patch:
 *     summary: Set a custom domain for the organisation (US-002)
 *     tags: [Tenant]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [domain]
 *             properties:
 *               domain: { type: string, example: gydgen.worksmart.com }
 *     responses:
 *       200: { description: Domain updated successfully }
 *       403: { description: Only Super Admin can change the domain }
 *       409: { description: Domain already in use }
 */
router.patch('/domain', resolveTenant, authenticate, requireRole(ROLES.SUPER_ADMIN), validate(domainSchema), setDomain);

export default router;