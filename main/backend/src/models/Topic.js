import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    nameVi: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    icon: { type: String, default: 'book', trim: true, maxlength: 80 },
    order: { type: Number, default: 0 },
    source: { type: String, default: 'manual', trim: true, maxlength: 80 },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    }
  },
  { timestamps: true }
);

topicSchema.index({ source: 1, order: 1 });

export const Topic = mongoose.model('Topic', topicSchema);
