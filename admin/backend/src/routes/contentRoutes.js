import { Router } from 'express';
import {
  createTopic,
  createVocabulary,
  deleteCommunityPost,
  deleteTopic,
  deleteVocabulary,
  listCommunityPosts,
  listSets,
  listTopics,
  listVocabulary,
  updateCommunityPost,
  updateSet,
  updateTopic,
  updateVocabulary
} from '../controllers/contentController.js';

const router = Router();

router.get('/topics', listTopics);
router.post('/topics', createTopic);
router.patch('/topics/:id', updateTopic);
router.delete('/topics/:id', deleteTopic);

router.get('/sets', listSets);
router.patch('/sets/:id', updateSet);

router.get('/vocabulary', listVocabulary);
router.post('/vocabulary', createVocabulary);
router.patch('/vocabulary/:id', updateVocabulary);
router.delete('/vocabulary/:id', deleteVocabulary);

router.get('/community-posts', listCommunityPosts);
router.patch('/community-posts/:id', updateCommunityPost);
router.delete('/community-posts/:id', deleteCommunityPost);

export default router;
