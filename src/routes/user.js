import { Router } from 'express';
import * as UserController from '../controllers/user.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRole } from '../middlewares/rbac.js';
import { resolveTenant } from '../middlewares/tenantResolver.js';
import { validate } from '../middlewares/validate.js';
import { inviteUserSchema, updateRoleSchema } from '../validators/user.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

const CAN_INVITE = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.HR_MANAGER];
const CAN_MANAGE = [ROLES.SUPER_ADMIN, ROLES.ADMIN];

router.use(resolveTenant, authenticate);

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management & invitations
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: List all users in the organisation (US-018)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *         TenantHeader: []
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Users fetched successfully }
 *       403: { description: Forbidden }
 */
router.get('/', requireRole(ROLES.SUPER_ADMIN, ROLES.ADMIN), UserController.listUsers);

/**
 * @swagger
 * /api/users/invite:
 *   post:
 *     summary: Invite a new team member (US-008)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *         TenantHeader: []
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, email, role]
 *             properties:
 *               firstName: { type: string, example: Desmond }
 *               lastName:  { type: string, example: Linc }
 *               email:     { type: string, example: deslinc19@gmail.com }
 *               role:      { type: string, enum: [ADMIN, HR_MANAGER, FINANCE_OFFICER, AUDITOR, EMPLOYEE] }
 *     responses:
 *       201: { description: Invitation sent }
 *       409: { description: User already exists }
 *       403: { description: Cannot assign a role higher than your own }
 */
router.post('/invite', requireRole(...CAN_INVITE), validate(inviteUserSchema), UserController.inviteUser);

/**
 * @swagger
 * /api/users/{userId}/resend-invite:
 *   post:
 *     summary: Resend an expired invitation (US-012)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *         TenantHeader: []
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Invitation resent }
 *       400: { description: User is not pending }
 *       404: { description: User not found }
 */
router.post('/:userId/resend-invite', requireRole(...CAN_INVITE), UserController.resendInvite);

/**
 * @swagger
 * /api/users/{userId}/role:
 *   patch:
 *     summary: Update a user role (US-018)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *         TenantHeader: []
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role: { type: string, enum: [ADMIN, HR_MANAGER, FINANCE_OFFICER, AUDITOR, EMPLOYEE] }
 *     responses:
 *       200: { description: Role updated }
 *       403: { description: Cannot assign role higher than your own }
 */
router.patch('/:userId/role', requireRole(ROLES.SUPER_ADMIN), validate(updateRoleSchema), UserController.updateRole);

/**
 * @swagger
 * /api/users/{userId}/suspend:
 *   patch:
 *     summary: Suspend a user account (US-019)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *         TenantHeader: []
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: User suspended }
 *       404: { description: User not found }
 */
router.patch('/:userId/suspend', requireRole(...CAN_MANAGE), UserController.suspendUser);

/**
 * @swagger
 * /api/users/{userId}/deactivate:
 *   patch:
 *     summary: Deactivate a user account (US-020)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *         TenantHeader: []
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: User deactivated }
 *       404: { description: User not found }
 */
router.patch('/:userId/deactivate', requireRole(...CAN_MANAGE), UserController.deactivateUser);

export default router;