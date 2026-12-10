import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['review', 'weak-topic', 'community-approved', 'community-rejected', 'community-deleted', 'account', 'security'],
      default: 'account'
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    body: { type: String, default: '', trim: true, maxlength: 1000 },
    action: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    read: { type: Boolean, default: false },
    readAt: { type: Date, default: null },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({})
    }
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, read: 1, createdAt: -1 });
notificationSchema.index({ user: 1, type: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
