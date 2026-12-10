import { CommunityComment } from '../models/CommunityComment.js';
import { CommunityPost } from '../models/CommunityPost.js';
import { CommunityReaction } from '../models/CommunityReaction.js';
import { VocabularySet } from '../models/VocabularySet.js';
import { getLeaderboardEntries } from '../services/rankingService.js';
import { getRequestUser } from '../services/requestUserService.js';

const AUTHOR_PROFILE_FIELDS = 'name email username role avatarUrl coverUrl avatarColor bio level goal createdAt';

function serializePost(post, commentsPreview = [], likedByMe = false) {
  return {
    ...post,
    likedByMe,
    commentsPreview
  };
}

export async function getCommunityPosts(req, res, next) {
  try {
    const posts = await CommunityPost.find({ status: 'active', visibility: 'public' })
      .populate('author', AUTHOR_PROFILE_FIELDS)
      .populate('linkedSet', 'title description wordCount visibility tags')
      .sort({ pinned: -1, updatedAt: -1 })
      .limit(30)
      .lean();

    const commentPreviews = await Promise.all(
      posts.map((post) =>
        CommunityComment.find({ post: post._id, status: 'active' })
          .populate('author', AUTHOR_PROFILE_FIELDS)
          .sort({ createdAt: 1 })
          .limit(2)
          .lean()
      )
    );

    const reactionTargets = req.user?._id
      ? await CommunityReaction.find({
          user: req.user._id,
          targetType: 'post',
          target: { $in: posts.map((post) => post._id) }
        }).lean()
      : [];
    const likedSet = new Set(reactionTargets.map((item) => item.target.toString()));

    res.json({
      posts: posts.map((post, index) => serializePost(post, commentPreviews[index], likedSet.has(post._id.toString())))
    });
  } catch (error) {
    next(error);
  }
}

export async function createCommunityPost(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const { title, content, type = 'tip', linkedSet, tags = [] } = req.body;

    if (!title || !content) {
      const error = new Error('title and content are required');
      error.statusCode = 400;
      throw error;
    }

    let validLinkedSet = null;
    if (linkedSet) {
      validLinkedSet = await VocabularySet.findOne({
        _id: linkedSet,
        $or: [{ visibility: { $in: ['system', 'public'] } }, { owner: actor._id }]
      });
    }

    const post = await CommunityPost.create({
      author: actor._id,
      title,
      content,
      type,
      linkedSet: validLinkedSet?._id || null,
      tags,
      status: 'pending'
    });

    await post.populate('author', AUTHOR_PROFILE_FIELDS);
    await post.populate('linkedSet', 'title description wordCount visibility tags');

    res.status(201).json({
      post,
      moderation: {
        status: 'pending',
        message: 'Your post has been submitted and is waiting for admin approval.'
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getPostComments(req, res, next) {
  try {
    const comments = await CommunityComment.find({
      post: req.params.postId,
      status: 'active'
    })
      .populate('author', AUTHOR_PROFILE_FIELDS)
      .sort({ createdAt: 1 });

    res.json({ comments });
  } catch (error) {
    next(error);
  }
}

export async function addPostComment(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const { content, parent = null } = req.body;

    if (!content) {
      const error = new Error('content is required');
      error.statusCode = 400;
      throw error;
    }

    const post = await CommunityPost.findOne({ _id: req.params.postId, status: 'active' });
    if (!post) {
      const error = new Error('Post not found');
      error.statusCode = 404;
      throw error;
    }

    const comment = await CommunityComment.create({
      post: post._id,
      author: actor._id,
      parent,
      content
    });

    post.commentCount += 1;
    await post.save();
    await comment.populate('author', AUTHOR_PROFILE_FIELDS);

    res.status(201).json({ comment, commentCount: post.commentCount });
  } catch (error) {
    next(error);
  }
}

export async function togglePostReaction(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const post = await CommunityPost.findOne({ _id: req.params.postId, status: 'active' });

    if (!post) {
      const error = new Error('Post not found');
      error.statusCode = 404;
      throw error;
    }

    const existing = await CommunityReaction.findOneAndDelete({
      user: actor._id,
      targetType: 'post',
      target: post._id
    });

    const liked = !existing;
    if (liked) {
      await CommunityReaction.create({
        user: actor._id,
        targetType: 'post',
        target: post._id,
        reaction: req.body.reaction || 'like'
      });
      post.likeCount += 1;
    } else {
      post.likeCount = Math.max(0, post.likeCount - 1);
    }

    await post.save();
    res.json({ liked, likeCount: post.likeCount });
  } catch (error) {
    next(error);
  }
}

export async function getLeaderboard(req, res, next) {
  try {
    const result = await getLeaderboardEntries(req.query.period || req.query.range || 'weekly');
    res.json(result);
  } catch (error) {
    next(error);
  }
}
