import { Heart, MessageCircle, Plus, Trophy, UsersRound } from 'lucide-react';

const posts = [
  {
    name: 'Minh Anh',
    badge: '12 ngày streak',
    text: 'Mình vừa tạo bộ từ "Airport survival" cho người mới đi du lịch.',
    likes: 128,
    comments: 16
  },
  {
    name: 'Hoàng Nam',
    badge: 'Top reviewer',
    text: 'Tip: từ nào hay quên thì đưa vào Memory Palace 3D, nhớ lâu hơn hẳn.',
    likes: 96,
    comments: 9
  },
  {
    name: 'Linh Tran',
    badge: 'Speaking club',
    text: 'Tối nay có phòng luyện nói chủ đề interview, ai tham gia không?',
    likes: 154,
    comments: 21
  }
];

export function CommunityPage() {
  return (
    <div className="page-enter space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">Community</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <UsersRound size={24} aria-hidden="true" />
            </span>
            Cộng đồng học tập
          </h2>
        </div>
        <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-black text-white">
          <Plus size={18} aria-hidden="true" />
          Đăng chia sẻ
        </button>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-4">
          {posts.map((post) => (
            <article key={post.name} className="interactive-card glass-panel rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-sky-100 to-emerald-100 font-black text-sky-700">
                  {post.name.charAt(0)}
                </div>
                <div>
                  <p className="font-black text-zinc-950">{post.name}</p>
                  <p className="text-xs font-bold text-emerald-700">{post.badge}</p>
                </div>
              </div>
              <p className="mt-4 text-base font-semibold leading-7 text-zinc-700">{post.text}</p>
              <div className="mt-4 flex gap-3">
                <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700">
                  <Heart size={16} aria-hidden="true" />
                  {post.likes}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-2 text-sm font-bold text-sky-700">
                  <MessageCircle size={16} aria-hidden="true" />
                  {post.comments}
                </span>
              </div>
            </article>
          ))}
        </section>

        <aside className="space-y-4">
          <section className="glass-panel rounded-lg p-5">
            <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
              <Trophy className="text-amber-500" size={20} aria-hidden="true" />
              Bảng xếp hạng tuần
            </h3>
            <div className="mt-4 space-y-3">
              {['Anh Khoa', 'Mai Chi', 'Quang Huy', 'Thanh Vy'].map((name, index) => (
                <div key={name} className="flex items-center justify-between rounded-lg bg-white px-3 py-3 shadow-sm">
                  <span className="font-black text-zinc-950">{index + 1}. {name}</span>
                  <span className="text-sm font-black text-emerald-700">{980 - index * 120} XP</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
