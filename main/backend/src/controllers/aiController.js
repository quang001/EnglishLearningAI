import { ReviewCard } from '../models/ReviewCard.js';
import {
  explainVocabularyWord,
  generateFlashcards,
  generatePersonalizedPlan,
  generateQuiz,
  generateVocabularyExamples
} from '../services/aiService.js';

export async function getStudyPlan(req, res, next) {
  try {
    const cards = await ReviewCard.find({ user: req.user._id }).populate({
      path: 'vocabulary',
      populate: { path: 'topic', select: 'name nameVi icon' }
    });

    const learnedWords = cards.length;
    const dueToday = cards.filter((card) => card.dueAt <= new Date()).length;
    const remembered = cards.filter((card) => ['normal', 'easy'].includes(card.lastRating)).length;
    const accuracy = learnedWords === 0 ? 0 : Math.round((remembered / learnedWords) * 100);
    const weakTopics = [];
    const weakMap = new Map();

    cards
      .filter((card) => ['forgot', 'hard'].includes(card.lastRating))
      .forEach((card) => {
        const topic = card.vocabulary?.topic;
        if (!topic) {
          return;
        }

        const key = topic._id.toString();
        weakMap.set(key, {
          name: topic.name,
          nameVi: topic.nameVi,
          count: (weakMap.get(key)?.count || 0) + 1
        });
      });

    weakTopics.push(...[...weakMap.values()].sort((a, b) => b.count - a.count).slice(0, 3));

    const metrics = {
      learnedWords,
      dueToday,
      accuracy,
      weakTopics,
      preferences: req.user.preferences
    };

    const plan = await generatePersonalizedPlan(metrics);
    res.json({ metrics, plan });
  } catch (error) {
    next(error);
  }
}

export async function explainWord(req, res, next) {
  try {
    const result = await explainVocabularyWord({
      word: req.body.word,
      meaningVi: req.body.meaningVi || '',
      level: req.body.level || req.user.level || 'A2',
      context: req.body.context || ''
    });

    res.json({ explanation: result });
  } catch (error) {
    next(error);
  }
}

export async function createExamples(req, res, next) {
  try {
    const result = await generateVocabularyExamples({
      word: req.body.word,
      meaningVi: req.body.meaningVi || '',
      count: req.body.count || 3,
      context: req.body.context || ''
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function createFlashcards(req, res, next) {
  try {
    const result = await generateFlashcards({
      topic: req.body.topic || '',
      level: req.body.level || req.user.level || 'A2',
      words: req.body.words || [],
      count: req.body.count || 10
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function createQuiz(req, res, next) {
  try {
    const result = await generateQuiz({
      topic: req.body.topic || '',
      level: req.body.level || req.user.level || 'A2',
      words: req.body.words || [],
      count: req.body.count || 10
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}
