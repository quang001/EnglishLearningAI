import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BadgeCheck,
  Ban,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Eye,
  FileText,
  Filter,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  Lock,
  LockKeyhole,
  LogOut,
  MessageSquareWarning,
  Pin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  UserRoundCog,
  UsersRound,
  X
} from 'lucide-react';
import { ADMIN_API_URL, ADMIN_HEALTH_URL, apiRequest, clearSession, getStoredUser, loginAdmin, logoutAdmin } from './api.js';

const numberFormat = new Intl.NumberFormat('vi-VN');
const roles = ['student', 'teacher', 'admin'];
const accountStatuses = ['active', 'locked'];
const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const visibilityOptions = ['system', 'private', 'public'];
const postStatuses = ['pending', 'active', 'rejected', 'hidden', 'archived'];

const navItems = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'users', label: 'Người dùng', icon: UsersRound },
  { id: 'content', label: 'Nội dung học', icon: BookOpen },
  { id: 'community', label: 'Cộng đồng', icon: MessageSquareWarning },
  { id: 'system', label: 'Hệ thống', icon: Database }
];

function formatNumber(value) {
  return numberFormat.format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return '--';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

function buildQuery(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

function toneClass(tone) {
  return tone ? `tone-${tone}` : '';
}

function StatusPill({ value }) {
  return <span className={`status-pill ${toneClass(value)}`}>{value}</span>;
}

function IconButton({ title, children, className = '', ...props }) {
  return (
    <button className={`icon-button ${className}`} type="button" title={title} aria-label={title} {...props}>
      {children}
    </button>
  );
}

function LoadingBlock({ label = 'Đang tải dữ liệu' }) {
  return (
    <div className="loading-block">
      <Loader2 className="spin" size={20} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

function EmptyBlock({ label }) {
  return (
    <div className="empty-block">
      <Database size={20} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

function ErrorBanner({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="error-banner" role="alert">
      <span>{message}</span>
      {onClose && (
        <IconButton title="Đóng" onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
}

function Modal({ title, subtitle, children, onClose, footer }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <button className="modal-scrim" type="button" aria-label="Đóng" onClick={onClose} />
      <section className="modal-panel">
        <header className="modal-header">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <IconButton title="Đóng" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </IconButton>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </section>
    </div>
  );
}

function Pager({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;

  return (
    <div className="pager">
      <IconButton title="Trang trước" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>
        <ChevronLeft size={16} aria-hidden="true" />
      </IconButton>
      <span>
        {pagination.page} / {pagination.pages}
      </span>
      <IconButton title="Trang sau" disabled={pagination.page >= pagination.pages} onClick={() => onPage(pagination.page + 1)}>
        <ChevronRight size={16} aria-hidden="true" />
      </IconButton>
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('admin@vocabai.local');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await loginAdmin(email, password);
      onLogin(user);
    } catch (err) {
      setError(err.message || 'Không đăng nhập được');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-panel">
        <div className="brand-mark">
          <ShieldCheck size={28} aria-hidden="true" />
        </div>
        <h1>VocabAI Admin</h1>
        <p>Đăng nhập quản trị</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
          </label>
          <label>
            Mật khẩu
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
            />
          </label>
          <ErrorBanner message={error} onClose={() => setError('')} />
          <button className="primary-button full" type="submit" disabled={loading}>
            {loading ? <Loader2 className="spin" size={18} aria-hidden="true" /> : <LockKeyhole size={18} aria-hidden="true" />}
            Đăng nhập
          </button>
        </form>
      </section>
    </main>
  );
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <article className={`metric-card ${toneClass(tone)}`}>
      <div className="metric-icon">
        <Icon size={20} aria-hidden="true" />
      </div>
      <div>
        <p>{label}</p>
        <strong>{formatNumber(value)}</strong>
        {note && <span>{note}</span>}
      </div>
    </article>
  );
}

function DashboardView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await apiRequest('/dashboard'));
    } catch (err) {
      setError(err.message || 'Không tải được dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const maxActivity = useMemo(() => {
    const totals = (data?.activity || []).map((day) => day.users + day.words + day.posts + day.writings);
    return Math.max(...totals, 1);
  }, [data]);

  if (loading) return <LoadingBlock />;

  const stats = data?.stats || {};
  const rolesDistribution = data?.distributions?.roles || {};
  const postDistribution = data?.distributions?.posts || {};

  return (
    <div className="view-stack">
      <div className="view-header">
        <div>
          <p className="eyebrow">Quản trị hệ thống</p>
          <h2>Tổng quan vận hành</h2>
        </div>
        <IconButton title="Tải lại" onClick={loadDashboard}>
          <RefreshCw size={18} aria-hidden="true" />
        </IconButton>
      </div>
      <ErrorBanner message={error} onClose={() => setError('')} />

      <section className="metric-grid">
        <StatCard icon={UsersRound} label="Người dùng" value={stats.totalUsers} note={`+${formatNumber(stats.newUsersThisWeek)} tuần này`} tone="sky" />
        <StatCard icon={BookOpen} label="Từ vựng" value={stats.totalWords} note={`${formatNumber(stats.totalTopics)} chủ đề`} tone="emerald" />
        <StatCard icon={FileText} label="Bộ từ" value={stats.totalSets} note={`${formatNumber(stats.totalReviewCards)} thẻ ôn`} tone="amber" />
        <StatCard icon={Activity} label="Tương tác" value={stats.totalPosts} note={`${formatNumber(stats.dueReviewCards)} thẻ đến hạn`} tone="rose" />
      </section>

      <section className="dashboard-grid">
        <div className="panel large">
          <div className="panel-title">
            <BarChart3 size={19} aria-hidden="true" />
            <h3>Hoạt động 7 ngày</h3>
          </div>
          <div className="activity-chart">
            {(data?.activity || []).map((day) => {
              const total = day.users + day.words + day.posts + day.writings;
              const height = Math.max((total / maxActivity) * 100, 8);
              return (
                <div className="activity-day" key={day.date}>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ height: `${height}%` }}>
                      <span style={{ height: `${(day.users / Math.max(total, 1)) * 100}%` }} />
                      <span style={{ height: `${(day.words / Math.max(total, 1)) * 100}%` }} />
                      <span style={{ height: `${(day.posts / Math.max(total, 1)) * 100}%` }} />
                      <span style={{ height: `${(day.writings / Math.max(total, 1)) * 100}%` }} />
                    </div>
                  </div>
                  <small>{day.date.slice(5)}</small>
                </div>
              );
            })}
          </div>
          <div className="chart-legend">
            <span className="legend users">User</span>
            <span className="legend words">Từ</span>
            <span className="legend posts">Post</span>
            <span className="legend writings">Viết</span>
          </div>
        </div>

        <div className="panel">
          <div className="panel-title">
            <Gauge size={19} aria-hidden="true" />
            <h3>Phân bố</h3>
          </div>
          <div className="distribution-list">
            {roles.map((role) => (
              <div key={role}>
                <span>{role}</span>
                <strong>{formatNumber(rolesDistribution[role])}</strong>
              </div>
            ))}
            {postStatuses.map((status) => (
              <div key={status}>
                <span>post {status}</span>
                <strong>{formatNumber(postDistribution[status])}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-grid three">
        <div className="panel">
          <div className="panel-title">
            <UsersRound size={19} aria-hidden="true" />
            <h3>User mới</h3>
          </div>
          <div className="compact-list">
            {(data?.recentUsers || []).map((user) => (
              <div className="compact-row" key={user.id}>
                <div className={`avatar ${user.role}`}>{user.name.slice(0, 1)}</div>
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <StatusPill value={user.role} />
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-title">
            <MessageSquareWarning size={19} aria-hidden="true" />
            <h3>Bài cộng đồng</h3>
          </div>
          <div className="compact-list">
            {(data?.recentPosts || []).map((post) => (
              <div className="compact-row text-row" key={post.id}>
                <div>
                  <strong>{post.title}</strong>
                  <span>{post.author?.name || 'Ẩn danh'} · {formatDate(post.updatedAt)}</span>
                </div>
                <StatusPill value={post.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-title">
            <GraduationCap size={19} aria-hidden="true" />
            <h3>Xếp hạng tháng</h3>
          </div>
          <div className="compact-list">
            {(data?.topLeaderboard || []).map((entry) => (
              <div className="compact-row" key={entry.id}>
                <span className="rank">#{entry.rank || '-'}</span>
                <div>
                  <strong>{entry.user?.name || 'Unknown'}</strong>
                  <span>{formatNumber(entry.xp)} XP · {entry.streakDays} streak</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function UsersView() {
  const [draft, setDraft] = useState({ q: '', role: '', status: '' });
  const [filters, setFilters] = useState({ q: '', role: '', status: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ users: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await apiRequest(`/users${buildQuery({ ...filters, page, limit: 12 })}`));
    } catch (err) {
      setError(err.message || 'Không tải được người dùng');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function updateUser(id, patch) {
    setSavingId(id);
    setError('');
    try {
      const result = await apiRequest(`/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch)
      });
      setData((current) => ({
        ...current,
        users: current.users.map((user) => (user.id === id ? result.user : user))
      }));
    } catch (err) {
      setError(err.message || 'Không cập nhật được người dùng');
    } finally {
      setSavingId('');
    }
  }

  async function toggleUserLock(user) {
    if (user.status === 'locked') {
      await updateUser(user.id, { status: 'active' });
      return;
    }

    const reason = window.prompt('Nhập lý do khóa tài khoản:', 'Vi phạm quy định cộng đồng.');
    if (reason === null) return;
    await updateUser(user.id, { status: 'locked', lockedReason: reason.trim() || 'Tài khoản bị khóa bởi quản trị viên.' });
  }

  async function deleteUser(user) {
    if (!window.confirm(`Xóa tài khoản ${user.email}? Tài khoản sẽ bị vô hiệu hóa và ẩn khỏi danh sách.`)) return;
    setSavingId(user.id);
    setError('');

    try {
      await apiRequest(`/users/${user.id}`, { method: 'DELETE' });
      setData((current) => ({
        ...current,
        users: current.users.filter((item) => item.id !== user.id),
        pagination: current.pagination ? { ...current.pagination, total: Math.max(current.pagination.total - 1, 0) } : current.pagination
      }));
    } catch (err) {
      setError(err.message || 'Không xóa được tài khoản');
    } finally {
      setSavingId('');
    }
  }

  return (
    <div className="view-stack">
      <div className="view-header">
        <div>
          <p className="eyebrow">Quản lý tài khoản</p>
          <h2>Người dùng</h2>
        </div>
        <IconButton title="Tải lại" onClick={loadUsers}>
          <RefreshCw size={18} aria-hidden="true" />
        </IconButton>
      </div>
      <ErrorBanner message={error} onClose={() => setError('')} />

      <form
        className="toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setFilters(draft);
        }}
      >
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <input value={draft.q} onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value }))} placeholder="Tìm tên, email, username" />
        </label>
        <label className="select-field">
          <Filter size={17} aria-hidden="true" />
          <select value={draft.role} onChange={(event) => setDraft((current) => ({ ...current, role: event.target.value }))}>
            <option value="">Tất cả role</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
        <select value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}>
          <option value="">Tất cả trạng thái</option>
          {accountStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button className="secondary-button" type="submit">
          <Search size={17} aria-hidden="true" />
          Lọc
        </button>
      </form>

      <div className="panel table-panel">
        {loading ? (
          <LoadingBlock />
        ) : data.users.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tài khoản</th>
                  <th>Role</th>
                  <th>Trạng thái</th>
                  <th>Level</th>
                  <th>Mục tiêu</th>
                  <th>Ngày tạo</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="identity-cell">
                        <div className={`avatar ${user.role}`}>{user.name.slice(0, 1)}</div>
                        <div>
                          <strong>{user.name}</strong>
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <select className="inline-select" value={user.role} disabled={savingId === user.id} onChange={(event) => updateUser(user.id, { role: event.target.value })}>
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <StatusPill value={user.status || 'active'} />
                      {user.lockedReason && <span className="table-sub">{user.lockedReason}</span>}
                    </td>
                    <td>
                      <select className="inline-select compact" value={user.level} disabled={savingId === user.id} onChange={(event) => updateUser(user.id, { level: event.target.value })}>
                        {levels.map((level) => (
                          <option key={level} value={level}>
                            {level}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="muted-cell">{user.goal || '--'}</td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td className="actions-cell wide">
                      <IconButton title={user.status === 'locked' ? 'Mở khóa' : 'Khóa'} disabled={savingId === user.id} onClick={() => toggleUserLock(user)}>
                        {user.status === 'locked' ? <Unlock size={16} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                      </IconButton>
                      <IconButton title="Xóa tài khoản" className="danger" disabled={savingId === user.id} onClick={() => deleteUser(user)}>
                        <Trash2 size={16} aria-hidden="true" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyBlock label="Chưa có người dùng phù hợp" />
        )}
      </div>

      <Pager pagination={data.pagination} onPage={setPage} />
    </div>
  );
}

function ContentView() {
  const [section, setSection] = useState('topics');

  return (
    <div className="view-stack">
      <div className="view-header">
        <div>
          <p className="eyebrow">Kho học liệu</p>
          <h2>Nội dung học</h2>
        </div>
      </div>
      <div className="tabs">
        {[
          ['topics', 'Chủ đề'],
          ['sets', 'Bộ từ'],
          ['vocabulary', 'Từ vựng']
        ].map(([id, label]) => (
          <button className={section === id ? 'active' : ''} key={id} type="button" onClick={() => setSection(id)}>
            {label}
          </button>
        ))}
      </div>

      {section === 'topics' && <TopicsPanel />}
      {section === 'sets' && <SetsPanel />}
      {section === 'vocabulary' && <VocabularyPanel />}
    </div>
  );
}

function TopicsPanel() {
  const [topics, setTopics] = useState([]);
  const [form, setForm] = useState({ slug: '', name: '', nameVi: '', icon: 'book', level: 'beginner', order: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTopics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/content/topics');
      setTopics(result.topics || []);
    } catch (err) {
      setError(err.message || 'Không tải được chủ đề');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  async function createTopic(event) {
    event.preventDefault();
    setError('');
    try {
      const result = await apiRequest('/content/topics', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setTopics((current) => [...current, result.topic].sort((a, b) => a.order - b.order));
      setForm({ slug: '', name: '', nameVi: '', icon: 'book', level: 'beginner', order: 0 });
    } catch (err) {
      setError(err.message || 'Không tạo được chủ đề');
    }
  }

  async function patchTopic(id, patch) {
    setError('');
    try {
      const result = await apiRequest(`/content/topics/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch)
      });
      setTopics((current) => current.map((topic) => (topic.id === id ? result.topic : topic)));
    } catch (err) {
      setError(err.message || 'Không cập nhật được chủ đề');
    }
  }

  async function deleteTopic(id) {
    if (!window.confirm('Xóa chủ đề này?')) return;
    setError('');
    try {
      await apiRequest(`/content/topics/${id}`, { method: 'DELETE' });
      setTopics((current) => current.filter((topic) => topic.id !== id));
    } catch (err) {
      setError(err.message || 'Không xóa được chủ đề');
    }
  }

  return (
    <div className="view-stack">
      <ErrorBanner message={error} onClose={() => setError('')} />
      <form className="panel compact-form" onSubmit={createTopic}>
        <input value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} placeholder="slug" required />
        <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="English name" required />
        <input value={form.nameVi} onChange={(event) => setForm((current) => ({ ...current, nameVi: event.target.value }))} placeholder="Tên tiếng Việt" required />
        <select value={form.level} onChange={(event) => setForm((current) => ({ ...current, level: event.target.value }))}>
          <option value="beginner">beginner</option>
          <option value="intermediate">intermediate</option>
          <option value="advanced">advanced</option>
        </select>
        <button className="primary-button" type="submit">
          <Plus size={17} aria-hidden="true" />
          Thêm
        </button>
      </form>

      <div className="panel table-panel">
        {loading ? (
          <LoadingBlock />
        ) : topics.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Chủ đề</th>
                  <th>Slug</th>
                  <th>Level</th>
                  <th>Từ</th>
                  <th>Nguồn</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {topics.map((topic) => (
                  <tr key={topic.id}>
                    <td>
                      <strong>{topic.nameVi}</strong>
                      <span className="table-sub">{topic.name}</span>
                    </td>
                    <td>{topic.slug}</td>
                    <td>
                      <select className="inline-select" value={topic.level} onChange={(event) => patchTopic(topic.id, { level: event.target.value })}>
                        <option value="beginner">beginner</option>
                        <option value="intermediate">intermediate</option>
                        <option value="advanced">advanced</option>
                      </select>
                    </td>
                    <td>{formatNumber(topic.wordCount)}</td>
                    <td>{topic.source}</td>
                    <td className="actions-cell">
                      <IconButton title="Xóa" onClick={() => deleteTopic(topic.id)}>
                        <Trash2 size={16} aria-hidden="true" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyBlock label="Chưa có chủ đề" />
        )}
      </div>
    </div>
  );
}

function SetsPanel() {
  const [draft, setDraft] = useState({ q: '', visibility: '' });
  const [filters, setFilters] = useState({ q: '', visibility: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ sets: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await apiRequest(`/content/sets${buildQuery({ ...filters, page, limit: 12 })}`));
    } catch (err) {
      setError(err.message || 'Không tải được bộ từ');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadSets();
  }, [loadSets]);

  async function patchSet(id, patch) {
    setError('');
    try {
      const result = await apiRequest(`/content/sets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch)
      });
      setData((current) => ({
        ...current,
        sets: current.sets.map((set) => (set.id === id ? result.set : set))
      }));
    } catch (err) {
      setError(err.message || 'Không cập nhật được bộ từ');
    }
  }

  return (
    <div className="view-stack">
      <ErrorBanner message={error} onClose={() => setError('')} />
      <form
        className="toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setFilters(draft);
        }}
      >
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <input value={draft.q} onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value }))} placeholder="Tìm bộ từ" />
        </label>
        <label className="select-field">
          <Filter size={17} aria-hidden="true" />
          <select value={draft.visibility} onChange={(event) => setDraft((current) => ({ ...current, visibility: event.target.value }))}>
            <option value="">Tất cả visibility</option>
            {visibilityOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <button className="secondary-button" type="submit">
          <Search size={17} aria-hidden="true" />
          Lọc
        </button>
      </form>

      <div className="panel table-panel">
        {loading ? (
          <LoadingBlock />
        ) : data.sets.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Bộ từ</th>
                  <th>Owner</th>
                  <th>Visibility</th>
                  <th>Từ</th>
                  <th>Tags</th>
                  <th>Cập nhật</th>
                </tr>
              </thead>
              <tbody>
                {data.sets.map((set) => (
                  <tr key={set.id}>
                    <td>
                      <strong>{set.title}</strong>
                      <span className="table-sub">{set.description || '--'}</span>
                    </td>
                    <td>{set.owner?.name || 'System'}</td>
                    <td>
                      <select className="inline-select" value={set.visibility} onChange={(event) => patchSet(set.id, { visibility: event.target.value })}>
                        {visibilityOptions.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{formatNumber(set.wordCount)}</td>
                    <td className="muted-cell">{(set.tags || []).join(', ') || '--'}</td>
                    <td>{formatDate(set.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyBlock label="Chưa có bộ từ phù hợp" />
        )}
      </div>
      <Pager pagination={data.pagination} onPage={setPage} />
    </div>
  );
}

function VocabularyPanel() {
  const [draft, setDraft] = useState({ q: '', visibility: '', source: '' });
  const [filters, setFilters] = useState({ q: '', visibility: '', source: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ vocabulary: [], pagination: null });
  const [topics, setTopics] = useState([]);
  const [form, setForm] = useState({ word: '', meaningVi: '', ipa: '', partOfSpeech: '', topicId: '', visibility: 'system', source: 'system' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadVocabulary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [wordResult, topicResult] = await Promise.all([
        apiRequest(`/content/vocabulary${buildQuery({ ...filters, page, limit: 12 })}`),
        apiRequest('/content/topics')
      ]);
      setData(wordResult);
      setTopics(topicResult.topics || []);
    } catch (err) {
      setError(err.message || 'Không tải được từ vựng');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadVocabulary();
  }, [loadVocabulary]);

  async function createWord(event) {
    event.preventDefault();
    setError('');
    try {
      const result = await apiRequest('/content/vocabulary', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setData((current) => ({
        ...current,
        vocabulary: [result.vocabulary, ...current.vocabulary].slice(0, 12)
      }));
      setForm({ word: '', meaningVi: '', ipa: '', partOfSpeech: '', topicId: '', visibility: 'system', source: 'system' });
    } catch (err) {
      setError(err.message || 'Không tạo được từ vựng');
    }
  }

  async function patchWord(id, patch) {
    setError('');
    try {
      const result = await apiRequest(`/content/vocabulary/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch)
      });
      setData((current) => ({
        ...current,
        vocabulary: current.vocabulary.map((word) => (word.id === id ? result.vocabulary : word))
      }));
    } catch (err) {
      setError(err.message || 'Không cập nhật được từ');
    }
  }

  async function deleteWord(id) {
    if (!window.confirm('Xóa từ này?')) return;
    setError('');
    try {
      await apiRequest(`/content/vocabulary/${id}`, { method: 'DELETE' });
      setData((current) => ({
        ...current,
        vocabulary: current.vocabulary.filter((word) => word.id !== id)
      }));
    } catch (err) {
      setError(err.message || 'Không xóa được từ');
    }
  }

  return (
    <div className="view-stack">
      <ErrorBanner message={error} onClose={() => setError('')} />
      <form className="panel compact-form wide" onSubmit={createWord}>
        <input value={form.word} onChange={(event) => setForm((current) => ({ ...current, word: event.target.value }))} placeholder="Word" required />
        <input value={form.meaningVi} onChange={(event) => setForm((current) => ({ ...current, meaningVi: event.target.value }))} placeholder="Nghĩa tiếng Việt" required />
        <input value={form.ipa} onChange={(event) => setForm((current) => ({ ...current, ipa: event.target.value }))} placeholder="IPA" />
        <input value={form.partOfSpeech} onChange={(event) => setForm((current) => ({ ...current, partOfSpeech: event.target.value }))} placeholder="Loại từ" />
        <select value={form.topicId} onChange={(event) => setForm((current) => ({ ...current, topicId: event.target.value }))}>
          <option value="">Không gắn chủ đề</option>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.nameVi}
            </option>
          ))}
        </select>
        <button className="primary-button" type="submit">
          <Plus size={17} aria-hidden="true" />
          Thêm
        </button>
      </form>

      <form
        className="toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setFilters(draft);
        }}
      >
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <input value={draft.q} onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value }))} placeholder="Tìm từ hoặc nghĩa" />
        </label>
        <label className="select-field">
          <Filter size={17} aria-hidden="true" />
          <select value={draft.visibility} onChange={(event) => setDraft((current) => ({ ...current, visibility: event.target.value }))}>
            <option value="">Visibility</option>
            {visibilityOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <select value={draft.source} onChange={(event) => setDraft((current) => ({ ...current, source: event.target.value }))}>
          <option value="">Source</option>
          <option value="system">system</option>
          <option value="user">user</option>
          <option value="import">import</option>
        </select>
        <button className="secondary-button" type="submit">
          <Search size={17} aria-hidden="true" />
          Lọc
        </button>
      </form>

      <div className="panel table-panel">
        {loading ? (
          <LoadingBlock />
        ) : data.vocabulary.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Từ</th>
                  <th>Nghĩa</th>
                  <th>Chủ đề/Bộ</th>
                  <th>Visibility</th>
                  <th>Source</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.vocabulary.map((word) => (
                  <tr key={word.id}>
                    <td>
                      <strong>{word.word}</strong>
                      <span className="table-sub">{word.ipa || word.partOfSpeech || '--'}</span>
                    </td>
                    <td className="muted-cell">{word.meaningVi}</td>
                    <td>{word.topic?.nameVi || word.set?.title || '--'}</td>
                    <td>
                      <select className="inline-select" value={word.visibility} onChange={(event) => patchWord(word.id, { visibility: event.target.value })}>
                        {visibilityOptions.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{word.source}</td>
                    <td className="actions-cell">
                      <IconButton title="Xóa" onClick={() => deleteWord(word.id)}>
                        <Trash2 size={16} aria-hidden="true" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyBlock label="Chưa có từ vựng phù hợp" />
        )}
      </div>
      <Pager pagination={data.pagination} onPage={setPage} />
    </div>
  );
}

function CommunityView() {
  const [draft, setDraft] = useState({ q: '', status: '' });
  const [filters, setFilters] = useState({ q: '', status: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ posts: [], pagination: null });
  const [previewPost, setPreviewPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await apiRequest(`/content/community-posts${buildQuery({ ...filters, page, limit: 12 })}`));
    } catch (err) {
      setError(err.message || 'Không tải được bài cộng đồng');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  async function patchPost(id, patch) {
    setError('');
    try {
      const result = await apiRequest(`/content/community-posts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch)
      });
      setData((current) => ({
        ...current,
        posts: current.posts.map((post) => (post.id === id ? result.post : post))
      }));
      setPreviewPost((current) => (current?.id === id ? result.post : current));
    } catch (err) {
      setError(err.message || 'Không cập nhật được bài viết');
    }
  }

  async function approvePost(post) {
    await patchPost(post.id, { status: 'active' });
  }

  async function rejectPost(post) {
    const reason = window.prompt('Nhập lý do từ chối gửi cho người đăng:', post.rejectionReason || '');
    if (reason === null) return;
    await patchPost(post.id, { status: 'rejected', rejectionReason: reason.trim() });
  }

  async function changePostStatus(post, status) {
    if (status === 'rejected') {
      await rejectPost(post);
      return;
    }
    await patchPost(post.id, { status });
  }

  async function deletePost(post) {
    const reason = window.prompt('Lý do xóa bài đăng (có thể bỏ trống):', '');
    if (reason === null) return;

    if (!window.confirm(`Xóa bài "${post.title}"?`)) return;
    setError('');
    try {
      await apiRequest(`/content/community-posts/${post.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason })
      });
      setData((current) => ({
        ...current,
        posts: current.posts.filter((item) => item.id !== post.id),
        pagination: current.pagination ? { ...current.pagination, total: Math.max(current.pagination.total - 1, 0) } : current.pagination
      }));
      if (previewPost?.id === post.id) setPreviewPost(null);
    } catch (err) {
      setError(err.message || 'Không xóa được bài viết');
    }
  }

  return (
    <div className="view-stack">
      <div className="view-header">
        <div>
          <p className="eyebrow">Kiểm duyệt</p>
          <h2>Cộng đồng</h2>
        </div>
        <IconButton title="Tải lại" onClick={loadPosts}>
          <RefreshCw size={18} aria-hidden="true" />
        </IconButton>
      </div>
      <ErrorBanner message={error} onClose={() => setError('')} />

      <form
        className="toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setFilters(draft);
        }}
      >
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <input value={draft.q} onChange={(event) => setDraft((current) => ({ ...current, q: event.target.value }))} placeholder="Tìm bài viết" />
        </label>
        <label className="select-field">
          <Filter size={17} aria-hidden="true" />
          <select value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}>
            <option value="">Tất cả trạng thái</option>
            {postStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <button className="secondary-button" type="submit">
          <Search size={17} aria-hidden="true" />
          Lọc
        </button>
      </form>

      <div className="panel table-panel">
        {loading ? (
          <LoadingBlock />
        ) : data.posts.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                    <th>Bài viết</th>
                    <th>Tác giả</th>
                    <th>Trạng thái</th>
                    <th>Tương tác</th>
                    <th>Ghim</th>
                    <th>Cập nhật</th>
                    <th></th>
                  </tr>
              </thead>
              <tbody>
                {data.posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <strong>{post.title}</strong>
                      <span className="table-sub">{post.type} · {(post.tags || []).join(', ') || '--'}</span>
                    </td>
                    <td>{post.author?.name || '--'}</td>
                    <td>
                      <select className="inline-select" value={post.status} onChange={(event) => changePostStatus(post, event.target.value)}>
                        {postStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      {formatNumber(post.likeCount)} like · {formatNumber(post.commentCount)} cmt
                    </td>
                    <td>
                      <IconButton title={post.pinned ? 'Bỏ ghim' : 'Ghim'} className={post.pinned ? 'active' : ''} onClick={() => patchPost(post.id, { pinned: !post.pinned })}>
                        <Pin size={16} aria-hidden="true" />
                      </IconButton>
                    </td>
                    <td>{formatDate(post.updatedAt)}</td>
                    <td className="actions-cell roomy">
                      <IconButton title="Xem bài" onClick={() => setPreviewPost(post)}>
                        <Eye size={16} aria-hidden="true" />
                      </IconButton>
                      <IconButton title="Duyệt bài" className="success" disabled={post.status === 'active'} onClick={() => approvePost(post)}>
                        <CheckCircle2 size={16} aria-hidden="true" />
                      </IconButton>
                      <IconButton title="Từ chối" className="warning" disabled={post.status === 'rejected'} onClick={() => rejectPost(post)}>
                        <Ban size={16} aria-hidden="true" />
                      </IconButton>
                      <IconButton title="Xóa bài" className="danger" onClick={() => deletePost(post)}>
                        <Trash2 size={16} aria-hidden="true" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyBlock label="Chưa có bài viết phù hợp" />
        )}
      </div>
      <Pager pagination={data.pagination} onPage={setPage} />

      {previewPost && (
        <Modal
          title={previewPost.title}
          subtitle={`${previewPost.author?.name || 'Ẩn danh'} · ${formatDate(previewPost.createdAt)}`}
          onClose={() => setPreviewPost(null)}
          footer={
            <>
              <button className="secondary-button" type="button" onClick={() => setPreviewPost(null)}>
                Đóng
              </button>
              <button className="secondary-button warning" type="button" onClick={() => rejectPost(previewPost)}>
                <Ban size={16} aria-hidden="true" />
                Từ chối
              </button>
              <button className="primary-button" type="button" onClick={() => approvePost(previewPost)}>
                <CheckCircle2 size={16} aria-hidden="true" />
                Duyệt
              </button>
            </>
          }
        >
          <div className="post-preview">
            <div className="preview-meta">
              <StatusPill value={previewPost.status} />
              <span>{previewPost.type}</span>
              <span>{(previewPost.tags || []).join(', ') || 'Không có tag'}</span>
            </div>
            <p>{previewPost.content}</p>
            {previewPost.linkedSet && (
              <div className="preview-linked">
                <BookOpen size={17} aria-hidden="true" />
                <span>{previewPost.linkedSet.title}</span>
              </div>
            )}
            {previewPost.rejectionReason && (
              <div className="reject-note">
                <strong>Lý do từ chối</strong>
                <span>{previewPost.rejectionReason}</span>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function SystemView({ user }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadHealth() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(ADMIN_HEALTH_URL);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || 'Health check failed');
      setHealth(body);
    } catch (err) {
      setError(err.message || 'Không kiểm tra được health');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHealth();
  }, []);

  return (
    <div className="view-stack">
      <div className="view-header">
        <div>
          <p className="eyebrow">Cấu hình</p>
          <h2>Hệ thống</h2>
        </div>
        <IconButton title="Kiểm tra lại" onClick={loadHealth}>
          {loading ? <Loader2 className="spin" size={18} aria-hidden="true" /> : <RefreshCw size={18} aria-hidden="true" />}
        </IconButton>
      </div>
      <ErrorBanner message={error} onClose={() => setError('')} />

      <section className="system-grid">
        <div className="panel">
          <div className="panel-title">
            <Database size={19} aria-hidden="true" />
            <h3>Admin API</h3>
          </div>
          <dl className="details-list">
            <div>
              <dt>Endpoint</dt>
              <dd>{ADMIN_API_URL}</dd>
            </div>
            <div>
              <dt>Health</dt>
              <dd>{health?.status || '--'}</dd>
            </div>
            <div>
              <dt>Service</dt>
              <dd>{health?.service || '--'}</dd>
            </div>
          </dl>
        </div>

        <div className="panel">
          <div className="panel-title">
            <UserRoundCog size={19} aria-hidden="true" />
            <h3>Phiên quản trị</h3>
          </div>
          <dl className="details-list">
            <div>
              <dt>Admin</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{user.role}</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}

function AdminShell({ user, onLogout }) {
  const [view, setView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  function renderView() {
    if (view === 'dashboard') return <DashboardView />;
    if (view === 'users') return <UsersView />;
    if (view === 'content') return <ContentView />;
    if (view === 'community') return <CommunityView />;
    return <SystemView user={user} />;
  }

  return (
    <div className={`admin-shell ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark small">
            <ShieldCheck size={21} aria-hidden="true" />
          </div>
          <div>
            <strong>VocabAI</strong>
            <span>Admin</span>
          </div>
        </div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button className={view === item.id ? 'active' : ''} key={item.id} type="button" onClick={() => setView(item.id)}>
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <IconButton title="Thu gọn menu" onClick={() => setSidebarOpen((value) => !value)}>
            {sidebarOpen ? <ChevronLeft size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
          </IconButton>
          <div className="topbar-title">
            <BadgeCheck size={18} aria-hidden="true" />
            <span>{user.name}</span>
          </div>
          <button className="secondary-button danger" type="button" onClick={onLogout}>
            <LogOut size={17} aria-hidden="true" />
            Đăng xuất
          </button>
        </header>
        <main className="content-area">{renderView()}</main>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);

  useEffect(() => {
    function handleExpired() {
      setUser(null);
    }

    window.addEventListener('admin:expired', handleExpired);
    return () => window.removeEventListener('admin:expired', handleExpired);
  }, []);

  useEffect(() => {
    if (!user) return;

    apiRequest('/auth/me')
      .then((result) => {
        setUser(result.user);
      })
      .catch(() => {
        clearSession();
        setUser(null);
      });
  }, []);

  async function handleLogout() {
    await logoutAdmin();
    setUser(null);
  }

  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  return <AdminShell user={user} onLogout={handleLogout} />;
}
