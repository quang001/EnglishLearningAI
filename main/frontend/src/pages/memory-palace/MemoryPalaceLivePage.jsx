import { Camera, Images, Rotate3D, ScanLine, Sparkles, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MemoryPalace3DArtViewer } from '../../components/MemoryPalace3DArtViewer.jsx';
import { apiRequest } from '../../utils/api.js';

const palette = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316', '#64748b'];

const presetByWord = {
  bed: { position: { x: -2.25, y: 0.34, z: 1.45 }, scale: { x: 2.7, y: 0.62, z: 1.55 }, color: '#60a5fa' },
  pillow: { position: { x: -2.75, y: 0.86, z: 1.05 }, scale: { x: 0.72, y: 0.22, z: 0.48 }, color: '#e0f2fe' },
  pillowcase: { position: { x: -2.75, y: 0.86, z: 1.05 }, scale: { x: 0.72, y: 0.22, z: 0.48 }, color: '#e0f2fe' },
  blanket: { position: { x: -2.05, y: 0.76, z: 1.6 }, scale: { x: 1.55, y: 0.12, z: 1.02 }, color: '#34d399' },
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
  stove: { position: { x: 1.82, y: 0.52, z: -1.25 }, scale: { x: 1.14, y: 0.88, z: 0.82 }, color: '#334155' },
  microwave: { position: { x: 2.85, y: 1.1, z: -1.38 }, scale: { x: 0.88, y: 0.52, z: 0.5 }, color: '#64748b' },
  monitor: { position: { x: 0.0, y: 1.22, z: 0.8 }, scale: { x: 1.08, y: 0.72, z: 0.12 }, color: '#2563eb' },
  screen: { position: { x: 0.0, y: 1.22, z: 0.8 }, scale: { x: 1.08, y: 0.72, z: 0.12 }, color: '#2563eb' },
  keyboard: { position: { x: 0.0, y: 0.76, z: 1.25 }, scale: { x: 1.08, y: 0.08, z: 0.34 }, color: '#475569' },
  mouse: { position: { x: 0.85, y: 0.79, z: 1.22 }, scale: { x: 0.34, y: 0.12, z: 0.48 }, color: '#0f172a' },
  printer: { position: { x: 2.2, y: 0.74, z: 0.8 }, scale: { x: 0.95, y: 0.58, z: 0.72 }, color: '#64748b' }
};

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\u0000/g, '').trim();
}

function findPreset(word, index, total) {
  const normalized = normalize(word);
  const direct = presetByWord[normalized];
  if (direct) return direct;

  const matchedKey = Object.keys(presetByWord).find((key) => normalized.includes(key) || key.includes(normalized));
  if (matchedKey) return presetByWord[matchedKey];

  const columns = Math.ceil(Math.sqrt(total || 12));
  const row = Math.floor(index / columns);
  const col = index % columns;
  const spacing = 1.28;
  return {
    position: {
      x: (col - (columns - 1) / 2) * spacing,
      y: 0.58,
      z: 1.9 - row * 1.15
    },
    scale: { x: 0.74, y: 0.74, z: 0.74 },
    color: palette[index % palette.length]
  };
}

function buildTopicScene(words, imageCount) {
  const sceneWords = words.slice(0, 12);
  return {
    room: { width: 8.8, height: 3.4, depth: 7.4 },
    imageCount: Math.max(imageCount, 1),
    reconstructionMode: imageCount ? 'fallback-estimated' : 'fallback-estimated',
    objects: sceneWords.map((word, index) => {
      const preset = findPreset(word.word, index, sceneWords.length);
      return {
        id: word.id || `${word.word}-${index}`,
        name: word.word,
        word: word.word,
        meaningVi: word.meaningVi,
        icon: word.image || 'pin',
        position: preset.position,
        scale: preset.scale,
        color: preset.color
      };
    })
  };
}

async function compressImage(file) {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1280;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.74));
  if (!blob) return file;

  return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
    type: 'image/jpeg',
    lastModified: Date.now()
  });
}

function createPhotoId(file) {
  return `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`;
}

