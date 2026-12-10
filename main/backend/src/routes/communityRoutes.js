import { Router } from 'express';
import {
  addPostComment,
  createCommunityPost,
  getCommunityPosts,
  getLeaderboard,
  getPostComments,
  togglePostReaction
} from '../controllers/communityController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(optionalAuth);
router.get('/posts', getCommunityPosts);
router.post('/posts', requireAuth, createCommunityPost);
router.get('/posts/:postId/comments', getPostComments);
router.post('/posts/:postId/comments', requireAuth, addPostComment);
router.post('/posts/:postId/reactions', requireAuth, togglePostReaction);
router.get('/leaderboard', getLeaderboard);

export default router;
