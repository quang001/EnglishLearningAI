import { CheckCircle2, Mic2, Play, SlidersHorizontal, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';

const avatars = ['👩🏽', '👨🏻‍🦳', '👩🏾‍⚕️', '👱‍♀️', '👨🏻‍🍳', '👩🏿‍💼', '👨🏾', '🧑🏻‍💻', '🧑🏼‍🦳', '👵🏻'];
const voices = [
  { id: 'emma', name: 'Emma', accent: 'Mỹ (US)', gender: 'Nữ', tone: 'bg-rose-50 text-rose-700' },
  { id: 'andrew', name: 'Andrew', accent: 'Mỹ (US)', gender: 'Nam', tone: 'bg-sky-50 text-sky-700' },
  { id: 'sonia', name: 'Sonia', accent: 'Anh (UK)', gender: 'Nữ', tone: 'bg-violet-50 text-violet-700' },
  { id: 'oliver', name: 'Oliver', accent: 'Anh (UK)', gender: 'Nam', tone: 'bg-indigo-50 text-indigo-700' },
  { id: 'natasha', name: 'Natasha', accent: 'Úc (AU)', gender: 'Nữ', tone: 'bg-amber-50 text-amber-700' },
  { id: 'william', name: 'William', accent: 'Úc (AU)', gender: 'Nam', tone: 'bg-emerald-50 text-emerald-700' }
];

const scenarios = ['Giới thiệu bản thân', 'Phỏng vấn việc làm', 'Du lịch sân bay', 'Gọi món nhà hàng'];

export function SpeakingPracticePage({ topics }) {
  const [selectedAvatar, setSelectedAvatar] = useState(4);
  const [voiceId, setVoiceId] = useState('emma');
  const [scenario, setScenario] = useState(scenarios[0]);
  const [name, setName] = useState('Sư Tử Dũng Cảm');
  const selectedVoice = useMemo(() => voices.find((voice) => voice.id === voiceId), [voiceId]);

  return (
    <div className="page-enter space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-sky-700">Speaking AI</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Mic2 size={24} aria-hidden="true" />
            </span>
            Luyện nói giao tiếp AI
          </h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">
            Chọn chủ đề, chọn bạn đồng hành và bắt đầu trò chuyện tiếng Anh theo ngữ cảnh thật.
          </p>
        </div>
        <button className="soft-shine inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 py-2 text-sm font-black text-white shadow-soft">
          <Play size={18} fill="currentColor" aria-hidden="true" />
          Bắt đầu luyện nói
        </button>
      </header>

      <section className="glass-panel rounded-lg p-5">
        <div className="mx-auto mb-6 flex max-w-lg items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-5 py-3 text-sm font-black text-emerald-700">
            <CheckCircle2 size={17} aria-hidden="true" />
            Chủ đề
          </span>
          <span className="h-px flex-1 bg-zinc-200" />
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-5 py-3 text-sm font-black text-sky-700">
            <SlidersHorizontal size={17} aria-hidden="true" />
            Nhân vật
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {scenarios.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setScenario(item)}
              className={`rounded-lg border px-4 py-2 text-sm font-black transition ${
                scenario === item ? 'border-sky-300 bg-sky-50 text-sky-700' : 'border-zinc-200 bg-white text-zinc-600 hover:border-sky-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="rounded-lg bg-zinc-50 p-5">
            <h3 className="text-lg font-black text-zinc-950">Thiết lập nhân vật đồng hành</h3>
            <p className="mt-1 text-sm font-semibold text-zinc-500">Avatar sẽ đại diện cho AI tutor trong buổi nói.</p>

            <div className="mt-5 grid grid-cols-5 gap-3">
              {avatars.map((avatar, index) => (
                <button
                  key={`${avatar}-${index}`}
                  type="button"
                  onClick={() => setSelectedAvatar(index)}
                  className={`grid aspect-square place-items-center rounded-full text-3xl transition ${
                    selectedAvatar === index
                      ? 'bg-sky-100 ring-4 ring-sky-300'
                      : 'bg-white ring-1 ring-zinc-200 hover:ring-sky-200'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>

            <label className="mt-6 block text-sm font-black text-zinc-700">
              Tên nhân vật AI
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 bg-white px-4 py-2 font-bold text-zinc-950 outline-none focus:border-sky-300"
              />
            </label>

            <div className="mt-5 rounded-lg bg-white p-4 shadow-sm">
              <p className="text-sm font-black text-zinc-500">Buổi luyện hôm nay</p>
              <p className="mt-2 text-xl font-black text-zinc-950">{scenario}</p>
              <p className="mt-1 text-sm font-semibold text-zinc-500">AI: {name} · Giọng {selectedVoice?.name}</p>
            </div>
          </div>

          <div className="rounded-lg bg-zinc-50 p-5">
            <h3 className="text-lg font-black text-zinc-950">Chọn giọng đọc & quốc gia</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {voices.map((voice) => (
                <button
                  key={voice.id}
                  type="button"
                  onClick={() => setVoiceId(voice.id)}
                  className={`interactive-card flex min-h-20 items-center justify-between rounded-lg border bg-white px-4 py-3 text-left ${
                    voiceId === voice.id ? 'border-sky-300 ring-4 ring-sky-100' : 'border-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid h-10 w-10 place-items-center rounded-lg ${voice.tone}`}>{voice.gender === 'Nữ' ? '♀' : '♂'}</span>
                    <div>
                      <p className="font-black text-zinc-950">{voice.name}</p>
                      <p className="text-xs font-bold text-zinc-500">{voice.accent} · {voice.gender}</p>
                    </div>
                  </div>
                  <Volume2 size={17} className="text-zinc-400" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {topics.slice(0, 3).map((topic) => (
            <div key={topic.id} className="interactive-card rounded-lg border border-zinc-200 bg-white p-4">
              <span className="text-3xl">{topic.icon}</span>
              <p className="mt-3 font-black text-zinc-950">{topic.name}</p>
              <p className="mt-1 text-sm font-semibold text-zinc-500">{topic.nameVi}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
