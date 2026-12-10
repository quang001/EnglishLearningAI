import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const preferencesSchema = new mongoose.Schema(
  {
    dailyNewWords: { type: Number, default: 10, min: 1, max: 200 },
    dailyReviewWords: { type: Number, default: 20, min: 1, max: 500 },
    reminderTime: { type: String, default: '20:00' },
    interfaceLanguage: { type: String, enum: ['vi', 'en'], default: 'vi' },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
    notificationsEnabled: { type: Boolean, default: true }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    passwordHash: { type: String, required: true },
    username: {
      type: String,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 32,
      match: /^[a-z0-9_-]+$/
    },
    role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
    status: { type: String, enum: ['active', 'locked', 'deleted'], default: 'active' },
    lockedAt: { type: Date, default: null },
    lockedReason: { type: String, default: '', trim: true, maxlength: 500 },
    deletedAt: { type: Date, default: null },
    emailVerified: { type: Boolean, default: false },
    emailVerifiedAt: { type: Date, default: null },
    emailVerificationTokenHash: { type: String, default: '', trim: true },
    emailVerificationExpiresAt: { type: Date, default: null },
    passwordResetTokenHash: { type: String, default: '', trim: true },
    passwordResetExpiresAt: { type: Date, default: null },
    failedLoginAttempts: { type: Number, default: 0, min: 0 },
    loginLockLevel: { type: Number, default: 0, min: 0 },
    loginLockUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    lastSeenAt: { type: Date, default: null },
    avatarUrl: { type: String, default: '', maxlength: 6 * 1024 * 1024 },
    coverUrl: { type: String, default: '', maxlength: 6 * 1024 * 1024 },
    avatarColor: { type: String, enum: ['emerald', 'amber', 'violet', 'zinc'], default: 'emerald' },
    bio: { type: String, default: '', trim: true, maxlength: 240 },
    level: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], default: 'A2' },
    goal: { type: String, default: 'Remember vocabulary longer', trim: true, maxlength: 160 },
    refreshTokens: [{ type: String }],
    preferences: { type: preferencesSchema, default: () => ({}) }
  },
  { timestamps: true }
);

userSchema.index({ username: 1 }, { unique: true, sparse: true });
userSchema.index({ emailVerificationTokenHash: 1 }, { sparse: true });
userSchema.index({ passwordResetTokenHash: 1 }, { sparse: true });
userSchema.index({ name: 'text', email: 'text', username: 'text', bio: 'text' });

userSchema.statics.hashPassword = async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);


