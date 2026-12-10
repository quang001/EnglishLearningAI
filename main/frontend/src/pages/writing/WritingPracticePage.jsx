import { CheckCircle2, PenLine, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';

export function WritingPracticePage() {
  const [text, setText] = useState('I want improve my English because I need talk with customer.');
  const score = useMemo(() => Math.min(96, 52 + Math.round(text.length / 3)), [text.length]);

  return (
    <div className="page-enter space-y-6">
      <header>
        <p className="text-sm font-black uppercase tracking-wide text-violet-700">Writing AI</p>
        <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-violet-50 text-violet-700">
            <PenLine size={24} aria-hidden="true" />
          </span>
          Luyện viết với phản hồi AI
        </h2>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="glass-panel rounded-lg p-5">
          <div className="flex flex-wrap gap-2">
            {['Email công việc', 'IELTS Part 1', 'Nhật ký 5 câu', 'Mô tả tranh'].map((item) => (
              <button key={item} className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-black text-zinc-700 hover:border-violet-200 hover:bg-violet-50">
                {item}
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="mt-5 min-h-[360px] w-full resize-none rounded-lg border border-zinc-200 bg-white p-4 text-base font-semibold leading-7 text-zinc-800 outline-none focus:border-violet-300"
          />
          <button className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 font-black text-white">
            <Sparkles size={18} aria-hidden="true" />
            AI sửa bài
          </button>
        </section>

        <aside className="space-y-4">
          <section className="glass-panel rounded-lg p-5">
            <h3 className="text-lg font-black text-zinc-950">Điểm bản nháp</h3>
            <p className="mt-4 text-5xl font-black text-violet-700">{score}</p>
            <p className="mt-2 text-sm font-semibold text-zinc-500">Tập trung sửa grammar và collocation.</p>
          </section>
          <section className="glass-panel rounded-lg p-5">
            <h3 className="text-lg font-black text-zinc-950">Gợi ý sửa</h3>
            <div className="mt-4 space-y-3">
              {[
                'I want to improve my English.',
                'I need to talk with customers.',
                'because I need to communicate with customers'
              ].map((item) => (
                <div key={item} className="flex gap-3 rounded-lg bg-emerald-50 px-3 py-3 text-sm font-bold text-emerald-800">
                  <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
                  {item}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
