import { Router } from 'express';
import {
  addSpeakingMessage,
  createSpeakingScenario,
  createSpeakingSession,
  deleteSpeakingSession,
  getSpeakingScenarios,
  getSpeakingSessions
} from '../controllers/speakingController.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.use(optionalAuth);
router.get('/scenarios', getSpeakingScenarios);
router.post('/scenarios', requireAuth, requireRole('admin', 'teacher'), createSpeakingScenario);
router.get('/sessions', requireAuth, getSpeakingSessions);
router.post('/sessions', requireAuth, createSpeakingSession);
router.post('/sessions/:sessionId/messages', requireAuth, aiLimiter, addSpeakingMessage);
router.delete('/sessions/:sessionId', requireAuth, deleteSpeakingSession);

export default router;
