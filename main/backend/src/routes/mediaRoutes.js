import { Router } from 'express';
import { uploadImage, uploadImageData } from '../controllers/mediaController.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.use(requireAuth);
router.post('/image', uploadLimiter, uploadImage, uploadImageData);

export default router;
