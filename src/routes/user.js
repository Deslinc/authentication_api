import { Router } from 'express';
import * as UserController from '../controllers/user.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/rbac.middleware.js';
import { resolveTenant } from '../middlewares/tenantResolver.js';
import { validate } from '../middlewares/validate.js';
import { inviteUserSchema, updateRoleSchema } from '../validators/user.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

const CAN_INVITE = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HR_MANAGER];
const CAN_MANAGE = [ROLES.SUPER_ADMIN, ROLES.ADMIN];

router.use(resolveTenant, authenticate);

// US-008 — Invite user
router.post('/invite', requireRole(...CAN_INVITE), validate(inviteUserSchema), UserController.inviteUser);

// US-012 — Resend invite
router.post('/:userId/resend-invite', requireRole(...CAN_INVITE), UserController.resendInvite);

// US-018 — List + update roles
router.get('/', requireRole(ROLES.SUPER_ADMIN, ROLES.ADMIN), UserController.listUsers);
router.patch('/:userId/role', requireRole(ROLES.SUPER_ADMIN), validate(updateRoleSchema), UserController.updateRole);

// US-019 — Suspend
router.patch('/:userId/suspend', requireRole(...CAN_MANAGE), UserController.suspendUser);

// US-020 — Deactivate
router.patch('/:userId/deactivate', requireRole(...CAN_MANAGE), UserController.deactivateUser);

export default router;