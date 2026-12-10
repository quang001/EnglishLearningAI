import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['active', 'revoked'], default: 'active', index: true },
    ip: { type: String, default: '', trim: true, maxlength: 80 },
    userAgent: { type: String, default: '', trim: true, maxlength: 500 },
    lastSeenAt: { type: Date, default: Date.now },
    revokedAt: { type: Date, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
  },
  { timestamps: true }
);

sessionSchema.index({ user: 1, status: 1, lastSeenAt: -1 });

export const Session = mongoose.model('Session', sessionSchema);
