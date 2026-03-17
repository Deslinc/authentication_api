import { Router } from 'express';
import * as AuthController from '../controllers/auth.js';
import { validate } from '../middlewares/validate.js';
import { authRateLimiter } from '../middlewares/rateLimiter.js';
import { resolveTenant } from '../middlewares/tenantResolver.js';
import {
  registerSchema, loginSchema,
  forgotPasswordSchema, resetPasswordSchema, setPasswordSchema
} from '../validators/auth.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication & session management
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new organisation (US-001)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [organisationName, firstName, lastName, email, password, agreeToTerms]
 *             properties:
 *               organisationName: { type: string, example: gydgen }
 *               firstName:        { type: string, example: Desmond }
 *               lastName:         { type: string, example: Linc }
 *               email:            { type: string, example: deslinc19@gmail.com }
 *               password:         { type: string, example: Password@1 }
 *               agreeToTerms:     { type: boolean, example: true }
 *     responses:
 *       201: { description: Organisation registered successfully }
 *       409: { description: Email already in use }
 */
router.post('/register', validate(registerSchema), AuthController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Log in to the system (US-004)
 *     tags: [Auth]
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *         description: Your organisation ID (from registration response)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, example: deslinc19@gmail.com }
 *               password: { type: string, example: Password@1 }
 *     responses:
 *       200: { description: Login successful }
 *       401: { description: Invalid email or password }
 *       404: { description: Organisation not found }
 */
router.post('/login', resolveTenant, authRateLimiter, validate(loginSchema), AuthController.login);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Refresh access token (US-005)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string, example: your_refresh_token_here }
 *     responses:
 *       200: { description: New tokens issued }
 *       401: { description: Invalid or expired refresh token }
 */
router.post('/refresh', AuthController.refresh);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Log out of the system (US-006)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string, example: your_refresh_token_here }
 *     responses:
 *       200: { description: Logged out successfully }
 */
router.post('/logout', AuthController.logout);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Request a password reset link (US-013)
 *     tags: [Auth]
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *         description: Your organisation ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, example: deslinc19@gmail.com }
 *     responses:
 *       200: { description: Reset link sent if email is registered }
 */
router.post('/forgot-password', resolveTenant, authRateLimiter, validate(forgotPasswordSchema), AuthController.forgotPassword);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset password using token from email (US-015)
 *     tags: [Auth]
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *         description: Your organisation ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password]
 *             properties:
 *               token:    { type: string, example: token_from_email }
 *               password: { type: string, example: NewPassword@1 }
 *     responses:
 *       200: { description: Password reset successfully }
 *       410: { description: Reset link expired or invalid }
 */
router.post('/reset-password', resolveTenant, validate(resetPasswordSchema), AuthController.resetPassword);

/**
 * @swagger
 * /api/auth/set-password:
 *   post:
 *     summary: Activate account from invitation link (US-011)
 *     tags: [Auth]
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         required: true
 *         schema: { type: string }
 *         description: Your organisation ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password]
 *             properties:
 *               token:    { type: string, example: token_from_invite_email }
 *               password: { type: string, example: MyPassword@1 }
 *     responses:
 *       200: { description: Account activated successfully }
 *       410: { description: Invitation link expired or invalid }
 */
router.post('/set-password', resolveTenant, validate(setPasswordSchema), AuthController.setPassword);

export default router;