import mongoose from 'mongoose';

const permissionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    group: { type: String, default: 'general', trim: true, lowercase: true, maxlength: 80 }
  },
  { timestamps: true }
);

permissionSchema.index({ group: 1, key: 1 });

export const Permission = mongoose.model('Permission', permissionSchema);
