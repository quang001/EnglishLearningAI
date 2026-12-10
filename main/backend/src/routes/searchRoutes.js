import { Router } from 'express';
import { globalSearch } from '../controllers/searchController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.use(optionalAuth);
router.get('/', globalSearch);

export default router;
