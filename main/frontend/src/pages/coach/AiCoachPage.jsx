import { Brain, Sparkles, Target } from 'lucide-react';

export function AiCoachPage({ stats }) {
  const weakTopic = stats.weakTopics[0]?.nameVi || 'Business';
  const plan = {
    newWords: stats.dueToday > 20 ? 5 : 10,
    reviewWords: Math.max(12, Math.min(stats.dueToday || 20, 30)),
    focusTopic: weakTopic,
    recommendations: [
      `Ôn nhóm ${weakTopic} trước khi học từ mới.`,
      'Từ bị quên nên được đưa vào flashcard trong 24 giờ tới.',
      'Chọn một không gian thật để gắn nhãn các từ khó nhớ.'
    ]
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">AI cá nhân hóa</p>
        <h2 className="mt-1 text-3xl font-bold text-zinc-950">Kế hoạch học hôm nay</h2>
      </header>

      <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
              <Brain size={28} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-zinc-950">Trợ lý học tập</h3>
              <p className="mt-1 text-sm font-medium text-zinc-500">
                Đã học {stats.learnedWords} từ, độ chính xác {stats.accuracy}%.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-emerald-50 px-4 py-3">
              <p className="text-2xl font-bold text-emerald-700">{plan.newWords}</p>
              <p className="text-xs font-bold text-emerald-700">Từ mới</p>
            </div>
            <div className="rounded-lg bg-amber-50 px-4 py-3">
              <p className="text-2xl font-bold text-amber-700">{plan.reviewWords}</p>
              <p className="text-xs font-bold text-amber-700">Từ ôn</p>
            </div>
            <div className="rounded-lg bg-sky-50 px-4 py-3">
              <p className="text-2xl font-bold text-sky-700">5</p>
              <p className="text-xs font-bold text-sky-700">Từ yếu</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="text-emerald-600" size={22} aria-hidden="true" />
            <h3 className="text-xl font-bold text-zinc-950">Đề xuất</h3>
          </div>
          <div className="space-y-3">
            {plan.recommendations.map((item) => (
              <div key={item} className="rounded-lg border border-zinc-100 bg-zinc-50 px-4 py-3 font-semibold text-zinc-700">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center gap-2">
            <Target className="text-rose-600" size={22} aria-hidden="true" />
            <h3 className="text-xl font-bold text-zinc-950">Tập trung</h3>
          </div>
          <div className="rounded-lg bg-rose-50 p-4">
            <p className="text-sm font-bold uppercase tracking-wide text-rose-700">Chủ đề yếu</p>
            <p className="mt-2 text-2xl font-bold text-rose-700">{plan.focusTopic}</p>
          </div>
          <div className="mt-4 rounded-lg bg-zinc-50 p-4">
            <p className="text-sm font-bold text-zinc-500">Nhịp ôn</p>
            <p className="mt-2 text-base font-semibold text-zinc-950">Ngày 1 → Ngày 2 → Ngày 5 → Ngày 12 → Ngày 30</p>
          </div>
        </section>
      </div>
    </div>
  );
}
