import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import multer from 'multer';
import { File } from '../models/File.js';
import { storeUploadedImage } from '../services/mediaService.js';

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
      return;
    }

    cb(null, true);
  }
}).single('image');

export function uploadImageData(req, res, next) {
  Promise.resolve()
    .then(async () => {
    if (!req.file) {
      const error = new Error('image file is required');
      error.statusCode = 400;
      throw error;
    }

    const storedImage = await storeUploadedImage(req.file, {
      folder: `vocabai/${req.user?._id || 'anonymous'}`
    });
    const image = storedImage.image;
    let file = null;

    if (mongoose.connection.readyState === 1) {
      file = await File.create({
        owner: req.user?._id || null,
        purpose: req.body?.purpose || 'image',
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        storageProvider: storedImage.storageProvider,
        url: storedImage.url,
        publicId: storedImage.publicId,
        checksum: createHash('sha256').update(req.file.buffer).digest('hex'),
        metadata: {
          source: 'media-upload'
        }
      });
    }

    res.status(201).json({
      image,
      file: file
        ? {
            id: file._id,
            purpose: file.purpose,
            mimeType: file.mimeType,
            size: file.size,
            url: file.url,
            createdAt: file.createdAt
          }
        : null,
      persisted: Boolean(file)
    });
    })
    .catch(next);
}
