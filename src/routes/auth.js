import { Router } from 'express';
import * as AuthController from '../controllers/auth.js';
import { validate } from '../middlewares/validate.js';
import { authRateLimiter } from '../middlewares/rateLimiter.js';
import { resolveTenant } from '../middlewares/tenantResolver.js';
import {
  registerSchema, loginSchema,
  forgotPasswordSchema, resetPasswordSchema, setPasswordSchema
} from '../validators/auth.validator.js';

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: US-001 Register a new organisation
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [organisationName, firstName, lastName, email, password, agreeToTerms]
 *             properties:
 *               organisationName: { type: string }
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               agreeToTerms: { type: boolean }
 *     responses:
 *       201: { description: Organisation registered }
 *       409: { description: Email already in use }
 */
router.post('/register', validate(registerSchema), AuthController.register);

// Tenant-scoped routes (require domain resolution)
router.post('/login', resolveTenant, authRateLimiter, validate(loginSchema), AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);
router.post('/forgot-password', resolveTenant, authRateLimiter, validate(forgotPasswordSchema), AuthController.forgotPassword);
router.post('/reset-password', resolveTenant, validate(resetPasswordSchema), AuthController.resetPassword);
router.post('/set-password', resolveTenant, validate(setPasswordSchema), AuthController.setPassword);

export default router;