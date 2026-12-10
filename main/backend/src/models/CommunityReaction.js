import mongoose from 'mongoose';

const communityReactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['post', 'comment'], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true },
    reaction: { type: String, enum: ['like', 'love', 'useful'], default: 'like' }
  },
  { timestamps: true }
);

communityReactionSchema.index({ user: 1, targetType: 1, target: 1 }, { unique: true });
communityReactionSchema.index({ targetType: 1, target: 1 });

export const CommunityReaction = mongoose.model('CommunityReaction', communityReactionSchema);
