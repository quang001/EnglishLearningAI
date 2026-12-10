import { useEffect, useMemo, useState } from 'react';
import { PublicProfileModal } from '../../components/PublicProfileModal.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const copy = {
  vi: {
    eyebrow: 'RANKING',
    title: 'B\u1ea3ng x\u1ebfp h\u1ea1ng',
    ranges: [
      { id: 'week', label: 'Tu\u1ea7n n\u00e0y' },
      { id: 'month', label: 'Th\u00e1ng n\u00e0y' },
      { id: 'today', label: 'H\u00f4m nay' }
    ],
    you: 'B\u1ea1n',
    day: 'ng\u00e0y',
    newWords: 't\u1eeb m\u1edbi',
    trophy: '\u{1f3c6}',
    loading: '\u0110ang t\u1ea3i b\u1ea3ng x\u1ebfp h\u1ea1ng...',
    empty: 'Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u x\u1ebfp h\u1ea1ng cho m\u1ed1c th\u1eddi gian n\u00e0y.',
    loadError: 'Kh\u00f4ng th\u1ec3 t\u1ea3i b\u1ea3ng x\u1ebfp h\u1ea1ng'
  },
  en: {
    eyebrow: 'RANKING',
    title: 'Leaderboard',
    ranges: [
      { id: 'week', label: 'This week' },
      { id: 'month', label: 'This month' },
      { id: 'today', label: 'Today' }
    ],
    you: 'You',
    day: 'days',
    newWords: 'new words',
    trophy: '\u{1f3c6}',
    loading: 'Loading leaderboard...',
    empty: 'No leaderboard data for this time range yet.',
    loadError: 'Unable to load leaderboard'
  }
};

const visualOrder = [1, 0, 2];
const podiumHeights = [96, 128, 76];
const medalColors = ['var(--gold-500)', 'var(--ink-400)', 'var(--ember-500)'];
const medals = ['\u{1f947}', '\u{1f948}', '\u{1f949}'];

function numberValue(value) {
  const nextValue = Number(value);
  return Number.isFinite(nextValue) ? nextValue : 0;
}

function userIdFor(entry) {
  return entry?.user?._id || entry?.user?.id || entry?.userId || entry?.user || entry?._id || entry?.id || '';
}

function normalizeRankingEntry(entry, index) {
  const user = typeof entry.user === 'object' && entry.user ? entry.user : {};
  const name = cleanText(user.name || entry.name) || `#${entry.rank || index + 1}`;
  const xp = numberValue(entry.xp);
  const learnedWords = numberValue(entry.learnedWords);
  const streakDays = numberValue(entry.streakDays);
  const reviewedWords = numberValue(entry.reviewedWords);
  const accuracy = reviewedWords > 0 ? Math.min(100, Math.round((learnedWords / reviewedWords) * 100)) : 0;

  return {
    _id: userIdFor(entry),
    id: userIdFor(entry),
    name,
    email: user.email,
    username: user.username,
    avatarUrl: user.avatarUrl,
    avatarColor: user.avatarColor,
    coverUrl: user.coverUrl,
    level: user.level,
    goal: user.goal,
    createdAt: user.createdAt,
    rank: numberValue(entry.rank) || index + 1,
    xp,
    streakDays,
    learnedWords,
    reviewedWords,
    speakingMinutes: numberValue(entry.speakingMinutes),
    writingSubmissions: numberValue(entry.writingSubmissions),
    me: Boolean(entry.me),
    stats: {
      learnedWords,
      accuracy,
      setCount: 0,
      weeklyXp: xp,
      streak: streakDays
    }
  };
}

