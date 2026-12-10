import { Router } from 'express';
import aiRoutes from './aiRoutes.js';
import authRoutes from './authRoutes.js';
import communityRoutes from './communityRoutes.js';
import conversationRoutes from './conversationRoutes.js';
import mediaRoutes from './mediaRoutes.js';
import memoryPalaceRoutes from './memoryPalaceRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import profileRoutes from './profileRoutes.js';
import rankingRoutes from './rankingRoutes.js';
import searchRoutes from './searchRoutes.js';
import securityRoutes from './securityRoutes.js';
import speakingRoutes from './speakingRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import setRoutes from './setRoutes.js';
import studyRoutes from './studyRoutes.js';
import topicRoutes from './topicRoutes.js';
import writingRoutes from './writingRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/topics', topicRoutes);
router.use('/sets', setRoutes);
router.use('/study', studyRoutes);
router.use('/memory-palace', memoryPalaceRoutes);
router.use('/ai', aiRoutes);
router.use('/community', communityRoutes);
router.use('/writing', writingRoutes);
router.use('/speaking', speakingRoutes);
router.use('/conversations', conversationRoutes);
router.use('/settings', settingsRoutes);
router.use('/search', searchRoutes);
router.use('/security', securityRoutes);
router.use('/notifications', notificationRoutes);
router.use('/profiles', profileRoutes);
router.use('/ranking', rankingRoutes);
router.use('/media', mediaRoutes);

export default router;


