import OpenAI from 'openai';
import { env } from '../config/env.js';

const palette = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#64748b'];

const knownObjectPresets = {
  bed: { position: { x: -2.25, y: 0.34, z: 1.45 }, scale: { x: 2.7, y: 0.62, z: 1.55 }, color: '#60a5fa' },
  pillow: { position: { x: -2.75, y: 0.88, z: 1.05 }, scale: { x: 0.72, y: 0.22, z: 0.48 }, color: '#e0f2fe' },
  blanket: { position: { x: -2.05, y: 0.78, z: 1.58 }, scale: { x: 1.55, y: 0.12, z: 1.02 }, color: '#34d399' },
  mattress: { position: { x: -2.25, y: 0.62, z: 1.45 }, scale: { x: 2.48, y: 0.24, z: 1.36 }, color: '#f8fafc' },
  lamp: { position: { x: -0.7, y: 0.82, z: 1.82 }, scale: { x: 0.36, y: 1.22, z: 0.36 }, color: '#facc15' },
  mirror: { position: { x: -3.88, y: 1.48, z: 0.25 }, scale: { x: 0.88, y: 1.42, z: 0.1 }, color: '#c4b5fd' },
  curtain: { position: { x: 3.78, y: 1.58, z: -1.45 }, scale: { x: 1.35, y: 1.85, z: 0.12 }, color: '#fb7185' },
  wardrobe: { position: { x: -3.15, y: 1.02, z: -1.25 }, scale: { x: 1.24, y: 2.05, z: 0.74 }, color: '#92400e' },
  closet: { position: { x: -3.15, y: 1.02, z: -1.25 }, scale: { x: 1.24, y: 2.05, z: 0.74 }, color: '#92400e' },
  carpet: { position: { x: 0.4, y: 0.03, z: 0.55 }, scale: { x: 2.6, y: 0.04, z: 1.6 }, color: '#a7f3d0' },
  desk: { position: { x: 2.0, y: 0.58, z: 1.2 }, scale: { x: 1.65, y: 0.82, z: 0.86 }, color: '#d97706' },
  chair: { position: { x: 0.75, y: 0.52, z: 1.3 }, scale: { x: 0.72, y: 0.92, z: 0.72 }, color: '#14b8a6' },
  laptop: { position: { x: 2.08, y: 1.05, z: 1.0 }, scale: { x: 0.78, y: 0.1, z: 0.48 }, color: '#475569' },
  window: { position: { x: 3.92, y: 1.72, z: -1.45 }, scale: { x: 1.25, y: 1.05, z: 0.1 }, color: '#38bdf8' },
  door: { position: { x: -3.92, y: 1.05, z: -1.45 }, scale: { x: 0.92, y: 2.1, z: 0.1 }, color: '#a16207' },
  refrigerator: { position: { x: -3.12, y: 1.08, z: -1.45 }, scale: { x: 0.95, y: 2.05, z: 0.78 }, color: '#e2e8f0' },
  freezer: { position: { x: -2.2, y: 1.0, z: -1.55 }, scale: { x: 0.84, y: 1.7, z: 0.72 }, color: '#bfdbfe' },
  stove: { position: { x: 1.82, y: 0.52, z: -1.25 }, scale: { x: 1.14, y: 0.88, z: 0.82 }, color: '#334155' },
  microwave: { position: { x: 2.85, y: 1.1, z: -1.38 }, scale: { x: 0.88, y: 0.52, z: 0.5 }, color: '#64748b' },
  toaster: { position: { x: 0.65, y: 0.92, z: -1.15 }, scale: { x: 0.58, y: 0.42, z: 0.38 }, color: '#f97316' },
  blender: { position: { x: -0.15, y: 1.0, z: -1.18 }, scale: { x: 0.42, y: 0.74, z: 0.42 }, color: '#22c55e' },
  cabinet: { position: { x: 3.05, y: 1.0, z: 0.25 }, scale: { x: 1.15, y: 1.7, z: 0.62 }, color: '#b45309' },
  pot: { position: { x: 1.62, y: 1.05, z: -1.25 }, scale: { x: 0.54, y: 0.38, z: 0.54 }, color: '#94a3b8' },
  bowl: { position: { x: 0.05, y: 0.84, z: 1.15 }, scale: { x: 0.48, y: 0.24, z: 0.48 }, color: '#f9a8d4' },
  computer: { position: { x: 0.0, y: 0.95, z: 0.9 }, scale: { x: 1.0, y: 0.75, z: 0.45 }, color: '#2563eb' },
  monitor: { position: { x: 0.0, y: 1.22, z: 0.8 }, scale: { x: 1.08, y: 0.72, z: 0.12 }, color: '#2563eb' },
  keyboard: { position: { x: 0.0, y: 0.76, z: 1.25 }, scale: { x: 1.08, y: 0.08, z: 0.34 }, color: '#475569' },
  mouse: { position: { x: 0.85, y: 0.79, z: 1.22 }, scale: { x: 0.34, y: 0.12, z: 0.48 }, color: '#0f172a' },
  printer: { position: { x: 2.2, y: 0.74, z: 0.8 }, scale: { x: 0.95, y: 0.58, z: 0.72 }, color: '#64748b' },
  screen: { position: { x: 0.0, y: 1.22, z: 0.8 }, scale: { x: 1.08, y: 0.72, z: 0.12 }, color: '#2563eb' },
  pen: { position: { x: -0.5, y: 0.78, z: 0.95 }, scale: { x: 0.08, y: 0.08, z: 0.85 }, color: '#ef4444' },
  pencil: { position: { x: -0.25, y: 0.78, z: 0.95 }, scale: { x: 0.08, y: 0.08, z: 0.85 }, color: '#f59e0b' },
  ruler: { position: { x: 0.3, y: 0.78, z: 0.95 }, scale: { x: 0.1, y: 0.06, z: 1.1 }, color: '#fde68a' },
  calculator: { position: { x: 0.85, y: 0.82, z: 0.9 }, scale: { x: 0.48, y: 0.12, z: 0.62 }, color: '#334155' },
  book: { position: { x: -0.85, y: 0.82, z: 0.92 }, scale: { x: 0.58, y: 0.12, z: 0.78 }, color: '#8b5cf6' },
  'school bag': { position: { x: -1.4, y: 0.48, z: 1.35 }, scale: { x: 0.62, y: 0.72, z: 0.42 }, color: '#22c55e' }
};

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\u0000/g, '').trim();
}

