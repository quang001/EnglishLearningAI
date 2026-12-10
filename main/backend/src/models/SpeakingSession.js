import mongoose from 'mongoose';

const speakingMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'ai'], required: true },
    text: { type: String, required: true },
    feedbackVi: { type: String, default: '' },
    pronunciationScore: { type: Number, default: null },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const speakingMetricsSchema = new mongoose.Schema(
  {
    pronunciation: { type: Number, default: 0 },
    grammar: { type: Number, default: 0 },
    fluency: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    durationSec: { type: Number, default: 0 }
  },
  { _id: false }
);

const speakingSessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scenario: { type: mongoose.Schema.Types.ObjectId, ref: 'SpeakingScenario', required: true },
    seedKey: { type: String, trim: true },
    tutorSnapshot: {
      name: { type: String, default: '' },
      avatar: { type: String, default: '' },
      voiceId: { type: String, default: '' },
      accent: { type: String, default: '' },
      gender: { type: String, default: '' }
    },
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    messages: [speakingMessageSchema],
    metrics: { type: speakingMetricsSchema, default: () => ({}) },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

speakingSessionSchema.index({ user: 1, createdAt: -1 });
speakingSessionSchema.index({ scenario: 1, createdAt: -1 });
speakingSessionSchema.index({ seedKey: 1 }, { unique: true, sparse: true });

export const SpeakingSession = mongoose.model('SpeakingSession', speakingSessionSchema);
