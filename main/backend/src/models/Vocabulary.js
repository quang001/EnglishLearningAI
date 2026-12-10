import mongoose from 'mongoose';

const vocabularySchema = new mongoose.Schema(
  {
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
    set: { type: mongoose.Schema.Types.ObjectId, ref: 'VocabularySet' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    word: { type: String, required: true, trim: true, maxlength: 120 },
    ipa: { type: String, default: '', trim: true, maxlength: 120 },
    meaningVi: { type: String, required: true, trim: true, maxlength: 240 },
    example: { type: String, default: '', trim: true, maxlength: 500 },
    partOfSpeech: { type: String, default: '', trim: true, maxlength: 80 },
    image: { type: String, default: 'ABC', maxlength: 6 * 1024 * 1024 },
    audioUrl: { type: String, default: '', maxlength: 2048 },
    memoryHint: { type: String, default: '', maxlength: 500 },
    source: {
      type: String,
      enum: ['system', 'user', 'import'],
      default: 'system'
    },
    sourceRef: { type: String, default: '' },
    visibility: {
      type: String,
      enum: ['system', 'private', 'public'],
      default: 'system'
    }
  },
  { timestamps: true }
);

vocabularySchema.index({ topic: 1, word: 1, sourceRef: 1 });
vocabularySchema.index({ set: 1, word: 1 });
vocabularySchema.index({ owner: 1, visibility: 1 });
vocabularySchema.index({ word: 'text', meaningVi: 'text', example: 'text', memoryHint: 'text' });

export const Vocabulary = mongoose.model('Vocabulary', vocabularySchema);
