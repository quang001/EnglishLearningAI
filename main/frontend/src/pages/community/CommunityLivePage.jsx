import { Heart, MessageCircle, Plus, Trophy, UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api.js';

function getInitial(name = 'U') {
  return name.trim().charAt(0).toUpperCase() || 'U';
}

export function CommunityLivePage() {
  const [posts, setPosts] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [error, setError] = useState('');

  async function loadCommunity() {
    try {
      const [postData, leaderboardData] = await Promise.all([
        apiRequest('/community/posts'),
        apiRequest('/community/leaderboard')
      ]);
      setPosts(postData.posts || []);
      setLeaderboard(leaderboardData.entries || []);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    loadCommunity();
  }, []);

  async function toggleLike(postId) {
    try {
      const result = await apiRequest(`/community/posts/${postId}/reactions`, {
        method: 'POST',
        body: JSON.stringify({ reaction: 'like' })
      });

      setPosts((current) =>
        current.map((post) =>
          post._id === postId ? { ...post, likeCount: result.likeCount, likedByMe: result.liked } : post
        )
      );
    } catch (likeError) {
      setError(likeError.message);
    }
  }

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
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">
            Bài chia sẻ, bình luận, lượt tim và bảng xếp hạng được lấy trực tiếp từ MongoDB.
          </p>
        </div>
        <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-black text-white">
          <Plus size={18} aria-hidden="true" />
          Đăng chia sẻ
        </button>
      </header>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">{error}</div>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-4">
          {posts.map((post) => (
            <article key={post._id} className="interactive-card glass-panel rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-sky-100 to-emerald-100 font-black text-sky-700">
                  {getInitial(post.author?.name)}
                </div>
                <div>
                  <p className="font-black text-zinc-950">{post.author?.name || 'Learner'}</p>
                  <p className="text-xs font-bold text-emerald-700">{post.type} · {post.tags?.slice(0, 2).join(', ')}</p>
                </div>
              </div>

              <h3 className="mt-4 text-xl font-black text-zinc-950">{post.title}</h3>
              <p className="mt-2 text-base font-semibold leading-7 text-zinc-700">{post.content}</p>

              {post.linkedSet && (
                <div className="mt-4 rounded-lg border border-sky-100 bg-sky-50 p-3">
                  <p className="text-sm font-black text-sky-800">{post.linkedSet.title}</p>
                  <p className="text-xs font-bold text-sky-700">{post.linkedSet.wordCount} từ · {post.linkedSet.visibility}</p>
                </div>
              )}

              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => toggleLike(post._id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold ${
                    post.likedByMe ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  <Heart size={16} fill={post.likedByMe ? 'currentColor' : 'none'} aria-hidden="true" />
                  {post.likeCount}
                </button>
                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-2 text-sm font-bold text-sky-700">
                  <MessageCircle size={16} aria-hidden="true" />
                  {post.commentCount}
                </span>
              </div>

              {post.commentsPreview?.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-zinc-100 pt-4">
                  {post.commentsPreview.map((comment) => (
                    <div key={comment._id} className="rounded-lg bg-white px-3 py-2 text-sm shadow-sm">
                      <span className="font-black text-zinc-950">{comment.author?.name}: </span>
                      <span className="font-semibold text-zinc-600">{comment.content}</span>
                    </div>
                  ))}
                </div>
              )}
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
              {leaderboard.map((entry) => (
                <div key={entry._id} className="flex items-center justify-between rounded-lg bg-white px-3 py-3 shadow-sm">
                  <span className="font-black text-zinc-950">{entry.rank}. {entry.user?.name}</span>
                  <span className="text-sm font-black text-emerald-700">{entry.xp} XP</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
