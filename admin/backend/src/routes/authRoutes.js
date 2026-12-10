import { Router } from 'express';
import { login, logout, me, refresh } from '../controllers/authController.js';
import { requireAdminAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', login);
router.post('/refresh', refresh);
router.get('/me', requireAdminAuth, me);
router.post('/logout', requireAdminAuth, logout);

export default router;
