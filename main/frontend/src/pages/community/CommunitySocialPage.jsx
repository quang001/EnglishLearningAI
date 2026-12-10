import { Heart, MessageCircle, Plus, Reply, Send, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PublicProfileModal } from '../../components/PublicProfileModal.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const avatarColors = {
  emerald: 'from-[#cdf2e3] to-[#d6ebfa] text-[#0b6e54]',
  amber: 'from-[#fceec2] to-[#ffe0d3] text-[#c1401f]',
  violet: 'from-[#e7e0ff] to-[#d6ebfa] text-[#4f38b3]',
  zinc: 'from-[#eef6fd] to-[#fad9ea] text-[#30363d]'
};

const profileCopy = {
  vi: {
    title: 'Hồ sơ người học',
    subtitle: 'Thông tin công khai trong cộng đồng',
    bio: 'Giới thiệu',
    goal: 'Mục tiêu',
    level: 'Trình độ',
    joined: 'Tham gia',
    defaultBio: 'Người học chưa cập nhật giới thiệu.',
    defaultGoal: 'Đang xây dựng thói quen học từ vựng mỗi ngày.',
    words: 'Từ đã học',
    accuracy: 'Chính xác'
  },
  en: {
    title: 'Learner profile',
    subtitle: 'Public community information',
    bio: 'Bio',
    goal: 'Goal',
    level: 'Level',
    joined: 'Joined',
    defaultBio: 'This learner has not added a bio yet.',
    defaultGoal: 'Building a daily vocabulary habit.',
    words: 'Learned words',
    accuracy: 'Accuracy'
  }
};

function initial(name = 'U') {
  return name.trim().charAt(0).toUpperCase() || 'U';
}

