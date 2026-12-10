import { Router } from 'express';
import { getPublicProfile } from '../controllers/profileController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.use(optionalAuth);
router.get('/:userId', getPublicProfile);

export default router;
