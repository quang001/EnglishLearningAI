import mongoose from 'mongoose';

const migrationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    appliedAt: { type: Date, default: Date.now },
    checksum: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

export const Migration = mongoose.model('Migration', migrationSchema);
