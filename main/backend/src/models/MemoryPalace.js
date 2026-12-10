import mongoose from 'mongoose';

const detectedObjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    confidence: { type: Number, default: 0.8 },
    viewIndex: { type: Number, default: 0 },
    box: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      width: { type: Number, default: 0 },
      height: { type: Number, default: 0 }
    },
    position3d: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      z: { type: Number, default: 0 }
    }
  },
  { _id: false }
);

const labelSchema = new mongoose.Schema(
  {
    word: { type: String, required: true },
    meaningVi: { type: String, default: '' },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, default: 0 },
    icon: { type: String, default: '📍' }
  },
  { _id: false }
);

const sceneObjectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    word: { type: String, required: true },
    meaningVi: { type: String, default: '' },
    icon: { type: String, default: '📍' },
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      z: { type: Number, required: true }
    },
    scale: {
      x: { type: Number, default: 1 },
      y: { type: Number, default: 1 },
      z: { type: Number, default: 1 }
    },
    color: { type: String, default: '#10b981' }
  },
  { _id: false }
);

const scene3dSchema = new mongoose.Schema(
  {
    room: {
      width: { type: Number, default: 8 },
      height: { type: Number, default: 3.2 },
      depth: { type: Number, default: 7 }
    },
    imageCount: { type: Number, default: 0 },
    reconstructionMode: {
      type: String,
      enum: ['ai-estimated', 'fallback-estimated'],
      default: 'fallback-estimated'
    },
    objects: [sceneObjectSchema]
  },
  { _id: false }
);

const memoryPalaceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', default: null },
    set: { type: mongoose.Schema.Types.ObjectId, ref: 'VocabularySet', default: null },
    imageUrl: { type: String, default: '' },
    imageUrls: [{ type: String }],
    detectedObjects: [detectedObjectSchema],
    labels: [labelSchema],
    scene3d: { type: scene3dSchema, default: () => ({}) }
  },
  { timestamps: true }
);

export const MemoryPalace = mongoose.model('MemoryPalace', memoryPalaceSchema);
