import { Router } from 'express';
import { getTopicVocabulary, getTopics } from '../controllers/topicController.js';

const router = Router();

router.get('/', getTopics);
router.get('/:topicId/vocabulary', getTopicVocabulary);

export default router;
