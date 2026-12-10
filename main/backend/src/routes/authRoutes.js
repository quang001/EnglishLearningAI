import { Router } from 'express';
import {
  forgotPassword,
  getSessions,
  heartbeat,
  login,
  logout,
  me,
  refresh,
  register,
  resetPassword,
  revokeSession,
  sendEmailVerification,
  updateProfile,
  verifyEmail
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
  verifyEmailSchema
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', validate(refreshSchema), refresh);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPassword);
router.post('/verify-email', authLimiter, validate(verifyEmailSchema), verifyEmail);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, me);
router.post('/heartbeat', requireAuth, heartbeat);
router.post('/verify-email/request', requireAuth, sendEmailVerification);
router.patch('/me', requireAuth, validate(updateProfileSchema), updateProfile);
router.get('/sessions', requireAuth, getSessions);
router.delete('/sessions/:sessionId', requireAuth, revokeSession);

export default router;
