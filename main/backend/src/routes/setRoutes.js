import { Router } from 'express';
import {
  addWordToSet,
  createSet,
  deleteSet,
  deleteSetWord,
  getSetDetail,
  getSets,
  updateSet,
  updateSetWord
} from '../controllers/setController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', getSets);
router.post('/', createSet);
router.get('/:setId', getSetDetail);
router.patch('/:setId', updateSet);
router.delete('/:setId', deleteSet);
router.post('/:setId/words', addWordToSet);
router.patch('/:setId/words/:wordId', updateSetWord);
router.delete('/:setId/words/:wordId', deleteSetWord);

export default router;
