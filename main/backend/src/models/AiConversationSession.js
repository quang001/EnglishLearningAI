import mongoose from 'mongoose';

const conversationMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'ai'], required: true },
    text: { type: String, required: true },
    feedbackVi: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const aiConversationSessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seedKey: { type: String, trim: true },
    title: { type: String, required: true, trim: true },
    purpose: { type: String, default: '', trim: true },
    persona: {
      name: { type: String, default: 'Emma' },
      role: { type: String, default: 'AI English tutor' },
      avatar: { type: String, default: 'teacher' },
      voiceId: { type: String, default: 'emma' }
    },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
    messages: [conversationMessageSchema],
    metrics: {
      pronunciation: { type: Number, default: 0 },
      grammar: { type: Number, default: 0 },
      fluency: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

aiConversationSessionSchema.index({ user: 1, updatedAt: -1 });
aiConversationSessionSchema.index({ seedKey: 1 }, { unique: true, sparse: true });

export const AiConversationSession = mongoose.model('AiConversationSession', aiConversationSessionSchema);

