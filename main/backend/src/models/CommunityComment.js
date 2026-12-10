import mongoose from 'mongoose';

const communityCommentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'CommunityPost', required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seedKey: { type: String, trim: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'CommunityComment', default: null },
    content: { type: String, required: true, trim: true },
    status: { type: String, enum: ['active', 'hidden'], default: 'active' },
    likeCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

communityCommentSchema.index({ post: 1, createdAt: 1 });
communityCommentSchema.index({ author: 1, createdAt: -1 });
communityCommentSchema.index({ seedKey: 1 }, { unique: true, sparse: true });

export const CommunityComment = mongoose.model('CommunityComment', communityCommentSchema);
