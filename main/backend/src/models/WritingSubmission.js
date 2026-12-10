import mongoose from 'mongoose';

const correctionSchema = new mongoose.Schema(
  {
    original: { type: String, required: true },
    suggestion: { type: String, required: true },
    reasonVi: { type: String, default: '' }
  },
  { _id: false }
);

const writingFeedbackSchema = new mongoose.Schema(
  {
    summaryVi: { type: String, default: '' },
    grammarVi: { type: String, default: '' },
    vocabularyVi: { type: String, default: '' },
    nextSteps: [{ type: String }],
    corrections: [correctionSchema]
  },
  { _id: false }
);

const writingSubmissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    prompt: { type: mongoose.Schema.Types.ObjectId, ref: 'WritingPrompt', required: true },
    seedKey: { type: String, trim: true },
    text: { type: String, required: true },
    wordCount: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    band: { type: String, default: 'A1' },
    status: { type: String, enum: ['draft', 'reviewed'], default: 'reviewed' },
    feedback: { type: writingFeedbackSchema, default: () => ({}) }
  },
  { timestamps: true }
);

writingSubmissionSchema.index({ user: 1, createdAt: -1 });
writingSubmissionSchema.index({ prompt: 1, createdAt: -1 });
writingSubmissionSchema.index({ seedKey: 1 }, { unique: true, sparse: true });

export const WritingSubmission = mongoose.model('WritingSubmission', writingSubmissionSchema);
