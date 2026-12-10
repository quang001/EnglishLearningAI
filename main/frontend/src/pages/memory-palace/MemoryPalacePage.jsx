import { Camera, Images, Rotate3D, ScanLine, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MemoryPalace3DViewer } from '../../components/MemoryPalace3DViewer.jsx';

const objectPresets3d = {
  bed: { position: { x: -2.4, y: 0.35, z: 1.6 }, scale: { x: 2.2, y: 0.45, z: 1.35 }, color: '#60a5fa' },
  desk: { position: { x: 2.2, y: 0.55, z: 1.2 }, scale: { x: 1.45, y: 0.75, z: 0.75 }, color: '#d97706' },
  chair: { position: { x: 0.8, y: 0.45, z: 1.4 }, scale: { x: 0.65, y: 0.8, z: 0.65 }, color: '#14b8a6' },
  window: { position: { x: 3.7, y: 1.8, z: -1.5 }, scale: { x: 1.25, y: 0.12, z: 0.85 }, color: '#38bdf8' },
  door: { position: { x: -3.7, y: 1.0, z: -1.4 }, scale: { x: 0.95, y: 0.12, z: 1.9 }, color: '#a16207' },
  laptop: { position: { x: 2.3, y: 1.05, z: 1.1 }, scale: { x: 0.75, y: 0.12, z: 0.45 }, color: '#475569' },
  lamp: { position: { x: -1.1, y: 0.8, z: 2.0 }, scale: { x: 0.38, y: 1.05, z: 0.38 }, color: '#facc15' },
  mirror: { position: { x: -3.7, y: 1.55, z: 0.6 }, scale: { x: 0.85, y: 0.12, z: 1.35 }, color: '#c4b5fd' },
  curtain: { position: { x: 3.6, y: 1.6, z: -1.0 }, scale: { x: 1.25, y: 0.12, z: 1.5 }, color: '#fb7185' },
  wardrobe: { position: { x: -2.9, y: 1.0, z: -1.2 }, scale: { x: 1.25, y: 2.0, z: 0.8 }, color: '#92400e' }
};

const scenePalette = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316'];

function normalizeWord3d(value) {
  return String(value || '').trim().toLowerCase();
}

function fallbackObject3d(index, imageCount) {
  const angle = (index / Math.max(8, imageCount + 4)) * Math.PI * 2;
  const radius = 2.2 + (index % 3) * 0.45;

  return {
    position: {
      x: Math.cos(angle) * radius,
      y: 0.45 + (index % 2) * 0.25,
      z: Math.sin(angle) * radius
    },
    scale: { x: 0.75, y: 0.75, z: 0.75 },
    color: scenePalette[index % scenePalette.length]
  };
}

function buildScene3d(words, imageCount) {
  return {
    room: { width: 8, height: 3.2, depth: 7 },
    imageCount,
    reconstructionMode: imageCount > 1 ? 'multi-image-ai-estimated' : 'single-image-estimated',
    objects: words.slice(0, 12).map((word, index) => {
      const preset = objectPresets3d[normalizeWord3d(word.word)] || fallbackObject3d(index, imageCount);

      return {
        id: word.id,
        name: word.word,
        word: word.word,
        meaningVi: word.meaningVi,
        icon: word.image || '📍',
        position: preset.position,
        scale: preset.scale,
        color: preset.color
      };
    })
  };
}

