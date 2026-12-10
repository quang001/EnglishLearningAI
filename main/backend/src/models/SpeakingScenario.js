import mongoose from 'mongoose';

const tutorSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Emma' },
    avatar: { type: String, default: 'teacher' },
    voiceId: { type: String, default: 'emma' },
    accent: { type: String, default: 'US' },
    gender: { type: String, enum: ['female', 'male', 'neutral'], default: 'female' }
  },
  { _id: false }
);

const speakingScenarioSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    seedKey: { type: String, trim: true },
    description: { type: String, required: true, trim: true },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', default: null },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    situation: { type: String, default: '' },
    goals: [{ type: String }],
    suggestedVocabulary: [{ type: String }],
    tutor: { type: tutorSchema, default: () => ({}) },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

speakingScenarioSchema.index({ active: 1, level: 1, createdAt: -1 });
speakingScenarioSchema.index({ seedKey: 1 }, { unique: true, sparse: true });

export const SpeakingScenario = mongoose.model('SpeakingScenario', speakingScenarioSchema);
