import { Topic } from '../models/Topic.js';
import { Vocabulary } from '../models/Vocabulary.js';

export async function getTopics(req, res, next) {
  try {
    const topics = await Topic.aggregate([
      {
        $lookup: {
          from: 'vocabularies',
          localField: '_id',
          foreignField: 'topic',
          as: 'words'
        }
      },
      {
        $project: {
          name: 1,
          nameVi: 1,
          description: 1,
          icon: 1,
          slug: 1,
          order: 1,
          source: 1,
          level: 1,
          wordCount: { $size: '$words' }
        }
      },
      { $sort: { order: 1, name: 1 } }
    ]);

    res.json({ topics });
  } catch (error) {
    next(error);
  }
}

export async function getTopicVocabulary(req, res, next) {
  try {
    const { topicId } = req.params;
    const vocabulary = await Vocabulary.find({
      topic: topicId,
      visibility: { $in: ['system', 'public'] }
    }).sort({ word: 1 });

    res.json({ vocabulary });
  } catch (error) {
    next(error);
  }
}
