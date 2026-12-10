import { Router } from 'express';
import {
  createWritingPrompt,
  createWritingSubmission,
  deleteWritingSubmission,
  getWritingPrompts,
  getWritingSubmissions
} from '../controllers/writingController.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.use(optionalAuth);
router.get('/prompts', getWritingPrompts);
router.post('/prompts', requireAuth, requireRole('admin', 'teacher'), createWritingPrompt);
router.get('/submissions', requireAuth, getWritingSubmissions);
router.post('/submissions', requireAuth, aiLimiter, createWritingSubmission);
router.delete('/submissions/:submissionId', requireAuth, deleteWritingSubmission);

export default router;