export function MemoryPalaceLivePage({ topics, vocabulary }) {
  const bedroomTopic = topics.find((topic) => topic.id === 'topic-007-phong-ngu');
  const [topicId, setTopicId] = useState(bedroomTopic?.id || topics[0]?.id || '');
  const [photos, setPhotos] = useState([]);
  const [palace, setPalace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const topicWords = useMemo(() => (vocabulary[topicId] || []).slice(0, 24), [topicId, vocabulary]);
  const fallbackScene = useMemo(() => buildTopicScene(topicWords, photos.length), [photos.length, topicWords]);
  const scene3d = palace?.scene3d?.objects?.length ? palace.scene3d : fallbackScene;
  const sceneMode = scene3d.reconstructionMode === 'ai-estimated' ? 'Groq Vision' : 'Theo từ vựng chủ đề';

  async function addPhotos(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    setError('');
    const slots = Math.max(0, 8 - photos.length);
    if (!slots) {
      setError('Tối đa 8 ảnh cho một Memory Palace.');
      return;
    }

    const selectedFiles = files.slice(0, slots);
    const nextPhotos = await Promise.all(
      selectedFiles.map(async (file) => {
        const compressed = await compressImage(file).catch(() => file);
        return {
          id: createPhotoId(file),
          name: file.name,
          size: compressed.size,
          file: compressed,
          url: URL.createObjectURL(file)
        };
      })
    );

    setPhotos((current) => [...current, ...nextPhotos].slice(0, 8));
    setPalace(null);
  }

  function removePhoto(photoId) {
    setPhotos((current) => {
      const removed = current.find((item) => item.id === photoId);
      if (removed) URL.revokeObjectURL(removed.url);
      return current.filter((item) => item.id !== photoId);
    });
    setPalace(null);
  }

  async function scanImages() {
    if (!photos.length) {
      setError('Bạn cần chọn ít nhất 1 ảnh.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('topicId', topicId);
      photos.slice(0, 8).forEach((photo) => formData.append('images', photo.file, photo.file.name));

      const result = await apiRequest('/memory-palace/scan', {
        method: 'POST',
        body: formData
      });
      setPalace(result.palace);
    } catch (scanError) {
      setError(scanError.message);
      setPalace({ scene3d: fallbackScene });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">Memory Palace 3D</p>
          <h2 className="mt-1 text-3xl font-black text-zinc-950">Dựng phòng 3D từ ảnh và từ vựng</h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">
            Chọn từ 1 đến 8 ảnh. Hệ thống nén ảnh, gửi Groq Vision phân tích vật thể, rồi dựng lại một phòng 3D dễ nhớ theo chủ đề.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-50">
            <Camera size={18} aria-hidden="true" />
            Chụp ảnh
            <input type="file" accept="image/*" capture="environment" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            Chọn ảnh
            <input type="file" accept="image/*" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={scanImages}
            disabled={loading || photos.length < 1}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-black text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ScanLine size={18} aria-hidden="true" />
            {loading ? 'Đang phân tích...' : 'AI dựng 3D'}
          </button>
        </div>
      </header>

      {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-800">{error}</div>}

      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <label htmlFor="palace-topic" className="text-sm font-black text-zinc-700">
              Chủ đề
            </label>
            <select
              id="palace-topic"
              value={topicId}
              onChange={(event) => {
                setTopicId(event.target.value);
                setPalace(null);
              }}
              className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-bold text-zinc-950"
            >
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name} - {topic.nameVi}
                </option>
              ))}
            </select>

            <div className="mt-5 rounded-lg bg-zinc-50 p-4">
              <span className="text-4xl" aria-hidden="true">
                {selectedTopic?.icon}
              </span>
              <h3 className="mt-3 text-lg font-black text-zinc-950">{selectedTopic?.name}</h3>
              <p className="mt-1 text-sm font-semibold text-zinc-500">{selectedTopic?.description}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Images size={19} className="text-emerald-600" aria-hidden="true" />
                <h3 className="text-lg font-black text-zinc-950">Ảnh đầu vào</h3>
              </div>
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-black text-zinc-600">{photos.length}/8</span>
            </div>
            <p className="mt-1 text-xs font-bold text-zinc-500">Tối thiểu 1 ảnh, tối đa 8 ảnh. Ảnh sẽ được nén trước khi gửi AI.</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {photos.map((photo, index) => (
                <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                  <img src={photo.url} alt={`Ảnh phòng ${index + 1}`} className="aspect-square w-full object-cover" />
                  <div className="absolute bottom-1 left-1 rounded-md bg-zinc-950/70 px-2 py-1 text-[11px] font-bold text-white">
                    {Math.max(1, Math.round(photo.size / 1024))} KB
                  </div>
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.id)}
                    className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-zinc-700 opacity-0 shadow-soft transition group-hover:opacity-100"
                    aria-label="Xóa ảnh"
                    title="Xóa ảnh"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
              {!photos.length && (
                <div className="col-span-2 grid min-h-40 place-items-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-5 text-center">
                  <div>
                    <Rotate3D className="mx-auto text-zinc-400" size={30} aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold text-zinc-500">Chọn ảnh để AI phân tích vật thể trong không gian.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
              <Sparkles size={19} className="text-amber-500" aria-hidden="true" />
              Từ được gắn vào mô hình
            </h3>
            <div className="mt-3 max-h-72 space-y-2 overflow-auto pr-1">
              {scene3d.objects.map((object) => (
                <div key={object.id} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                  <span className="font-black text-zinc-950">{object.word}</span>
                  <span className="text-right text-sm font-bold text-zinc-500">{object.meaningVi}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 px-5 py-4 md:flex-row md:items-center">
            <div>
              <h3 className="text-lg font-black text-zinc-950">Không gian 3D</h3>
              <p className="text-sm font-bold text-zinc-500">
                {scene3d.objects.length} nhãn từ vựng · {scene3d.imageCount} ảnh · {sceneMode}
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-black text-emerald-700">Drag to rotate</span>
          </div>
          <MemoryPalace3DArtViewer scene3d={scene3d} />
        </section>
      </section>
    </div>
  );
}
