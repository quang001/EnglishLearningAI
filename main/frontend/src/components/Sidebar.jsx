import {
  Bot,
  Brain,
  CalendarCheck,
  Camera,
  Compass,
  FolderPlus,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  MessageSquareText,
  Mic2,
  PenLine,
  ShieldCheck,
  UsersRound,
  Sparkles
} from 'lucide-react';

const navGroups = [
  {
    label: 'Từ vựng',
    items: [
      { id: 'dashboard', label: 'Trang chủ', icon: LayoutDashboard },
      { id: 'sets', label: 'Bộ từ của tôi', icon: FolderPlus },
      { id: 'explore', label: 'Khám phá bộ từ', icon: Compass },
      { id: 'review', label: 'Lịch ôn', icon: CalendarCheck }
    ]
  },
  {
    label: 'Luyện tập',
    items: [
      { id: 'study', label: 'Học từ', icon: LibraryBig },
      { id: 'writing', label: 'Luyện viết', icon: PenLine },
      { id: 'speaking', label: 'Luyện nói', icon: Mic2 },
      { id: 'conversation', label: 'Hội thoại AI', icon: MessageSquareText },
      { id: 'palace', label: 'Memory Palace 3D', icon: Camera }
    ]
  },
  {
    label: 'Cộng đồng',
    items: [{ id: 'community', label: 'Cộng đồng', icon: UsersRound }]
  },
  {
    label: 'Hệ thống',
    items: [
      { id: 'coach', label: 'AI Coach', icon: Brain },
      { id: 'admin', label: 'Quản trị', icon: ShieldCheck }
    ]
  }
];

export function Sidebar({ view, setView }) {
  return (
    <aside className="border-b border-zinc-200/80 bg-white/75 px-4 py-4 backdrop-blur-xl lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5">
      <div className="glass-panel rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-orange-100 to-sky-100 text-2xl">
            🧑‍🚀
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-zinc-950">Administrator</p>
            <p className="truncate text-xs font-semibold text-zinc-500">vuanhtuanfoc@gmail...</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-emerald-50 px-2 py-2">
            <p className="text-lg font-black text-emerald-700">12</p>
            <p className="text-[10px] font-bold uppercase text-emerald-700">Streak</p>
          </div>
          <div className="rounded-lg bg-sky-50 px-2 py-2">
            <p className="text-lg font-black text-sky-700">78%</p>
            <p className="text-[10px] font-bold uppercase text-sky-700">Đúng</p>
          </div>
          <div className="rounded-lg bg-amber-50 px-2 py-2">
            <p className="text-lg font-black text-amber-700">42</p>
            <p className="text-[10px] font-bold uppercase text-amber-700">Yếu</p>
          </div>
        </div>
      </div>

      <nav className="mt-4 flex gap-3 overflow-x-auto pb-1 lg:block lg:space-y-5 lg:overflow-visible lg:pb-0">
        {navGroups.map((group) => (
          <div key={group.label} className="min-w-52 shrink-0 lg:min-w-0">
            <p className="mb-2 px-2 text-xs font-black uppercase tracking-wide text-zinc-400">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`group flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold transition ${
                      active
                        ? 'bg-sky-50 text-sky-700 shadow-sm ring-1 ring-sky-100'
                        : 'text-zinc-600 hover:bg-white hover:text-zinc-950 hover:shadow-sm'
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                        active
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-zinc-100 text-zinc-500 group-hover:bg-emerald-50 group-hover:text-emerald-700'
                      }`}
                    >
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-6 hidden rounded-lg border border-emerald-100 bg-emerald-50 p-4 lg:block">
        <div className="flex items-center gap-2 text-emerald-700">
          <Bot size={18} aria-hidden="true" />
          <p className="text-sm font-black">AI đang theo dõi tiến độ</p>
        </div>
        <p className="mt-2 text-xs font-semibold leading-5 text-emerald-800/80">
          Hôm nay nên ôn 20 từ và luyện nói 8 phút.
        </p>
      </div>

      <button
        type="button"
        className="mt-4 hidden min-h-11 w-full items-center gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-bold text-zinc-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 lg:flex"
      >
        <LogOut size={18} aria-hidden="true" />
        Đăng xuất
      </button>
    </aside>
  );
}

const navItems = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'study', label: 'Học từ', icon: LibraryBig },
  { id: 'sets', label: 'Bộ từ', icon: FolderPlus },
  { id: 'review', label: 'Ôn tập', icon: CalendarCheck },
  { id: 'palace', label: 'Memory Palace', icon: Camera },
  { id: 'coach', label: 'AI Coach', icon: Brain }
];

function SidebarLegacy({ view, setView }) {
  return (
    <aside className="border-b border-zinc-200 bg-white/90 px-4 py-3 lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-600 text-white">
          <Sparkles size={22} aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Cognitive AI</p>
          <h1 className="text-lg font-bold text-zinc-950">English Learning</h1>
        </div>
      </div>

      <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:mt-8 lg:flex-col lg:overflow-visible lg:pb-0">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-soft'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
              }`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
