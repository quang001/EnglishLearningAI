import mongoose from 'mongoose';

const leaderboardEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    period: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'weekly' },
    periodKey: { type: String, required: true, trim: true, maxlength: 32 },
    rank: { type: Number, default: 0, min: 0 },
    xp: { type: Number, default: 0, min: 0 },
    streakDays: { type: Number, default: 0, min: 0 },
    learnedWords: { type: Number, default: 0, min: 0 },
    reviewedWords: { type: Number, default: 0, min: 0 },
    speakingMinutes: { type: Number, default: 0, min: 0 },
    writingSubmissions: { type: Number, default: 0, min: 0 },
    lastCalculatedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

leaderboardEntrySchema.index({ period: 1, periodKey: 1, rank: 1 });
leaderboardEntrySchema.index({ period: 1, periodKey: 1, user: 1 }, { unique: true });

export const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardEntrySchema);
