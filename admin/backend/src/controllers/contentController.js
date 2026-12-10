import { CommunityComment } from '../../../../main/backend/src/models/CommunityComment.js';
import { CommunityPost } from '../../../../main/backend/src/models/CommunityPost.js';
import { CommunityReaction } from '../../../../main/backend/src/models/CommunityReaction.js';
import { Notification } from '../../../../main/backend/src/models/Notification.js';
import { Topic } from '../../../../main/backend/src/models/Topic.js';
import { Vocabulary } from '../../../../main/backend/src/models/Vocabulary.js';
import { VocabularySet } from '../../../../main/backend/src/models/VocabularySet.js';
import { escapeRegExp, getPagination, makePagination } from '../utils/pagination.js';

const topicLevels = ['beginner', 'intermediate', 'advanced'];
const setVisibilities = ['system', 'private', 'public'];
const wordSources = ['system', 'user', 'import'];
const postStatuses = ['pending', 'active', 'rejected', 'hidden', 'archived'];

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return undefined;
  return tags.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 12);
}

function serializeTopic(topic, wordCount = null) {
  return {
    id: topic._id,
    slug: topic.slug,
    name: topic.name,
    nameVi: topic.nameVi,
    description: topic.description || '',
    icon: topic.icon,
    order: topic.order,
    source: topic.source,
    level: topic.level,
    wordCount: wordCount ?? topic.wordCount ?? 0,
    createdAt: topic.createdAt,
    updatedAt: topic.updatedAt
  };
}

function serializeSet(set) {
  return {
    id: set._id,
    title: set.title,
    description: set.description,
    icon: set.icon,
    visibility: set.visibility,
    source: set.source,
    sourceRef: set.sourceRef,
    wordCount: set.wordCount,
    tags: set.tags || [],
    owner: set.owner
      ? {
          id: set.owner._id,
          name: set.owner.name,
          email: set.owner.email
        }
      : null,
    topic: set.topic
      ? {
          id: set.topic._id,
          name: set.topic.name,
          nameVi: set.topic.nameVi
        }
      : null,
    createdAt: set.createdAt,
    updatedAt: set.updatedAt
  };
}

function serializeVocabulary(word) {
  return {
    id: word._id,
    word: word.word,
    ipa: word.ipa,
    meaningVi: word.meaningVi,
    example: word.example,
    partOfSpeech: word.partOfSpeech,
    image: word.image,
    audioUrl: word.audioUrl,
    memoryHint: word.memoryHint,
    source: word.source,
    visibility: word.visibility,
    owner: word.owner
      ? {
          id: word.owner._id,
          name: word.owner.name,
          email: word.owner.email
        }
      : null,
    topic: word.topic
      ? {
          id: word.topic._id,
          name: word.topic.name,
          nameVi: word.topic.nameVi
        }
      : null,
    set: word.set
      ? {
          id: word.set._id,
          title: word.set.title
        }
      : null,
    createdAt: word.createdAt,
    updatedAt: word.updatedAt
  };
}

function serializePost(post) {
  return {
    id: post._id,
    title: post.title,
    content: post.content,
    type: post.type,
    tags: post.tags || [],
    visibility: post.visibility,
    status: post.status,
    rejectionReason: post.rejectionReason || '',
    moderatedAt: post.moderatedAt,
    moderatedBy: post.moderatedBy
      ? {
          id: post.moderatedBy._id,
          name: post.moderatedBy.name,
          email: post.moderatedBy.email
        }
      : null,
    pinned: post.pinned,
    likeCount: post.likeCount,
    commentCount: post.commentCount,
    viewCount: post.viewCount,
    author: post.author
      ? {
          id: post.author._id,
          name: post.author.name,
          email: post.author.email
        }
      : null,
    linkedSet: post.linkedSet
      ? {
          id: post.linkedSet._id,
          title: post.linkedSet.title
        }
      : null,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt
  };
}

