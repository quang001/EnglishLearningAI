import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 60 },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    permissions: [{ type: String, trim: true, lowercase: true }],
    system: { type: Boolean, default: false }
  },
  { timestamps: true }
);

roleSchema.index({ key: 1, system: 1 });

export const Role = mongoose.model('Role', roleSchema);
