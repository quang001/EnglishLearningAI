import { Camera, ScanLine, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';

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

export function MemoryPalacePage({ topics, vocabulary }) {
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