async function notifyPostAuthor(post, type, title, body) {
  if (!post.author?._id) return;

  await Notification.create({
    user: post.author._id,
    type,
    title,
    body,
    action: { view: 'community' },
    metadata: {
      postId: post._id,
      postTitle: post.title
    }
  });
}

export async function listTopics(req, res, next) {
  try {
    const topics = await Topic.find().sort({ order: 1, nameVi: 1 });
    const counts = await Vocabulary.aggregate([{ $group: { _id: '$topic', count: { $sum: 1 } } }]);
    const countMap = Object.fromEntries(counts.map((item) => [String(item._id), item.count]));

    res.json({
      topics: topics.map((topic) => serializeTopic(topic, countMap[String(topic._id)] || 0))
    });
  } catch (error) {
    next(error);
  }
}

export async function createTopic(req, res, next) {
  try {
    const { slug, name, nameVi, description = '', icon = 'book', order = 0, source = 'manual', level = 'beginner' } = req.body;

    if (!slug?.trim() || !name?.trim() || !nameVi?.trim()) {
      const error = new Error('Slug, name and Vietnamese name are required');
      error.statusCode = 400;
      throw error;
    }

    const topic = await Topic.create({
      slug: slug.trim().toLowerCase(),
      name: name.trim(),
      nameVi: nameVi.trim(),
      description: String(description || '').trim(),
      icon: String(icon || 'book').trim(),
      order: Number(order || 0),
      source: String(source || 'manual').trim(),
      level: topicLevels.includes(level) ? level : 'beginner'
    });

    res.status(201).json({ topic: serializeTopic(topic, 0) });
  } catch (error) {
    if (error.code === 11000) {
      error.message = 'Topic slug already exists';
      error.statusCode = 409;
    }
    next(error);
  }
}

export async function updateTopic(req, res, next) {
  try {
    const updates = {};
    const { name, nameVi, description, icon, order, source, level } = req.body;

    if (typeof name === 'string' && name.trim()) updates.name = name.trim();
    if (typeof nameVi === 'string' && nameVi.trim()) updates.nameVi = nameVi.trim();
    if (typeof description === 'string') updates.description = description.trim();
    if (typeof icon === 'string' && icon.trim()) updates.icon = icon.trim();
    if (order !== undefined) updates.order = Number(order || 0);
    if (typeof source === 'string' && source.trim()) updates.source = source.trim();
    if (typeof level === 'string' && topicLevels.includes(level)) updates.level = level;

    const topic = await Topic.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!topic) {
      const error = new Error('Topic not found');
      error.statusCode = 404;
      throw error;
    }

    const wordCount = await Vocabulary.countDocuments({ topic: topic._id });
    res.json({ topic: serializeTopic(topic, wordCount) });
  } catch (error) {
    next(error);
  }
}

export async function deleteTopic(req, res, next) {
  try {
    const topic = await Topic.findById(req.params.id);
    if (!topic) {
      const error = new Error('Topic not found');
      error.statusCode = 404;
      throw error;
    }

    const [wordCount, setCount] = await Promise.all([
      Vocabulary.countDocuments({ topic: topic._id }),
      VocabularySet.countDocuments({ topic: topic._id })
    ]);

    if (wordCount || setCount) {
      const error = new Error('Cannot delete a topic that still has vocabulary or sets');
      error.statusCode = 409;
      throw error;
    }

    await topic.deleteOne();
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function listSets(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query, { limit: 20, maxLimit: 100 });
    const query = {};

    if (req.query.visibility && setVisibilities.includes(req.query.visibility)) {
      query.visibility = req.query.visibility;
    }

    if (req.query.q) {
      const term = new RegExp(escapeRegExp(req.query.q), 'i');
      query.$or = [{ title: term }, { description: term }, { tags: term }];
    }

    const [sets, total] = await Promise.all([
      VocabularySet.find(query)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('owner', 'name email')
        .populate('topic', 'name nameVi'),
      VocabularySet.countDocuments(query)
    ]);

    res.json({
      sets: sets.map(serializeSet),
      pagination: makePagination({ page, limit, total })
    });
  } catch (error) {
    next(error);
  }
}

