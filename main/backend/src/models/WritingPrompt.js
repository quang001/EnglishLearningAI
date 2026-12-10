import mongoose from 'mongoose';

const writingPromptSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    seedKey: { type: String, trim: true },
    description: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['work-email', 'ielts', 'daily-journal', 'picture-description'],
      default: 'daily-journal'
    },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    targetWords: { type: Number, default: 80 },
    tags: [{ type: String, trim: true }],
    sampleAnswer: { type: String, default: '' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

writingPromptSchema.index({ active: 1, type: 1, level: 1 });
writingPromptSchema.index({ seedKey: 1 }, { unique: true, sparse: true });

export const WritingPrompt = mongoose.model('WritingPrompt', writingPromptSchema);
