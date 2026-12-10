import { Router } from 'express';
import authRoutes from './authRoutes.js';
import contentRoutes from './contentRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import userRoutes from './userRoutes.js';
import { requireAdminAuth } from '../middleware/auth.js';

const router = Router();

router.use('/auth', authRoutes);
router.use(requireAdminAuth);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);
router.use('/content', contentRoutes);

export default router;
