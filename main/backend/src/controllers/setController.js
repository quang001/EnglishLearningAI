import { ReviewCard } from '../models/ReviewCard.js';
import { VocabularySet } from '../models/VocabularySet.js';
import { Vocabulary } from '../models/Vocabulary.js';

function canEditSet(set, user) {
  return set.owner && set.owner.toString() === user._id.toString();
}

export async function getSets(req, res, next) {
  try {
    const scope = req.query.scope || 'all';
    const query =
      scope === 'mine'
        ? { owner: req.user._id }
        : {
            $or: [
              { visibility: 'system' },
              { visibility: 'public' },
              { owner: req.user._id }
            ]
          };

    const sets = await VocabularySet.find(query)
      .populate('topic', 'name nameVi icon slug')
      .sort({ visibility: 1, updatedAt: -1 });

    res.json({ sets });
  } catch (error) {
    next(error);
  }
}

export async function createSet(req, res, next) {
  try {
    const { title, description = '', icon = 'folder', visibility = 'private', tags = [] } = req.body;

    if (!title) {
      const error = new Error('Set title is required');
      error.statusCode = 400;
      throw error;
    }

    const set = await VocabularySet.create({
      title,
      description,
      icon,
      visibility: visibility === 'public' ? 'public' : 'private',
      owner: req.user._id,
      source: 'manual',
      tags
    });

    res.status(201).json({ set });
  } catch (error) {
    next(error);
  }
}

export async function getSetDetail(req, res, next) {
  try {
    const set = await VocabularySet.findById(req.params.setId).populate('topic', 'name nameVi icon slug');

    if (!set) {
      const error = new Error('Vocabulary set not found');
      error.statusCode = 404;
      throw error;
    }

    const isOwner = canEditSet(set, req.user);
    if (set.visibility === 'private' && !isOwner) {
      const error = new Error('You do not have access to this vocabulary set');
      error.statusCode = 403;
      throw error;
    }

    const words = await Vocabulary.find({ set: set._id }).sort({ createdAt: 1, word: 1 });
    res.json({ set, words });
  } catch (error) {
    next(error);
  }
}

export async function updateSet(req, res, next) {
  try {
    const set = await VocabularySet.findById(req.params.setId);

    if (!set) {
      const error = new Error('Vocabulary set not found');
      error.statusCode = 404;
      throw error;
    }

    if (!canEditSet(set, req.user)) {
      const error = new Error('Only the owner can update this vocabulary set');
      error.statusCode = 403;
      throw error;
    }

    const allowed = ['title', 'description', 'icon', 'visibility', 'tags'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        set[field] = field === 'visibility' && req.body[field] !== 'public' ? 'private' : req.body[field];
      }
    });

    await set.save();
    res.json({ set });
  } catch (error) {
    next(error);
  }
}

export async function addWordToSet(req, res, next) {
  try {
    const set = await VocabularySet.findById(req.params.setId);

    if (!set) {
      const error = new Error('Vocabulary set not found');
      error.statusCode = 404;
      throw error;
    }

    if (!canEditSet(set, req.user)) {
      const error = new Error('Only the owner can add words to this vocabulary set');
      error.statusCode = 403;
      throw error;
    }

    const { word, meaningVi, ipa = '', example = '', partOfSpeech = '', image = 'ABC' } = req.body;

    if (!word || !meaningVi) {
      const error = new Error('word and meaningVi are required');
      error.statusCode = 400;
      throw error;
    }

    const vocabulary = await Vocabulary.create({
      set: set._id,
      owner: req.user._id,
      word,
      ipa,
      meaningVi,
      example,
      partOfSpeech,
      image,
      source: 'user',
      visibility: set.visibility
    });

    set.wordCount += 1;
    await set.save();

    res.status(201).json({ vocabulary, set });
  } catch (error) {
    next(error);
  }
}

export async function updateSetWord(req, res, next) {
  try {
    const set = await VocabularySet.findById(req.params.setId);

    if (!set) {
      const error = new Error('Vocabulary set not found');
      error.statusCode = 404;
      throw error;
    }

    if (!canEditSet(set, req.user)) {
      const error = new Error('Only the owner can update words in this vocabulary set');
      error.statusCode = 403;
      throw error;
    }

    const vocabulary = await Vocabulary.findOne({
      _id: req.params.wordId,
      set: set._id,
      owner: req.user._id
    });

    if (!vocabulary) {
      const error = new Error('Vocabulary word not found');
      error.statusCode = 404;
      throw error;
    }

    ['word', 'meaningVi', 'ipa', 'example', 'partOfSpeech', 'image'].forEach((field) => {
      if (req.body[field] !== undefined) {
        vocabulary[field] = req.body[field];
      }
    });

    await vocabulary.save();
    res.json({ vocabulary });
  } catch (error) {
    next(error);
  }
}

export async function deleteSet(req, res, next) {
  try {
    const set = await VocabularySet.findById(req.params.setId);

    if (!set) {
      const error = new Error('Vocabulary set not found');
      error.statusCode = 404;
      throw error;
    }

    if (!canEditSet(set, req.user)) {
      const error = new Error('Only the owner can delete this vocabulary set');
      error.statusCode = 403;
      throw error;
    }

    const words = await Vocabulary.find({ set: set._id, owner: req.user._id }).select('_id');
    const wordIds = words.map((word) => word._id);

    await Promise.all([
      Vocabulary.deleteMany({ set: set._id, owner: req.user._id }),
      wordIds.length ? ReviewCard.deleteMany({ vocabulary: { $in: wordIds } }) : Promise.resolve(),
      VocabularySet.deleteOne({ _id: set._id })
    ]);

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function deleteSetWord(req, res, next) {
  try {
    const set = await VocabularySet.findById(req.params.setId);

    if (!set) {
      const error = new Error('Vocabulary set not found');
      error.statusCode = 404;
      throw error;
    }

    if (!canEditSet(set, req.user)) {
      const error = new Error('Only the owner can delete words in this vocabulary set');
      error.statusCode = 403;
      throw error;
    }

    const deleted = await Vocabulary.findOneAndDelete({
      _id: req.params.wordId,
      set: set._id,
      owner: req.user._id
    });

    if (!deleted) {
      const error = new Error('Vocabulary word not found');
      error.statusCode = 404;
      throw error;
    }

    await ReviewCard.deleteMany({ vocabulary: deleted._id });
    set.wordCount = await Vocabulary.countDocuments({ set: set._id });
    await set.save();

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}
