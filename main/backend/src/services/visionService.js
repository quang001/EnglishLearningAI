import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

const fallbackObjects = [
  {
    name: 'Bed',
    confidence: 0.94,
    viewIndex: 0,
    box: { x: 18, y: 58, width: 28, height: 24 },
    position3d: { x: -2.4, y: 0.35, z: 1.7 }
  },
  {
    name: 'Desk',
    confidence: 0.88,
    viewIndex: 1,
    box: { x: 58, y: 62, width: 25, height: 18 },
    position3d: { x: 2.2, y: 0.55, z: 1.2 }
  },
  {
    name: 'Chair',
    confidence: 0.9,
    viewIndex: 1,
    box: { x: 48, y: 68, width: 12, height: 18 },
    position3d: { x: 0.8, y: 0.45, z: 1.4 }
  },
  {
    name: 'Window',
    confidence: 0.86,
    viewIndex: 2,
    box: { x: 68, y: 22, width: 20, height: 18 },
    position3d: { x: 3.7, y: 1.8, z: -1.4 }
  },
  {
    name: 'Door',
    confidence: 0.81,
    viewIndex: 0,
    box: { x: 8, y: 28, width: 14, height: 36 },
    position3d: { x: -3.7, y: 1.0, z: -1.3 }
  },
  {
    name: 'Laptop',
    confidence: 0.79,
    viewIndex: 1,
    box: { x: 66, y: 58, width: 12, height: 8 },
    position3d: { x: 2.3, y: 1.05, z: 1.1 }
  }
];

const objectPresets = {
  bed: { scale: { x: 2.2, y: 0.45, z: 1.35 }, color: '#60a5fa' },
  desk: { scale: { x: 1.45, y: 0.75, z: 0.75 }, color: '#d97706' },
  chair: { scale: { x: 0.65, y: 0.8, z: 0.65 }, color: '#14b8a6' },
  window: { scale: { x: 1.25, y: 0.12, z: 0.85 }, color: '#38bdf8' },
  door: { scale: { x: 0.95, y: 0.12, z: 1.9 }, color: '#a16207' },
  laptop: { scale: { x: 0.75, y: 0.12, z: 0.45 }, color: '#475569' },
  lamp: { scale: { x: 0.38, y: 1.05, z: 0.38 }, color: '#facc15' },
  mirror: { scale: { x: 0.85, y: 0.12, z: 1.35 }, color: '#c4b5fd' },
  curtain: { scale: { x: 1.25, y: 0.12, z: 1.5 }, color: '#fb7185' },
  wardrobe: { scale: { x: 1.25, y: 2.0, z: 0.8 }, color: '#92400e' }
};

const palette = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316'];

function buildLabels(objects, vocabulary) {
  return objects.map((object, index) => {
    const matchedWord =
      vocabulary.find((item) => item.word.toLowerCase() === object.name.toLowerCase()) ||
      vocabulary[index % Math.max(vocabulary.length, 1)];

    return {
      word: matchedWord?.word || object.name,
      meaningVi: matchedWord?.meaningVi || '',
      x: object.box.x + object.box.width / 2,
      y: object.box.y + object.box.height / 2,
      z: object.position3d?.z || 0,
      icon: matchedWord?.image || '📍'
    };
  });
}

function normalizeName(value) {
  return String(value || '').trim().toLowerCase();
}

function estimatePositionFromBox(object, index, imageCount) {
  if (object.position3d) {
    return object.position3d;
  }

  const viewOffset = ((object.viewIndex ?? index) - (Math.max(imageCount, 1) - 1) / 2) * 0.9;
  return {
    x: ((object.box?.x || 50) - 50) / 12 + viewOffset,
    y: Math.max(0.25, (100 - (object.box?.y || 70)) / 38),
    z: ((object.box?.y || 50) - 50) / 13
  };
}

function buildScene3d(objects, vocabulary, imageCount, mode = 'fallback-estimated') {
  const sceneObjects = objects.map((object, index) => {
    const matchedWord =
      vocabulary.find((item) => normalizeName(item.word) === normalizeName(object.name)) ||
      vocabulary[index % Math.max(vocabulary.length, 1)];
    const preset = objectPresets[normalizeName(object.name)] || {};
    const position = estimatePositionFromBox(object, index, imageCount);

    return {
      id: `${normalizeName(matchedWord?.word || object.name).replace(/[^a-z0-9]+/g, '-') || 'object'}-${index}`,
      name: object.name,
      word: matchedWord?.word || object.name,
      meaningVi: matchedWord?.meaningVi || '',
      icon: matchedWord?.image || '📍',
      position,
      scale: preset.scale || { x: 0.75, y: 0.75, z: 0.75 },
      color: preset.color || palette[index % palette.length]
    };
  });

  return {
    room: { width: 8, height: 3.2, depth: 7 },
    imageCount,
    reconstructionMode: mode,
    objects: sceneObjects
  };
}

function parseVisionJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) {
    return null;
  }

  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

export async function analyzeRoomImage(file, vocabulary) {
  return analyzeRoomImages(file ? [file] : [], vocabulary);
}

export async function analyzeRoomImages(files, vocabulary) {
  const usableFiles = Array.isArray(files) ? files.filter((file) => file?.buffer) : [];

  if (!env.geminiApiKey || !usableFiles.length) {
    return {
      detectedObjects: fallbackObjects,
      labels: buildLabels(fallbackObjects, vocabulary),
      scene3d: buildScene3d(fallbackObjects, vocabulary, usableFiles.length || 3)
    };
  }

  const genAI = new GoogleGenerativeAI(env.geminiApiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const prompt = `
You receive multiple photos of the same room from different angles.
Detect common objects and estimate a simple shared 3D room layout for a memory palace.
Return JSON only:
{
  "detectedObjects": [
    {
      "name": "Bed",
      "confidence": 0.9,
      "viewIndex": 0,
      "box": { "x": 10, "y": 20, "width": 30, "height": 20 },
      "position3d": { "x": -2.1, "y": 0.4, "z": 1.2 }
    }
  ]
}
Use percentage image coordinates from 0 to 100.
Use room coordinates in meters: x left/right, y height, z front/back.
Available vocabulary:
${vocabulary.map((item) => `${item.word}: ${item.meaningVi}`).join(', ')}
`;

  const result = await model.generateContent([
    prompt,
    ...usableFiles.slice(0, 8).map((file) => ({
      inlineData: {
        mimeType: file.mimetype,
        data: file.buffer.toString('base64')
      }
    }))
  ]);

  const parsed = parseVisionJson(result.response.text());
  const detectedObjects = parsed?.detectedObjects?.length ? parsed.detectedObjects : fallbackObjects;

  return {
    detectedObjects,
    labels: buildLabels(detectedObjects, vocabulary),
    scene3d: buildScene3d(detectedObjects, vocabulary, usableFiles.length, 'ai-estimated')
  };
}