export async function updateSet(req, res, next) {
  try {
    const updates = {};
    const { title, description, visibility, tags } = req.body;

    if (typeof title === 'string' && title.trim()) updates.title = title.trim();
    if (typeof description === 'string') updates.description = description.trim();
    if (typeof visibility === 'string' && setVisibilities.includes(visibility)) updates.visibility = visibility;

    const nextTags = normalizeTags(tags);
    if (nextTags) updates.tags = nextTags;

    const set = await VocabularySet.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    })
      .populate('owner', 'name email')
      .populate('topic', 'name nameVi');

    if (!set) {
      const error = new Error('Vocabulary set not found');
      error.statusCode = 404;
      throw error;
    }

    res.json({ set: serializeSet(set) });
  } catch (error) {
    next(error);
  }
}

export async function listVocabulary(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query, { limit: 20, maxLimit: 100 });
    const query = {};

    if (req.query.source && wordSources.includes(req.query.source)) query.source = req.query.source;
    if (req.query.visibility && setVisibilities.includes(req.query.visibility)) query.visibility = req.query.visibility;
    if (req.query.topic) query.topic = req.query.topic;
    if (req.query.set) query.set = req.query.set;

    if (req.query.q) {
      const term = new RegExp(escapeRegExp(req.query.q), 'i');
      query.$or = [{ word: term }, { meaningVi: term }, { example: term }, { partOfSpeech: term }];
    }

    const [words, total] = await Promise.all([
      Vocabulary.find(query)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('owner', 'name email')
        .populate('topic', 'name nameVi')
        .populate('set', 'title'),
      Vocabulary.countDocuments(query)
    ]);

    res.json({
      vocabulary: words.map(serializeVocabulary),
      pagination: makePagination({ page, limit, total })
    });
  } catch (error) {
    next(error);
  }
}

export async function createVocabulary(req, res, next) {
  try {
    const {
      word,
      meaningVi,
      ipa = '',
      example = '',
      partOfSpeech = '',
      image = 'ABC',
      memoryHint = '',
      source = 'system',
      visibility = 'system',
      topicId = null,
      setId = null
    } = req.body;

    if (!word?.trim() || !meaningVi?.trim()) {
      const error = new Error('Word and Vietnamese meaning are required');
      error.statusCode = 400;
      throw error;
    }

    const vocabulary = await Vocabulary.create({
      word: word.trim(),
      meaningVi: meaningVi.trim(),
      ipa: String(ipa || '').trim(),
      example: String(example || '').trim(),
      partOfSpeech: String(partOfSpeech || '').trim(),
      image: String(image || 'ABC').trim() || 'ABC',
      memoryHint: String(memoryHint || '').trim(),
      source: wordSources.includes(source) ? source : 'system',
      visibility: setVisibilities.includes(visibility) ? visibility : 'system',
      topic: topicId || undefined,
      set: setId || undefined
    });

    if (setId) {
      await VocabularySet.updateOne({ _id: setId }, { $inc: { wordCount: 1 } });
    }

    const populated = await Vocabulary.findById(vocabulary._id).populate('topic', 'name nameVi').populate('set', 'title');
    res.status(201).json({ vocabulary: serializeVocabulary(populated) });
  } catch (error) {
    next(error);
  }
}

export async function updateVocabulary(req, res, next) {
  try {
    const allowed = ['word', 'meaningVi', 'ipa', 'example', 'partOfSpeech', 'image', 'audioUrl', 'memoryHint', 'visibility', 'source'];
    const updates = {};

    allowed.forEach((field) => {
      if (req.body[field] === undefined) return;
      if (field === 'visibility' && !setVisibilities.includes(req.body[field])) return;
      if (field === 'source' && !wordSources.includes(req.body[field])) return;
      updates[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
    });

    const vocabulary = await Vocabulary.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    })
      .populate('owner', 'name email')
      .populate('topic', 'name nameVi')
      .populate('set', 'title');

    if (!vocabulary) {
      const error = new Error('Vocabulary not found');
      error.statusCode = 404;
      throw error;
    }

    res.json({ vocabulary: serializeVocabulary(vocabulary) });
  } catch (error) {
    next(error);
  }
}

