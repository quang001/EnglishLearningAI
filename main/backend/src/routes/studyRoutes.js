import { Router } from 'express';
import {
  getDueReviews,
  getStats,
  rateVocabulary,
  toggleFavorite
} from '../controllers/studyController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/due', getDueReviews);
router.get('/stats', getStats);
router.post('/rate', rateVocabulary);
router.patch('/favorite/:vocabularyId', toggleFavorite);

export default router;
