import { Bell, Languages, Search, Sparkles, SunMedium, UserRound } from 'lucide-react';

const topLinks = [
  { id: 'dashboard', label: 'Trang chủ' },
  { id: 'sets', label: 'Bộ từ của tôi' },
  { id: 'community', label: 'Cộng đồng' },
  { id: 'explore', label: 'Khám phá bộ từ' },
  { id: 'review', label: 'Lịch ôn' },
  { id: 'admin', label: 'Quản trị' }
];

export function TopNav({ view, setView }) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/82 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-[1500px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setView('dashboard')}
          className="flex shrink-0 items-center gap-2 rounded-lg px-1 py-1"
        >
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-amber-300 via-sky-300 to-emerald-400 text-xl shadow-soft">
            🤓
          </span>
          <span className="text-xl font-black text-sky-600">
            Vocab<span className="text-amber-500">AI</span>
          </span>
        </button>

        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {topLinks.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`rounded-lg px-3 py-2 text-sm font-bold transition ${
                  active ? 'bg-emerald-50 text-emerald-700' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto hidden min-w-56 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 xl:flex">
          <Search size={17} className="text-zinc-400" aria-hidden="true" />
          <input
            className="w-full bg-transparent text-sm font-semibold text-zinc-700 outline-none placeholder:text-zinc-400"
            placeholder="Tìm bộ từ, chủ đề..."
          />
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-amber-500 shadow-sm">
            <SunMedium size={18} aria-hidden="true" />
          </button>
          <button type="button" className="hidden h-10 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 text-sm font-black text-zinc-700 shadow-sm sm:inline-flex">
            <Languages size={16} aria-hidden="true" />
            VI
          </button>
          <button type="button" className="relative grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-sm">
            <Bell size={18} aria-hidden="true" />
            <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">
              1
            </span>
          </button>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-700 shadow-sm">
            <UserRound size={19} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setView('coach')} className="hidden h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-bold text-white shadow-soft xl:inline-flex">
            <Sparkles size={16} aria-hidden="true" />
            AI Plan
          </button>
        </div>
      </div>
    </header>
  );
}