export function RankingPage() {
  const { language } = useSettings();
  const { isAuthenticated } = useAuth();
  const [rankRange, setRankRange] = useState('week');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileUser, setProfileUser] = useState(null);
  const text = copy[language] || copy.vi;

  useEffect(() => {
    let alive = true;

    async function loadRanking() {
      setLoading(true);
      setError('');

      try {
        if (isAuthenticated) {
          await apiRequest(`/ranking/sync?range=${rankRange}`, { method: 'POST' }).catch(() => null);
        }

        const data = await apiRequest(`/ranking?range=${rankRange}&limit=20`);
        if (!alive) return;
        setEntries((data.entries || data.ranking || []).map(normalizeRankingEntry));
      } catch (loadError) {
        if (!alive) return;
        setEntries([]);
        setError(loadError.message || text.loadError);
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadRanking();

    return () => {
      alive = false;
    };
  }, [isAuthenticated, rankRange, text.loadError]);

  const ranking = useMemo(
    () => [...entries].sort((a, b) => (a.rank || 9999) - (b.rank || 9999) || b.xp - a.xp),
    [entries]
  );
  const topThree = ranking.slice(0, 3);
  const rest = ranking.slice(3);

  return (
    <section className="page-enter ranking-center" id="page-ranking">
      <p className="eyebrow ranking-eyebrow">{text.eyebrow}</p>
      <h2 className="page-title">
        <span className="title-ic ranking-title-icon">{text.trophy}</span>
        {text.title}
      </h2>

      <div className="tab-filter-row">
        {text.ranges.map((range) => (
          <button
            key={range.id}
            type="button"
            className={`tab-btn ${rankRange === range.id ? 'active' : ''}`}
            onClick={() => setRankRange(range.id)}
          >
            {range.label}
          </button>
        ))}
      </div>

      {!loading && !error && ranking.length > 0 && (
        <div className="podium" id="rankPodium">
          {visualOrder.map((rankIndex, position) => {
            const person = topThree[rankIndex];
            if (!person) return <div key={rankIndex} />;

            return (
              <div key={`${person.id || person.name}-${rankIndex}`} className="podium-slot" style={{ order: position }}>
                <button type="button" className="podium-profile-trigger" onClick={() => setProfileUser(person)}>
                  <span className="avatar-circle ranking-avatar">
                    {person.avatarUrl ? <img src={person.avatarUrl} alt={person.name} /> : person.name.charAt(0)}
                  </span>
                  <b>{person.name}</b>
                </button>
                <span className="xp">{person.xp} XP</span>
                <div
                  className="podium-block"
                  style={{
                    height: `${podiumHeights[position]}px`,
                    background: medalColors[rankIndex],
                    color: '#fff'
                  }}
                >
                  {medals[rankIndex]}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="ranking-list" id="rankList">
        {loading && (
          <div className="ranking-row">
            <div className="ranking-person">
              <span className="ranking-meta">
                <b>{text.loading}</b>
              </span>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="ranking-row">
            <div className="ranking-person">
              <span className="ranking-meta">
                <b>{text.loadError}</b>
                <span>{error}</span>
              </span>
            </div>
          </div>
        )}

        {!loading && !error && ranking.length === 0 && (
          <div className="ranking-row">
            <div className="ranking-person">
              <span className="ranking-meta">
                <b>{text.empty}</b>
              </span>
            </div>
          </div>
        )}

        {!loading &&
          !error &&
          rest.map((person, index) => (
            <div key={`${person.id || person.name}-${person.rank}-${person.xp}`} className={`ranking-row ${person.me ? 'me' : ''}`}>
              <div className="ranking-person">
                <span className="ranking-place">#{person.rank || index + 4}</span>
                <button type="button" className="ranking-profile-trigger" onClick={() => setProfileUser(person)}>
                  <span className={`avatar-circle ranking-list-avatar ${person.me ? 'me' : ''}`}>
                    {person.avatarUrl ? <img src={person.avatarUrl} alt={person.name} /> : person.name.charAt(0)}
                  </span>
                  <span className="ranking-meta">
                    <b>
                      {person.name}
                      {person.me && <span className="chip chip-tide ranking-you-chip">{text.you}</span>}
                    </b>
                    <span>
                      {'\u{1f525}'} {person.streakDays} {text.day} {'\u00b7'} {person.learnedWords} {text.newWords}
                    </span>
                  </span>
                </button>
              </div>
              <div className="ranking-xp">
                {person.xp}
                <span>XP</span>
              </div>
            </div>
          ))}
      </div>

      <PublicProfileModal user={profileUser} onClose={() => setProfileUser(null)} />
    </section>
  );
}
