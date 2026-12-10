import { Router } from 'express';
import { getMyRanking, getRanking, syncMyRanking } from '../controllers/rankingController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, getRanking);
router.get('/me', requireAuth, getMyRanking);
router.post('/sync', requireAuth, syncMyRanking);

export default router;
