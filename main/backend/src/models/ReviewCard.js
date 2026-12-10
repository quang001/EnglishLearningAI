import mongoose from 'mongoose';

const reviewHistorySchema = new mongoose.Schema(
  {
    rating: {
      type: String,
      enum: ['forgot', 'hard', 'normal', 'easy'],
      required: true
    },
    reviewedAt: { type: Date, default: Date.now },
    interval: { type: Number, required: true },
    easeFactor: { type: Number, required: true }
  },
  { _id: false }
);

const reviewCardSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vocabulary: { type: mongoose.Schema.Types.ObjectId, ref: 'Vocabulary', required: true },
    easeFactor: { type: Number, default: 2.5 },
    interval: { type: Number, default: 0 },
    repetitions: { type: Number, default: 0 },
    dueAt: { type: Date, default: Date.now },
    lastRating: {
      type: String,
      enum: ['forgot', 'hard', 'normal', 'easy'],
      default: 'normal'
    },
    favorite: { type: Boolean, default: false },
    history: [reviewHistorySchema]
  },
  { timestamps: true }
);

reviewCardSchema.index({ user: 1, vocabulary: 1 }, { unique: true });
reviewCardSchema.index({ user: 1, dueAt: 1 });

export const ReviewCard = mongoose.model('ReviewCard', reviewCardSchema);
