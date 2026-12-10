import mongoose from 'mongoose';

const vocabularySetSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    icon: { type: String, default: 'folder', trim: true, maxlength: 80 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', default: null },
    visibility: {
      type: String,
      enum: ['system', 'private', 'public'],
      default: 'private'
    },
    source: {
      type: String,
      enum: ['oxford-pdf', 'manual', 'csv', 'json', 'ai'],
      default: 'manual'
    },
    sourceRef: { type: String, default: '', maxlength: 240 },
    wordCount: { type: Number, default: 0, min: 0 },
    tags: [{ type: String, trim: true }]
  },
  { timestamps: true }
);

vocabularySetSchema.index({ owner: 1, visibility: 1 });
vocabularySetSchema.index({ source: 1, sourceRef: 1 });
vocabularySetSchema.index({ title: 'text', description: 'text', tags: 'text' });

export const VocabularySet = mongoose.model('VocabularySet', vocabularySetSchema);
