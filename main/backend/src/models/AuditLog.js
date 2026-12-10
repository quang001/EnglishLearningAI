import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    requestId: { type: String, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    action: { type: String, required: true, trim: true, maxlength: 240 },
    method: { type: String, required: true, trim: true, maxlength: 12 },
    path: { type: String, required: true, trim: true, maxlength: 500 },
    statusCode: { type: Number, required: true },
    ip: { type: String, default: '', trim: true, maxlength: 80 },
    userAgent: { type: String, default: '', trim: true, maxlength: 500 },
    metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