function slugify(value) {
  return normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function getPreset(name, index, total) {
  const normalized = normalize(name);
  const direct = knownObjectPresets[normalized];
  if (direct) return direct;

  const matchedKey = Object.keys(knownObjectPresets).find((key) => normalized.includes(key) || key.includes(normalized));
  if (matchedKey) return knownObjectPresets[matchedKey];

  const columns = Math.ceil(Math.sqrt(total || 12));
  const spacing = 1.25;
  const row = Math.floor(index / columns);
  const col = index % columns;

  return {
    position: {
      x: (col - (columns - 1) / 2) * spacing,
      y: 0.58,
      z: 1.9 - row * 1.15
    },
    scale: { x: 0.72, y: 0.72, z: 0.72 },
    color: palette[index % palette.length]
  };
}

function matchVocabulary(objectName, vocabulary, fallbackIndex) {
  const normalized = normalize(objectName);
  return (
    vocabulary.find((item) => normalize(item.word) === normalized) ||
    vocabulary.find((item) => normalized.includes(normalize(item.word)) || normalize(item.word).includes(normalized)) ||
    vocabulary[fallbackIndex % Math.max(vocabulary.length, 1)]
  );
}

function buildObjectsFromVocabulary(vocabulary, imageCount) {
  const usefulWords = vocabulary.slice(0, 12);
  return usefulWords.map((word, index) => {
    const preset = getPreset(word.word, index, usefulWords.length);
    return {
      name: word.word,
      confidence: imageCount ? 0.72 : 0.64,
      viewIndex: index % Math.max(imageCount || 1, 1),
      box: {
        x: 14 + ((index * 17) % 64),
        y: 18 + ((index * 11) % 54),
        width: 14,
        height: 14
      },
      position3d: preset.position
    };
  });
}

function buildLabels(objects, vocabulary) {
  return objects.map((object, index) => {
    const matchedWord = matchVocabulary(object.name, vocabulary, index);
    return {
      word: matchedWord?.word || object.name,
      meaningVi: matchedWord?.meaningVi || '',
      x: object.box?.x + (object.box?.width || 0) / 2 || 50,
      y: object.box?.y + (object.box?.height || 0) / 2 || 50,
      z: object.position3d?.z || 0,
      icon: matchedWord?.image || 'pin'
    };
  });
}

function estimatePositionFromBox(object, index, imageCount) {
  if (object.position3d?.x !== undefined) {
    return object.position3d;
  }

  const box = object.box || {};
  const viewOffset = ((object.viewIndex ?? index) - (Math.max(imageCount, 1) - 1) / 2) * 0.45;
  return {
    x: ((box.x || 50) - 50) / 14 + viewOffset,
    y: Math.max(0.28, (100 - (box.y || 68)) / 42),
    z: ((box.y || 50) - 50) / 16
  };
}

function buildScene3d(objects, vocabulary, imageCount, mode) {
  const sceneObjects = objects.slice(0, 12).map((object, index) => {
    const matchedWord = matchVocabulary(object.name, vocabulary, index);
    const preset = getPreset(matchedWord?.word || object.name, index, objects.length);
    return {
      id: `${slugify(matchedWord?.word || object.name) || 'object'}-${index}`,
      name: object.name,
      word: matchedWord?.word || object.name,
      meaningVi: matchedWord?.meaningVi || '',
      icon: matchedWord?.image || 'pin',
      position: estimatePositionFromBox(object, index, imageCount),
      scale: preset.scale,
      color: preset.color
    };
  });

  return {
    room: { width: 8.8, height: 3.4, depth: 7.4 },
    imageCount,
    reconstructionMode: mode,
    objects: sceneObjects
  };
}

function parseVisionJson(text) {
  const match = text?.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

function createGroqClient() {
  return new OpenAI({
    apiKey: env.groqApiKey,
    baseURL: env.groqBaseUrl
  });
}

async function analyzeBatchWithGroq(files, vocabulary, startIndex) {
  const client = createGroqClient();
  const content = [
    {
      type: 'text',
      text: `Analyze these photos of the same learning space.
Return JSON only:
{
  "detectedObjects": [
    {
      "name": "object name in English",
      "confidence": 0.0,
      "viewIndex": 0,
      "box": { "x": 10, "y": 20, "width": 30, "height": 20 },
      "position3d": { "x": -2.0, "y": 0.5, "z": 1.0 }
    }
  ]
}
Use percentage image coordinates from 0 to 100.
Use simple room coordinates in meters: x left/right, y height, z front/back.
Prefer objects that match this vocabulary list:
${vocabulary.slice(0, 40).map((item) => `${item.word}: ${item.meaningVi}`).join(', ')}`
    },
    ...files.map((file) => ({
      type: 'image_url',
      image_url: {
        url: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`
      }
    }))
  ];

  const completion = await client.chat.completions.create({
    model: env.groqVisionModel,
    messages: [{ role: 'user', content }],
    temperature: 0.1,
    response_format: { type: 'json_object' },
    max_completion_tokens: 1600
  });

  const parsed = parseVisionJson(completion.choices?.[0]?.message?.content || '');
  const detectedObjects = Array.isArray(parsed?.detectedObjects) ? parsed.detectedObjects : [];
  return detectedObjects.map((object, index) => ({
    ...object,
    viewIndex: startIndex + (object.viewIndex ?? index)
  }));
}

async function analyzeWithGroq(files, vocabulary) {
  const allObjects = [];
  for (let start = 0; start < files.length; start += 5) {
    const batch = files.slice(start, start + 5);
    const batchObjects = await analyzeBatchWithGroq(batch, vocabulary, start);
    allObjects.push(...batchObjects);
  }
  return allObjects;
}

export async function analyzeRoomImages(files, vocabulary) {
  const usableFiles = Array.isArray(files) ? files.filter((file) => file?.buffer).slice(0, 8) : [];
  const fallbackObjects = buildObjectsFromVocabulary(vocabulary, usableFiles.length || 1);

  if (!env.groqApiKey || !usableFiles.length) {
    return {
      detectedObjects: fallbackObjects,
      labels: buildLabels(fallbackObjects, vocabulary),
      scene3d: buildScene3d(fallbackObjects, vocabulary, usableFiles.length || 1, 'fallback-estimated')
    };
  }

  try {
    const detectedObjects = await analyzeWithGroq(usableFiles, vocabulary);
    const objects = detectedObjects.length ? detectedObjects : fallbackObjects;

    return {
      detectedObjects: objects,
      labels: buildLabels(objects, vocabulary),
      scene3d: buildScene3d(objects, vocabulary, usableFiles.length, detectedObjects.length ? 'ai-estimated' : 'fallback-estimated')
    };
  } catch (error) {
    console.warn(`Groq vision fallback: ${error.message}`);
    return {
      detectedObjects: fallbackObjects,
      labels: buildLabels(fallbackObjects, vocabulary),
      scene3d: buildScene3d(fallbackObjects, vocabulary, usableFiles.length || 1, 'fallback-estimated')
    };
  }
}

export async function analyzeRoomImage(file, vocabulary) {
  return analyzeRoomImages(file ? [file] : [], vocabulary);
}
