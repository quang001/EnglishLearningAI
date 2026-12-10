import multer from 'multer';
import mongoose from 'mongoose';
import { MemoryPalace } from '../models/MemoryPalace.js';
import { Topic } from '../models/Topic.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { VocabularySet } from '../models/VocabularySet.js';
import { analyzeRoomImages } from '../services/groqVisionService.js';
import { getRequestUser } from '../services/requestUserService.js';

export const uploadMemoryImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
      return;
    }

    cb(null, true);
  }
});

export const uploadMemoryImages = uploadMemoryImage.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 8 }
]);

function getUploadedImages(req) {
  if (Array.isArray(req.files)) {
    return req.files;
  }

  return [...(req.files?.images || []), ...(req.files?.image || [])];
}

async function findLearningSource(topicId, actor) {
  if (mongoose.Types.ObjectId.isValid(topicId)) {
    const topic = await Topic.findById(topicId);
    if (topic) {
      return { type: 'topic', topic };
    }

    const set = await VocabularySet.findOne({
      _id: topicId,
      $or: [{ visibility: { $in: ['system', 'public'] } }, { owner: actor._id }]
    });
    if (set) {
      return { type: 'set', set };
    }
  }

  const topic = await Topic.findOne({ slug: topicId });
  return topic ? { type: 'topic', topic } : null;
}

async function findSourceVocabulary(source) {
  if (source.type === 'set') {
    return Vocabulary.find({ set: source.set._id }).limit(80);
  }

  return Vocabulary.find({ topic: source.topic._id }).limit(80);
}

export async function scanSpace(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const { topicId } = req.body;
    const images = getUploadedImages(req).slice(0, 8);

    if (!topicId || !images.length) {
      const error = new Error('topicId and at least one image are required');
      error.statusCode = 400;
      throw error;
    }

    const source = await findLearningSource(topicId, actor);
    if (!source) {
      const error = new Error('Topic or vocabulary set not found');
      error.statusCode = 404;
      throw error;
    }

    const vocabulary = await findSourceVocabulary(source);
    const analysis = await analyzeRoomImages(images, vocabulary);
    const imageUrls = images.map((file, index) => `memory-palace://${Date.now()}-${index}-${file.originalname}`);
    const palace = await MemoryPalace.create({
      user: actor._id,
      topic: source.topic?._id || null,
      set: source.set?._id || null,
      imageUrl: imageUrls[0] || '',
      imageUrls,
      detectedObjects: analysis.detectedObjects,
      labels: analysis.labels,
      scene3d: analysis.scene3d
    });

    res.status(201).json({ palace });
  } catch (error) {
    next(error);
  }
}

export async function getPalaces(req, res, next) {
  try {
    const actor = await getRequestUser(req);
    const palaces = await MemoryPalace.find({ user: actor._id })
      .populate('topic', 'name nameVi icon')
      .populate('set', 'title description icon wordCount visibility')
      .sort({ createdAt: -1 });

    res.json({ palaces });
  } catch (error) {
    next(error);
  }
}
