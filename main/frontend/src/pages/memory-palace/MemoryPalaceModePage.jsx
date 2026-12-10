import { Camera, Images, Rotate3D, ScanLine, Sparkles, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MemoryPalace3DArtViewer } from '../../components/MemoryPalace3DArtViewer.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const palette = ['#18a37e', '#3f9fdb', '#eda814', '#fb6b45', '#7a63e8', '#2fb8c9', '#e8659f', '#0b6e54'];

const scenePresets = {
  bed: { position: { x: -2.25, y: 0.34, z: 1.45 }, scale: { x: 2.7, y: 0.62, z: 1.55 }, color: '#60a5fa' },
  pillow: { position: { x: -2.75, y: 0.86, z: 1.05 }, scale: { x: 0.72, y: 0.22, z: 0.48 }, color: '#e0f2fe' },
  blanket: { position: { x: -2.05, y: 0.76, z: 1.6 }, scale: { x: 1.55, y: 0.12, z: 1.02 }, color: '#34d399' },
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

function clampPercent(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(94, Math.max(6, number));
}

function findPreset(word, index, total) {
  const normalized = normalize(word);
  const direct = scenePresets[normalized];
  if (direct) return direct;

  const matchedKey = Object.keys(scenePresets).find((key) => normalized.includes(key) || key.includes(normalized));
  if (matchedKey) return scenePresets[matchedKey];

  const columns = Math.ceil(Math.sqrt(total || 12));
  const row = Math.floor(index / columns);
  const col = index % columns;
  return {
    position: {
      x: (col - (columns - 1) / 2) * 1.28,
      y: 0.58,
      z: 1.9 - row * 1.15
    },
    scale: { x: 0.74, y: 0.74, z: 0.74 },
    color: palette[index % palette.length]
  };
}

function buildFallbackScene(words, imageCount) {
  const sceneWords = words.slice(0, 12);
  return {
    room: { width: 8.8, height: 3.4, depth: 7.4 },
    imageCount: Math.max(imageCount, 1),
    reconstructionMode: 'fallback-estimated',
    objects: sceneWords.map((word, index) => {
      const preset = findPreset(word.word, index, sceneWords.length);
      return {
        id: word.id || `${word.word}-${index}`,
        name: cleanText(word.word),
        word: cleanText(word.word),
        meaningVi: cleanText(word.meaningVi),
        icon: cleanText(word.image || 'pin'),
        position: preset.position,
        scale: preset.scale,
        color: preset.color
      };
    })
  };
}

function buildFallbackLabels(words) {
  return words.slice(0, 12).map((word, index) => ({
    word: cleanText(word.word),
    meaningVi: cleanText(word.meaningVi),
    icon: cleanText(word.image || 'pin'),
    x: 14 + ((index * 17) % 72),
    y: 18 + ((index * 13) % 64)
  }));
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

function ModeButton({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-10 rounded-lg px-4 text-sm font-black transition ${
        active ? 'bg-zinc-950 text-white shadow-soft' : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50'
      }`}
    >
      {children}
    </button>
  );
}

function Palace2DView({ photo, labels, t }) {
  if (!photo) {
    return (
      <div className="grid min-h-[620px] place-items-center bg-zinc-50 p-8 text-center">
        <div>
          <Rotate3D className="mx-auto text-zinc-400" size={38} aria-hidden="true" />
          <p className="mt-3 text-sm font-bold text-zinc-500">{t('palace.emptyViewer')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[620px] overflow-hidden bg-zinc-950">
      <img src={photo.url} alt={t('palace.altPalace')} className="absolute inset-0 h-full w-full object-cover opacity-95" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/30 via-transparent to-transparent" />
      {labels.map((label, index) => (
        <button
          key={`${label.word}-${index}`}
          type="button"
          style={{
            left: `${clampPercent(label.x, 18 + ((index * 17) % 72))}%`,
            top: `${clampPercent(label.y, 18 + ((index * 13) % 64))}%`
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border border-white/70 bg-zinc-950/88 px-3 py-2 text-left text-white shadow-soft backdrop-blur transition hover:scale-105"
          title={`${cleanText(label.word)}: ${cleanText(label.meaningVi)}`}
        >
          <span className="block text-sm font-black uppercase leading-none">{cleanText(label.word)}</span>
          <span className="mt-1 block max-w-40 truncate text-xs font-bold text-emerald-200">{cleanText(label.meaningVi)}</span>
        </button>
      ))}
    </div>
  );
}

export function MemoryPalaceModePage({ topics, vocabulary }) {
  const { t } = useSettings();
  const bedroomTopic = topics.find((topic) => topic.id === 'topic-007-phong-ngu');
  const [topicId, setTopicId] = useState(bedroomTopic?.id || topics[0]?.id || '');
  const [viewMode, setViewMode] = useState('2d');
  const [photos, setPhotos] = useState([]);
  const [palace, setPalace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const topicWords = useMemo(() => (vocabulary[topicId] || []).slice(0, 24), [topicId, vocabulary]);
  const fallbackScene = useMemo(() => buildFallbackScene(topicWords, photos.length), [photos.length, topicWords]);
  const fallbackLabels = useMemo(() => buildFallbackLabels(topicWords), [topicWords]);
  const scene3d = palace?.scene3d?.objects?.length ? palace.scene3d : fallbackScene;
  const labels2d = palace?.labels?.length ? palace.labels : fallbackLabels;
  const visibleItems = viewMode === '2d' ? labels2d : scene3d.objects;
  const sceneMode = scene3d.reconstructionMode === 'ai-estimated' ? 'Groq Vision' : t('palace.topicBased');

  async function addPhotos(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    setError('');
    const slots = Math.max(0, 8 - photos.length);
    if (!slots) {
      setError(t('palace.maxPhotos'));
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
    setViewMode('2d');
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
      setError(t('palace.needPhoto'));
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
      setViewMode('2d');
    } catch (scanError) {
      setError(scanError.message);
      setPalace({ labels: fallbackLabels, scene3d: fallbackScene });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('palace.eyebrow')}</p>
          <h2 className="mt-1 text-3xl font-black text-zinc-950">{t('palace.title')}</h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">{t('palace.subtitle')}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-50">
            <Camera size={18} aria-hidden="true" />
            {t('palace.capture')}
            <input type="file" accept="image/*" capture="environment" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            {t('palace.upload')}
            <input type="file" accept="image/*" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={scanImages}
            disabled={loading || photos.length < 1}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-black text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ScanLine size={18} aria-hidden="true" />
            {loading ? t('palace.scanning') : t('palace.scan')}
          </button>
        </div>
      </header>

      {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-800">{error}</div>}

      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <label htmlFor="palace-topic" className="text-sm font-black text-zinc-700">
              {t('palace.topic')}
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
                  {cleanText(topic.name)} - {cleanText(topic.nameVi)}
                </option>
              ))}
            </select>

            <div className="mt-5 rounded-lg bg-zinc-50 p-4">
              <span className="text-4xl" aria-hidden="true">
                {cleanText(selectedTopic?.icon)}
              </span>
              <h3 className="mt-3 text-lg font-black text-zinc-950">{cleanText(selectedTopic?.name)}</h3>
              <p className="mt-1 text-sm font-semibold text-zinc-500">{cleanText(selectedTopic?.description)}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Images size={19} className="text-emerald-600" aria-hidden="true" />
                <h3 className="text-lg font-black text-zinc-950">{t('palace.photos')}</h3>
              </div>
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-black text-zinc-600">{photos.length}/8</span>
            </div>
            <p className="mt-1 text-xs font-bold text-zinc-500">{t('palace.photoRule')}</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {photos.map((photo, index) => (
                <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                  <img src={photo.url} alt={t('palace.altPhoto', { index: index + 1 })} className="aspect-square w-full object-cover" />
                  <div className="absolute bottom-1 left-1 rounded-md bg-zinc-950/70 px-2 py-1 text-[11px] font-bold text-white">
                    {Math.max(1, Math.round(photo.size / 1024))} KB
                  </div>
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.id)}
                    className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-zinc-700 opacity-0 shadow-soft transition group-hover:opacity-100"
                    aria-label={t('palace.deletePhoto')}
                    title={t('palace.deletePhoto')}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
              {!photos.length && (
                <div className="col-span-2 grid min-h-40 place-items-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-5 text-center">
                  <div>
                    <Rotate3D className="mx-auto text-zinc-400" size={30} aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold text-zinc-500">{t('palace.choosePhotoHint')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
            <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
              <Sparkles size={19} className="text-amber-500" aria-hidden="true" />
              {t('palace.labeledWords')}
            </h3>
            <div className="mt-3 max-h-72 space-y-2 overflow-auto pr-1">
              {visibleItems.map((item, index) => (
                <div key={`${item.word}-${index}`} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                  <span className="font-black text-zinc-950">{cleanText(item.word)}</span>
                  <span className="text-right text-sm font-bold text-zinc-500">{cleanText(item.meaningVi)}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 px-5 py-4 md:flex-row md:items-center">
            <div>
              <h3 className="text-lg font-black text-zinc-950">{viewMode === '2d' ? t('palace.view2d') : t('palace.view3d')}</h3>
              <p className="text-sm font-bold text-zinc-500">
                {t('palace.labels', { count: visibleItems.length })} · {t('palace.photosCount', { count: photos.length || scene3d.imageCount })} · {viewMode === '2d' ? t('palace.realPhoto') : sceneMode}
              </p>
            </div>
            <div className="flex gap-2">
              <ModeButton active={viewMode === '2d'} onClick={() => setViewMode('2d')}>
                2D
              </ModeButton>
              <ModeButton active={viewMode === '3d'} onClick={() => setViewMode('3d')}>
                3D
              </ModeButton>
            </div>
          </div>

          {viewMode === '2d' ? (
            <Palace2DView photo={photos[0]} labels={labels2d} t={t} />
          ) : (
            <MemoryPalace3DArtViewer scene3d={scene3d} />
          )}
        </section>
      </section>
    </div>
  );
}
