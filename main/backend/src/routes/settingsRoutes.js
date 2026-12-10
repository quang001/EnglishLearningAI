import { Router } from 'express';
import { getSettings, updateCoverImage, updateLearningSettings } from '../controllers/settingsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', getSettings);
router.patch('/learning', updateLearningSettings);
router.patch('/preferences', updateLearningSettings);
router.post('/cover', updateCoverImage);

export default router;
