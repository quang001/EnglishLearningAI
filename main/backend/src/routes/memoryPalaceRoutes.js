import { Router } from 'express';
import {
  getPalaces,
  scanSpace,
  uploadMemoryImages
} from '../controllers/memoryPalaceController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', getPalaces);
router.post('/scan', uploadMemoryImages, scanSpace);

export default router;