export async function deleteVocabulary(req, res, next) {
  try {
    const vocabulary = await Vocabulary.findById(req.params.id);

    if (!vocabulary) {
      const error = new Error('Vocabulary not found');
      error.statusCode = 404;
      throw error;
    }

    const setId = vocabulary.set;
    await vocabulary.deleteOne();

    if (setId) {
      await VocabularySet.updateOne({ _id: setId }, { $inc: { wordCount: -1 } });
    }

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function listCommunityPosts(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query, { limit: 20, maxLimit: 100 });
    const query = {};

    if (req.query.status && postStatuses.includes(req.query.status)) {
      query.status = req.query.status;
    }

    if (req.query.q) {
      const term = new RegExp(escapeRegExp(req.query.q), 'i');
      query.$or = [{ title: term }, { content: term }, { tags: term }];
    }

    const [posts, total] = await Promise.all([
      CommunityPost.find(query)
        .sort({ pinned: -1, updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('author', 'name email')
        .populate('linkedSet', 'title')
        .populate('moderatedBy', 'name email'),
      CommunityPost.countDocuments(query)
    ]);

    res.json({
      posts: posts.map(serializePost),
      pagination: makePagination({ page, limit, total })
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCommunityPost(req, res, next) {
  try {
    const updates = {};
    const { status, pinned, visibility, rejectionReason = '' } = req.body;

    if (typeof status === 'string' && postStatuses.includes(status)) {
      updates.status = status;
      updates.moderatedBy = req.user._id;
      updates.moderatedAt = new Date();

      if (status === 'rejected') {
        const reason = String(rejectionReason || '').trim();
        if (!reason) {
          const error = new Error('Rejection reason is required');
          error.statusCode = 400;
          throw error;
        }
        updates.rejectionReason = reason.slice(0, 500);
        updates.pinned = false;
      }

      if (status === 'active') {
        updates.rejectionReason = '';
      }
    }
    if (typeof pinned === 'boolean') updates.pinned = pinned;
    if (typeof visibility === 'string' && ['public', 'private'].includes(visibility)) updates.visibility = visibility;

    const post = await CommunityPost.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    })
      .populate('author', 'name email')
      .populate('linkedSet', 'title')
      .populate('moderatedBy', 'name email');

    if (!post) {
      const error = new Error('Community post not found');
      error.statusCode = 404;
      throw error;
    }

    if (updates.status === 'active') {
      await notifyPostAuthor(
        post,
        'community-approved',
        'Bài viết đã được duyệt',
        `Bài "${post.title}" đã được duyệt và hiển thị trong cộng đồng.`
      );
    }

    if (updates.status === 'rejected') {
      await notifyPostAuthor(
        post,
        'community-rejected',
        'Bài viết bị từ chối',
        `Bài "${post.title}" bị từ chối. Lý do: ${post.rejectionReason}`
      );
    }

    res.json({ post: serializePost(post) });
  } catch (error) {
    next(error);
  }
}

export async function deleteCommunityPost(req, res, next) {
  try {
    const { reason = '' } = req.body || {};
    const post = await CommunityPost.findById(req.params.id).populate('author', 'name email');

    if (!post) {
      const error = new Error('Community post not found');
      error.statusCode = 404;
      throw error;
    }

    await notifyPostAuthor(
      post,
      'community-deleted',
      'Bài viết đã bị xóa',
      `Bài "${post.title}" đã bị quản trị viên xóa.${String(reason).trim() ? ` Lý do: ${String(reason).trim().slice(0, 500)}` : ''}`
    );

    await Promise.all([
      CommunityComment.deleteMany({ post: post._id }),
      CommunityReaction.deleteMany({ targetType: 'post', target: post._id }),
      CommunityPost.deleteOne({ _id: post._id })
    ]);

    res.json({ ok: true, deletedId: req.params.id });
  } catch (error) {
    next(error);
  }
}
