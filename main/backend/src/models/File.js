import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    purpose: {
      type: String,
      enum: ['avatar', 'cover', 'flashcard-image', 'vocabulary-image', 'memory-palace', 'attachment', 'image'],
      default: 'image',
      index: true
    },
    originalName: { type: String, required: true, trim: true, maxlength: 240 },
    mimeType: { type: String, required: true, trim: true, maxlength: 120 },
    size: { type: Number, required: true, min: 0 },
    storageProvider: { type: String, enum: ['inline-data-url', 'cloudinary', 'minio'], default: 'inline-data-url' },
    url: { type: String, required: true, maxlength: 6 * 1024 * 1024 },
    publicId: { type: String, default: '', trim: true },
    checksum: { type: String, default: '', trim: true, index: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
  },
  { timestamps: true }
);

fileSchema.index({ owner: 1, purpose: 1, createdAt: -1 });
fileSchema.index({ mimeType: 1, size: 1 });

export const File = mongoose.model('File', fileSchema);
