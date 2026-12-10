import { Router } from 'express';
import {
  addConversationMessage,
  createConversationSession,
  deleteConversationSession,
  getConversationSessions
} from '../controllers/conversationController.js';
import { requireAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.use(requireAuth);
router.get('/sessions', getConversationSessions);
router.post('/sessions', createConversationSession);
router.post('/sessions/:sessionId/messages', aiLimiter, addConversationMessage);
router.delete('/sessions/:sessionId', deleteConversationSession);

export default router;
