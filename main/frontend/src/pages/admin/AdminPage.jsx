import { BarChart3, Database, ShieldCheck, UsersRound } from 'lucide-react';

export function AdminPage({ stats, topics, customSets }) {
  const rows = [
    ['Bộ từ public', customSets.filter((set) => set.visibility === 'public').length, 'Từ backend'],
    ['Bộ từ riêng', customSets.filter((set) => set.visibility !== 'public').length, 'Từ backend'],
    ['Từ hệ thống', stats.totalWords, 'Từ backend'],
    ['Chủ đề', topics.length, 'Từ backend']
  ];

  return (
    <div className="page-enter space-y-6">
      <header>
        <p className="text-sm font-black uppercase tracking-wide text-zinc-600">Admin</p>
        <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-zinc-100 text-zinc-700">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>
          Quản trị hệ thống
        </h2>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {rows.map(([label, value, note], index) => {
          const Icon = [UsersRound, Database, BarChart3, ShieldCheck][index];
          return (
            <div key={label} className="interactive-card glass-panel rounded-lg p-5">
              <Icon className="text-emerald-600" size={24} aria-hidden="true" />
              <p className="mt-4 text-sm font-bold text-zinc-500">{label}</p>
              <p className="mt-1 text-3xl font-black text-zinc-950">{value}</p>
              <p className="mt-2 text-xs font-bold text-emerald-700">{note}</p>
            </div>
          );
        })}
      </section>

      <section className="glass-panel overflow-hidden rounded-lg">
        <div className="border-b border-zinc-200 p-5">
          <h3 className="text-xl font-black text-zinc-950">Kiểm duyệt bộ từ mới</h3>
        </div>
        <div className="divide-y divide-zinc-100">
          {customSets.map((set) => (
            <div key={set.id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_160px_180px] md:items-center">
              <div>
                <p className="font-black text-zinc-950">{set.title}</p>
                <p className="text-sm font-semibold text-zinc-500">{set.description}</p>
              </div>
              <span className="rounded-lg bg-sky-50 px-3 py-2 text-center text-sm font-black text-sky-700">
                {set.words.length} từ
              </span>
              <div className="flex gap-2">
                <button className="min-h-10 flex-1 rounded-lg bg-emerald-600 text-sm font-black text-white">Duyệt</button>
                <button className="min-h-10 flex-1 rounded-lg bg-zinc-100 text-sm font-black text-zinc-700">Ẩn</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
