import { CommunityPost } from '../models/CommunityPost.js';
import { Topic } from '../models/Topic.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { VocabularySet } from '../models/VocabularySet.js';

function buildRegex(query) {
  return new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

export async function globalSearch(req, res, next) {
  try {
    const query = String(req.query.q || '').trim();
    if (!query) {
      res.json({ query, topics: [], vocabulary: [], sets: [], posts: [], results: [] });
      return;
    }

    const regex = buildRegex(query);
    const userId = req.user?._id;
    const setAccess = userId
      ? { $or: [{ visibility: { $in: ['system', 'public'] } }, { owner: userId }] }
      : { visibility: { $in: ['system', 'public'] } };
    const vocabularyAccess = userId
      ? { $or: [{ visibility: { $in: ['system', 'public'] } }, { owner: userId }] }
      : { visibility: { $in: ['system', 'public'] } };

    const [topics, vocabulary, sets, posts] = await Promise.all([
      Topic.find({ $or: [{ name: regex }, { nameVi: regex }, { description: regex }, { slug: regex }] })
        .sort({ order: 1, name: 1 })
        .limit(8)
        .lean(),
      Vocabulary.find({
        ...vocabularyAccess,
        $or: [{ word: regex }, { meaningVi: regex }, { example: regex }, { partOfSpeech: regex }]
      })
        .populate('topic', 'name nameVi icon slug')
        .sort({ updatedAt: -1 })
        .limit(12)
        .lean(),
      VocabularySet.find({
        ...setAccess,
        $or: [{ title: regex }, { description: regex }, { tags: regex }]
      })
        .populate('topic', 'name nameVi icon slug')
        .sort({ updatedAt: -1 })
        .limit(8)
        .lean(),
      CommunityPost.find({
        status: 'active',
        visibility: 'public',
        $or: [{ title: regex }, { content: regex }, { tags: regex }]
      })
        .populate('author', 'name username role avatarUrl coverUrl avatarColor level goal')
        .sort({ updatedAt: -1 })
        .limit(6)
        .lean()
    ]);

    res.json({
      query,
      topics,
      vocabulary,
      sets,
      posts,
      results: [
        ...topics.map((item) => ({ type: 'topic', item })),
        ...vocabulary.map((item) => ({ type: 'word', item })),
        ...sets.map((item) => ({ type: 'set', item })),
        ...posts.map((item) => ({ type: 'post', item }))
      ]
    });
  } catch (error) {
    next(error);
  }
}