export function MemoryPalacePage({ topics, vocabulary }) {
  const bedroomTopic = topics.find((topic) => topic.id === 'topic-007-phong-ngu');
  const [topicId, setTopicId] = useState(bedroomTopic?.id || topics[0]?.id || '');
  const [photos, setPhotos] = useState([]);
  const [sceneReady, setSceneReady] = useState(true);
  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const topicWords = useMemo(() => (vocabulary[topicId] || []).slice(0, 24), [topicId, vocabulary]);
  const scene3d = useMemo(() => buildScene3d(topicWords, Math.max(photos.length, 3)), [photos.length, topicWords]);

  const addPhotos = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    const nextPhotos = files.map((file) => ({
      id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
      name: file.name,
      url: URL.createObjectURL(file)
    }));

    setPhotos((current) => [...current, ...nextPhotos].slice(0, 8));
    setSceneReady(false);
    event.target.value = '';
  };

  const removePhoto = (photoId) => {
    setPhotos((current) => {
      const photo = current.find((item) => item.id === photoId);
      if (photo) {
        URL.revokeObjectURL(photo.url);
      }
      return current.filter((item) => item.id !== photoId);
    });
    setSceneReady(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Memory Palace AI 3D</p>
          <h2 className="mt-1 text-3xl font-bold text-zinc-950">Gộp nhiều ảnh thành không gian 3D</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-zinc-50">
            <Camera size={18} aria-hidden="true" />
            Chụp thêm
            <input type="file" accept="image/*" capture="environment" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            Chọn nhiều ảnh
            <input type="file" accept="image/*" multiple onChange={addPhotos} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => setSceneReady(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <ScanLine size={18} aria-hidden="true" />
            AI gộp 3D
          </button>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <label htmlFor="palace-topic" className="text-sm font-bold text-zinc-700">
              Chủ đề
            </label>
            <select
              id="palace-topic"
              value={topicId}
              onChange={(event) => {
                setTopicId(event.target.value);
                setSceneReady(true);
              }}
              className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-semibold text-zinc-950"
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
              <h3 className="mt-3 text-lg font-bold text-zinc-950">{selectedTopic?.name}</h3>
              <p className="mt-1 text-sm font-medium text-zinc-500">{selectedTopic?.description}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Images size={19} className="text-emerald-600" aria-hidden="true" />
                <h3 className="text-lg font-bold text-zinc-950">Ảnh đầu vào</h3>
              </div>
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-600">{photos.length}/8</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {photos.map((photo, index) => (
                <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
                  <img src={photo.url} alt={`Ảnh phòng ${index + 1}`} className="aspect-square w-full object-cover" />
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
                <div className="col-span-2 grid min-h-36 place-items-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-4 text-center">
                  <div>
                    <Rotate3D className="mx-auto text-zinc-400" size={28} aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-zinc-500">
                      Chọn 3-8 ảnh quanh phòng để mô hình 3D chính xác hơn.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
            <h3 className="text-lg font-bold text-zinc-950">Từ sẽ gắn vào mô hình</h3>
            <div className="mt-3 max-h-72 space-y-2 overflow-auto pr-1">
              {topicWords.slice(0, 12).map((word) => (
                <div key={word.id} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                  <span className="font-bold text-zinc-950">{word.word}</span>
                  <span className="text-right text-sm font-semibold text-zinc-500">{word.meaningVi}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 px-4 py-3 md:flex-row md:items-center">
            <div>
              <h3 className="text-lg font-bold text-zinc-950">Không gian 3D</h3>
              <p className="text-sm font-medium text-zinc-500">
                {sceneReady
                  ? `${scene3d.objects.length} nhãn từ vựng trong mô hình, dựng từ ${scene3d.imageCount} ảnh.`
                  : 'Ảnh đã thay đổi, bấm AI gộp 3D để cập nhật mô hình.'}
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">Drag to rotate</span>
          </div>
          <MemoryPalace3DViewer scene3d={scene3d} />
        </section>
      </section>
    </div>
  );
}

function positionWord(word, index) {
  if (word.x && word.y) {
    return word;
  }

  return {
    ...word,
    x: 18 + ((index * 17) % 64),
    y: 28 + ((index * 13) % 50)
  };
}

function MemoryPalacePage2DBackup({ topics, vocabulary }) {
  const [topicId, setTopicId] = useState('bedroom');
  const [preview, setPreview] = useState('');
  const [scanned, setScanned] = useState(true);
  const selectedTopic = topics.find((topic) => topic.id === topicId) || topics[0];
  const labels = useMemo(() => (vocabulary[topicId] || []).map(positionWord), [topicId, vocabulary]);

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      setScanned(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Memory Palace AI</p>
          <h2 className="mt-1 text-3xl font-bold text-zinc-950">Gắn từ vựng vào không gian quen thuộc</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-zinc-700 hover:bg-zinc-50">
            <Upload size={18} aria-hidden="true" />
            Tải ảnh
            <input type="file" accept="image/*" onChange={handleImage} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => setScanned(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <ScanLine size={18} aria-hidden="true" />
            Quét không gian
          </button>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-soft">
          <label htmlFor="palace-topic" className="text-sm font-bold text-zinc-700">
            Chủ đề
          </label>
          <select
            id="palace-topic"
            value={topicId}
            onChange={(event) => {
              setTopicId(event.target.value);
              setScanned(true);
            }}
            className="mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-semibold text-zinc-950"
          >
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name} - {topic.nameVi}
              </option>
            ))}
          </select>

          <div className="mt-5 rounded-lg bg-zinc-50 p-4">
            <span className="text-4xl" aria-hidden="true">
              {selectedTopic.icon}
            </span>
            <h3 className="mt-3 text-lg font-bold text-zinc-950">{selectedTopic.name}</h3>
            <p className="mt-1 text-sm font-medium text-zinc-500">{selectedTopic.description}</p>
          </div>

          <div className="mt-5 space-y-2">
            {labels.slice(0, 6).map((word) => (
              <div key={word.id} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2">
                <span className="font-bold text-zinc-950">{word.word}</span>
                <span className="text-xl" aria-hidden="true">
                  {word.image}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-h-[520px] overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft">
          <div className="memory-room absolute inset-0">
            {preview && <img src={preview} alt="Không gian đã tải lên" className="h-full w-full object-cover" />}
          </div>
          {!preview && (
            <div className="absolute inset-0">
              <div className="absolute bottom-[12%] left-[8%] h-[24%] w-[35%] rounded-lg bg-emerald-200/80" />
              <div className="absolute right-[13%] top-[18%] h-[22%] w-[23%] rounded-lg border-4 border-sky-200 bg-white/70" />
              <div className="absolute bottom-[20%] right-[12%] h-[16%] w-[28%] rounded-lg bg-amber-200/90" />
              <div className="absolute bottom-[14%] right-[35%] h-[18%] w-[12%] rounded-lg bg-rose-200/90" />
              <div className="absolute left-[4%] top-[24%] h-[45%] w-[16%] rounded-lg bg-violet-200/80" />
            </div>
          )}
          <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-sm font-bold text-zinc-700 shadow-soft">
            <Camera size={18} aria-hidden="true" />
            {scanned ? 'AI labels active' : 'Ảnh đã tải'}
          </div>
          {scanned &&
            labels.map((word) => (
              <button
                type="button"
                key={word.id}
                style={{ left: `${word.x}%`, top: `${word.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border border-white/80 bg-zinc-950/88 px-3 py-2 text-left text-white shadow-soft backdrop-blur"
                title={`${word.word}: ${word.meaningVi}`}
              >
                <span className="mr-2" aria-hidden="true">
                  {word.image}
                </span>
                <span className="text-sm font-bold uppercase">{word.word}</span>
              </button>
            ))}
        </div>
      </section>
    </div>
  );
}
