import { ReviewCard } from '../models/ReviewCard.js';
import { Topic } from '../models/Topic.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { VocabularySet } from '../models/VocabularySet.js';
import { calculateReviewStreak, calculateWeeklyXp } from '../services/learningMetricsService.js';
import { applySrsRating } from '../services/srsService.js';

const validRatings = ['forgot', 'hard', 'normal', 'easy'];

export async function getDueReviews(req, res, next) {
  try {
    const dueCards = await ReviewCard.find({
      user: req.user._id,
      dueAt: { $lte: new Date() }
    })
      .populate({
        path: 'vocabulary',
        populate: { path: 'topic', select: 'name nameVi icon' }
      })
      .sort({ dueAt: 1 })
      .limit(100);

    res.json({ dueCards });
  } catch (error) {
    next(error);
  }
}

export async function rateVocabulary(req, res, next) {
  try {
    const { vocabularyId, rating } = req.body;

    if (!vocabularyId || !validRatings.includes(rating)) {
      const error = new Error('vocabularyId and a valid rating are required');
      error.statusCode = 400;
      throw error;
    }

    const vocabulary = await Vocabulary.findOne({
      _id: vocabularyId,
      $or: [{ visibility: { $in: ['system', 'public'] } }, { owner: req.user._id }]
    });
    if (!vocabulary) {
      const error = new Error('Vocabulary not found');
      error.statusCode = 404;
      throw error;
    }

    let card = await ReviewCard.findOne({
      user: req.user._id,
      vocabulary: vocabularyId
    });

    if (!card) {
      card = new ReviewCard({
        user: req.user._id,
        vocabulary: vocabularyId
      });
    }

    applySrsRating(card, rating);
    await card.save();

    await card.populate({
      path: 'vocabulary',
      populate: { path: 'topic', select: 'name nameVi icon' }
    });

    res.json({ card });
  } catch (error) {
    next(error);
  }
}

export async function toggleFavorite(req, res, next) {
  try {
    const { vocabularyId } = req.params;
    const vocabulary = await Vocabulary.findOne({
      _id: vocabularyId,
      $or: [{ visibility: { $in: ['system', 'public'] } }, { owner: req.user._id }]
    });

    if (!vocabulary) {
      const error = new Error('Vocabulary not found');
      error.statusCode = 404;
      throw error;
    }

    let card = await ReviewCard.findOne({
      user: req.user._id,
      vocabulary: vocabularyId
    });

    if (!card) {
      card = new ReviewCard({
        user: req.user._id,
        vocabulary: vocabularyId,
        favorite: true
      });
    } else {
      card.favorite = !card.favorite;
    }

    await card.save();
    res.json({ favorite: card.favorite });
  } catch (error) {
    next(error);
  }
}

export async function getStats(req, res, next) {
  try {
    const accessibleVocabularyQuery = {
      $or: [{ visibility: { $in: ['system', 'public'] } }, { owner: req.user._id }]
    };
    const [learnedWords, dueToday, totalWords, reviewCards] = await Promise.all([
      ReviewCard.countDocuments({ user: req.user._id }),
      ReviewCard.countDocuments({ user: req.user._id, dueAt: { $lte: new Date() } }),
      Vocabulary.countDocuments(accessibleVocabularyQuery),
      ReviewCard.find({ user: req.user._id }).populate({
        path: 'vocabulary',
        populate: { path: 'topic', select: 'name nameVi icon' }
      })
    ]);

    const remembered = reviewCards.filter((card) => ['normal', 'easy'].includes(card.lastRating)).length;
    const accuracy = learnedWords === 0 ? 0 : Math.round((remembered / learnedWords) * 100);
    const weakMap = new Map();

    reviewCards
      .filter((card) => ['forgot', 'hard'].includes(card.lastRating))
      .forEach((card) => {
        const topic = card.vocabulary?.topic;
        if (!topic) {
          return;
        }

        const key = topic._id.toString();
        weakMap.set(key, {
          id: key,
          name: topic.name,
          nameVi: topic.nameVi,
          icon: topic.icon,
          count: (weakMap.get(key)?.count || 0) + 1
        });
      });

    const weakTopics = [...weakMap.values()].sort((a, b) => b.count - a.count).slice(0, 3);
    const [topicCount, setCount] = await Promise.all([
      Topic.countDocuments(),
      VocabularySet.countDocuments({ owner: req.user._id })
    ]);
    const weeklyXp = calculateWeeklyXp(reviewCards);

    res.json({
      stats: {
        learnedWords,
        totalWords,
        dueToday,
        accuracy,
        topicCount,
        weakTopics,
        setCount,
        streak: calculateReviewStreak(reviewCards),
        weeklyXp,
        xpWeek: weeklyXp
      }
    });
  } catch (error) {
    next(error);
  }
}