function UserAvatar({ user, size = 'md', className = '' }) {
  const sizeClass = {
    sm: 'h-9 w-9 text-sm',
    md: 'h-12 w-12 text-base',
    lg: 'h-20 w-20 text-3xl'
  }[size];
  const colorClass = avatarColors[user?.avatarColor] || avatarColors.emerald;

  return (
    <div className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br ${colorClass} font-black ${sizeClass} ${className}`}>
      {user?.avatarUrl ? <img src={user.avatarUrl} alt={cleanText(user.name) || 'Learner'} className="h-full w-full object-cover" /> : initial(user?.name)}
    </div>
  );
}

function groupReplies(comments) {
  const roots = [];
  const byId = new Map();

  comments.forEach((comment) => byId.set(comment._id, { ...comment, replies: [] }));
  comments.forEach((comment) => {
    const item = byId.get(comment._id);
    if (comment.parent && byId.has(comment.parent)) {
      byId.get(comment.parent).replies.push(item);
    } else {
      roots.push(item);
    }
  });

  return roots;
}

function UserProfileModal({ user, onClose, t, language }) {
  if (!user) return null;
  const text = profileCopy[language] || profileCopy.vi;
  const joinedDate = user.createdAt
    ? new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'vi-VN', { month: 'short', year: 'numeric' }).format(new Date(user.createdAt))
    : '--';

  return (
    <div className="community-profile-backdrop fixed inset-0 z-50 isolate grid place-items-center bg-zinc-950/55 p-4 backdrop-blur-sm">
      <button type="button" aria-label="Close learner profile" onClick={onClose} className="absolute inset-0 cursor-default" />
      <div className="community-profile-modal relative z-10 w-full max-w-xl overflow-hidden rounded-[22px] bg-white shadow-2xl ring-1 ring-white/70 dark:bg-zinc-900 dark:ring-zinc-800">
        <button onClick={onClose} className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-2xl bg-zinc-100 text-zinc-600 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200">
          <X size={18} aria-hidden="true" />
        </button>

        <div className="relative overflow-hidden bg-[#22061a] px-6 pb-16 pt-7 text-white">
          <div className="pointer-events-none absolute -left-16 -top-20 h-44 w-44 rounded-full bg-rose-500/20 blur-3xl" />
          <div className="pointer-events-none absolute right-[-3rem] top-[-4rem] h-44 w-44 rounded-full border border-white/10" />
          <p className="relative z-10 text-xs font-black uppercase tracking-wide text-emerald-200">{text.title}</p>
          <p className="relative z-10 mt-1 text-sm font-semibold text-zinc-300">{text.subtitle}</p>
        </div>

        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <UserAvatar user={user} size="lg" className="ring-4 ring-white dark:ring-zinc-900" />
              <div className="pb-1">
                <h3 className="text-2xl font-black text-zinc-950 dark:text-white">{cleanText(user.name) || t('community.learner')}</h3>
                <p className="mt-1 text-sm font-bold text-zinc-500">{cleanText(user.email)}</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
              <UserRound size={16} aria-hidden="true" />
              {text.level}: {cleanText(user.level) || 'A2'}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-2xl font-black text-emerald-700">12</p>
              <p className="text-xs font-black uppercase text-emerald-700">{t('common.streak')}</p>
            </div>
            <div className="rounded-2xl bg-sky-50 p-4">
              <p className="text-2xl font-black text-sky-700">620</p>
              <p className="text-xs font-black uppercase text-sky-700">{text.words}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-2xl font-black text-amber-700">78%</p>
              <p className="text-xs font-black uppercase text-amber-700">{text.accuracy}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-xs font-black uppercase text-zinc-400">{text.bio}</p>
              <p className="mt-2 text-sm font-semibold leading-6 text-zinc-700 dark:text-zinc-200">{cleanText(user.bio) || text.defaultBio}</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-xs font-black uppercase text-zinc-400">{text.goal}</p>
              <p className="mt-2 text-sm font-semibold leading-6 text-zinc-700 dark:text-zinc-200">{cleanText(user.goal) || text.defaultGoal}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-zinc-100 px-3 py-2 text-xs font-black text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {text.joined}: {joinedDate}
            </span>
            <span className="rounded-full bg-violet-50 px-3 py-2 text-xs font-black text-violet-700">Community Learner</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CommentItem({ comment, onReply, onProfile, t }) {
  const [replying, setReplying] = useState(false);
  const [content, setContent] = useState('');

  async function submitReply() {
    if (!content.trim()) return;
    await onReply(comment._id, content);
    setContent('');
    setReplying(false);
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button onClick={() => onProfile(comment.author)} className="rounded-full transition hover:-translate-y-0.5 hover:shadow-md">
          <UserAvatar user={comment.author} size="sm" />
        </button>
        <div className="flex-1">
          <div className="rounded-lg bg-zinc-100 px-3 py-2 dark:bg-zinc-900">
            <button onClick={() => onProfile(comment.author)} className="text-sm font-black text-zinc-950 dark:text-white">
              {cleanText(comment.author?.name)}
            </button>
            <p className="text-sm font-semibold leading-6 text-zinc-700 dark:text-zinc-200">{cleanText(comment.content)}</p>
          </div>
          <button onClick={() => setReplying((current) => !current)} className="mt-1 inline-flex items-center gap-1 text-xs font-black text-zinc-500 hover:text-emerald-700">
            <Reply size={13} aria-hidden="true" />
            {t('common.reply')}
          </button>
        </div>
      </div>

      {replying && (
        <div className="ml-11 flex gap-2">
          <input
            value={content}
            onChange={(event) => setContent(event.target.value)}
            className="min-h-10 flex-1 rounded-lg border border-zinc-200 px-3 text-sm font-semibold outline-none dark:bg-zinc-950"
            placeholder={t('community.replyPlaceholder')}
          />
          <button onClick={submitReply} className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-600 text-white">
            <Send size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {comment.replies?.length > 0 && (
        <div className="ml-11 space-y-2">
          {comment.replies.map((reply) => (
            <CommentItem key={reply._id} comment={reply} onReply={onReply} onProfile={onProfile} t={t} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommunitySocialPage() {
  const { isAuthenticated, requestLogin } = useAuth();
  const { t, language } = useSettings();
  const [posts, setPosts] = useState([]);
  const [expandedPostId, setExpandedPostId] = useState(null);
  const [comments, setComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [postFormOpen, setPostFormOpen] = useState(false);
  const [postForm, setPostForm] = useState({ title: '', content: '', type: 'tip' });
  const [profileUser, setProfileUser] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadPosts() {
    const postData = await apiRequest('/community/posts');
    setPosts(postData.posts || []);
  }

  useEffect(() => {
    loadPosts().catch((loadError) => setError(loadError.message));
  }, []);

  async function requireUserAction(action) {
    if (!isAuthenticated) {
      requestLogin('login');
      return;
    }
    await action();
  }

  async function toggleLike(postId) {
    await requireUserAction(async () => {
      const result = await apiRequest(`/community/posts/${postId}/reactions`, {
        method: 'POST',
        body: JSON.stringify({ reaction: 'like' })
      });
      setPosts((current) => current.map((post) => (post._id === postId ? { ...post, likeCount: result.likeCount, likedByMe: result.liked } : post)));
    });
  }

  async function loadComments(postId) {
    const data = await apiRequest(`/community/posts/${postId}/comments`);
    setComments((current) => ({ ...current, [postId]: groupReplies(data.comments || []) }));
    setExpandedPostId(postId);
  }

  async function addComment(postId, parent = null, text = null) {
    await requireUserAction(async () => {
      const content = text ?? commentDrafts[postId];
      if (!content?.trim()) return;
      await apiRequest(`/community/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: content.trim(), parent })
      });
      setCommentDrafts((current) => ({ ...current, [postId]: '' }));
      await loadComments(postId);
      await loadPosts();
    });
  }

  async function createPost() {
    await requireUserAction(async () => {
      if (!postForm.title.trim() || !postForm.content.trim()) return;
      const result = await apiRequest('/community/posts', {
        method: 'POST',
        body: JSON.stringify({
          ...postForm,
          tags: ['community']
        })
      });
      setPostForm({ title: '', content: '', type: 'tip' });
      setPostFormOpen(false);
      setNotice(result.moderation?.message || 'Bài viết đã được gửi và đang chờ duyệt.');
      await loadPosts();
    });
  }

  return (
    <div className="page-enter community-page mx-auto max-w-4xl space-y-5">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">{t('community.eyebrow')}</p>
          <h2 className="text-3xl font-black text-zinc-950 dark:text-white">{t('community.title')}</h2>
          <p className="mt-2 text-sm font-semibold text-zinc-500">{t('community.subtitle')}</p>
        </div>
        <button onClick={() => (isAuthenticated ? setPostFormOpen((current) => !current) : requestLogin('login'))} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-black text-white">
          <Plus size={18} aria-hidden="true" />
          {t('community.share')}
        </button>
      </header>

      {error && <div className="rounded-lg bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</div>}
      {notice && <div className="rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-700">{notice}</div>}

      {postFormOpen && (
        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
          <input
            value={postForm.title}
            onChange={(event) => setPostForm((current) => ({ ...current, title: event.target.value }))}
            className="min-h-11 w-full rounded-lg border border-zinc-200 px-3 font-bold outline-none dark:bg-zinc-900"
            placeholder={t('community.titlePlaceholder')}
          />
          <textarea
            value={postForm.content}
            onChange={(event) => setPostForm((current) => ({ ...current, content: event.target.value }))}
            className="mt-3 min-h-28 w-full resize-none rounded-lg border border-zinc-200 p-3 font-semibold outline-none dark:bg-zinc-900"
            placeholder={t('community.contentPlaceholder')}
          />
          <button onClick={createPost} className="mt-3 min-h-11 rounded-lg bg-zinc-950 px-5 text-sm font-black text-white">
            {t('common.publish')}
          </button>
        </section>
      )}

      {posts.map((post) => (
        <article key={post._id} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-3">
            <button onClick={() => setProfileUser(post.author)} className="rounded-full transition hover:-translate-y-0.5 hover:shadow-md">
              <UserAvatar user={post.author} size="md" />
            </button>
            <div>
              <button onClick={() => setProfileUser(post.author)} className="font-black text-zinc-950 dark:text-white">
                {cleanText(post.author?.name) || t('community.learner')}
              </button>
              <p className="text-xs font-bold text-emerald-700">{cleanText(post.type)} · {post.tags?.slice(0, 2).map(cleanText).join(', ')}</p>
            </div>
          </div>

          <h3 className="mt-4 text-xl font-black text-zinc-950 dark:text-white">{cleanText(post.title)}</h3>
          <p className="mt-2 text-base font-semibold leading-7 text-zinc-700 dark:text-zinc-200">{cleanText(post.content)}</p>

          <div className="mt-4 flex gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <button onClick={() => toggleLike(post._id)} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-black ${post.likedByMe ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'}`}>
              <Heart size={16} fill={post.likedByMe ? 'currentColor' : 'none'} aria-hidden="true" />
              {post.likeCount}
            </button>
            <button onClick={() => (expandedPostId === post._id ? setExpandedPostId(null) : loadComments(post._id))} className="inline-flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-2 text-sm font-black text-sky-700">
              <MessageCircle size={16} aria-hidden="true" />
              {post.commentCount}
            </button>
          </div>

          {expandedPostId === post._id && (
            <div className="mt-4 space-y-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <div className="flex gap-2">
                <input
                  value={commentDrafts[post._id] || ''}
                  onChange={(event) => setCommentDrafts((current) => ({ ...current, [post._id]: event.target.value }))}
                  className="min-h-11 flex-1 rounded-lg border border-zinc-200 px-3 text-sm font-semibold outline-none dark:bg-zinc-900"
                  placeholder={t('community.commentPlaceholder')}
                />
                <button onClick={() => addComment(post._id)} className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-600 text-white">
                  <Send size={17} aria-hidden="true" />
                </button>
              </div>

              {(comments[post._id] || []).map((comment) => (
                <CommentItem
                  key={comment._id}
                  comment={comment}
                  onProfile={setProfileUser}
                  onReply={(parentId, text) => addComment(post._id, parentId, text)}
                  t={t}
                />
              ))}
            </div>
          )}
        </article>
      ))}

      <PublicProfileModal user={profileUser} onClose={() => setProfileUser(null)} />
    </div>
  );
}
