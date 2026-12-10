import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['image', 'video', 'link'], default: 'link' },
    url: { type: String, required: true },
    alt: { type: String, default: '' }
  },
  { _id: false }
);

const communityPostSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seedKey: { type: String, trim: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['tip', 'set-share', 'question', 'milestone', 'speaking-room'],
      default: 'tip'
    },
    linkedSet: { type: mongoose.Schema.Types.ObjectId, ref: 'VocabularySet', default: null },
    tags: [{ type: String, trim: true }],
    media: [mediaSchema],
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },
    status: { type: String, enum: ['pending', 'active', 'rejected', 'hidden', 'archived'], default: 'pending' },
    rejectionReason: { type: String, default: '', trim: true, maxlength: 500 },
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    moderatedAt: { type: Date, default: null },
    pinned: { type: Boolean, default: false },
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

communityPostSchema.index({ status: 1, visibility: 1, pinned: -1, updatedAt: -1 });
communityPostSchema.index({ author: 1, createdAt: -1 });
communityPostSchema.index({ tags: 1 });
communityPostSchema.index({ seedKey: 1 }, { unique: true, sparse: true });
communityPostSchema.index({ title: 'text', content: 'text', tags: 'text' });

export const CommunityPost = mongoose.model('CommunityPost', communityPostSchema);
