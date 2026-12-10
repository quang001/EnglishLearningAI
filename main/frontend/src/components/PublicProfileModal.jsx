import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSettings } from '../features/settings/SettingsContext.jsx';
import { apiRequest } from '../utils/api.js';
import { cleanText } from '../utils/text.js';

const copy = {
  vi: {
    kicker: 'H\u1ed3 s\u01a1 c\u00f4ng khai',
    close: '\u0110\u00f3ng',
    learned: 'T\u1eeb \u0111\u00e3 h\u1ecdc',
    accuracy: 'Ch\u00ednh x\u00e1c',
    sets: 'B\u1ed9 t\u1eeb',
    xpWeek: 'XP tu\u1ea7n',
    streak: (count) => `${count} ng\u00e0y streak`,
    learnerTag: 'Community learner',
    memoryTag: 'Memory learner',
    defaultBio: 'Ng\u01b0\u1eddi h\u1ecdc ch\u01b0a c\u1eadp nh\u1eadt gi\u1edbi thi\u1ec7u.',
    defaultGoal: '\u0110ang x\u00e2y d\u1ef1ng th\u00f3i quen h\u1ecdc t\u1eeb v\u1ef1ng m\u1ed7i ng\u00e0y.',
    noEmail: 'Ch\u01b0a c\u00f3 email'
  },
  en: {
    kicker: 'Public profile',
    close: 'Close',
    learned: 'Learned',
    accuracy: 'Accuracy',
    sets: 'Sets',
    xpWeek: 'XP week',
    streak: (count) => `${count} day streak`,
    learnerTag: 'Community learner',
    memoryTag: 'Memory learner',
    defaultBio: 'This learner has not added a bio yet.',
    defaultGoal: 'Building a daily vocabulary habit.',
    noEmail: 'No email'
  }
};

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function initial(value = 'U') {
  return cleanText(value).charAt(0).toUpperCase() || 'U';
}

function userId(user) {
  return user?._id || user?.id || user?.userId || '';
}

function handleFor(user, name) {
  const explicit = firstValue(user?.handle, user?.username);
  if (explicit) return String(explicit).startsWith('@') ? explicit : `@${explicit}`;

  const base = firstValue(user?.email?.split('@')[0], name, 'learner');
  const slug = String(base)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0111/g, 'd')
    .replace(/\u0110/g, 'D')
    .replace(/[^a-zA-Z0-9_]+/g, '')
    .toLowerCase();

  return `@${slug || 'learner'}`;
}

function readStat(user, keys, fallback = 0) {
  const pools = [user?.stats, user].filter(Boolean);
  for (const pool of pools) {
    const value = firstValue(...keys.map((key) => pool?.[key]));
    if (value !== undefined) return value;
  }
  return fallback;
}

function accuracyText(value) {
  const nextValue = firstValue(value, 0);
  return typeof nextValue === 'string' && nextValue.includes('%') ? nextValue : `${nextValue}%`;
}

export function PublicProfileModal({ user, onClose }) {
  const { language } = useSettings();
  const text = copy[language] || copy.vi;
  const [profile, setProfile] = useState(user);
  const [loadedId, setLoadedId] = useState('');
  const id = userId(user);

  useEffect(() => {
    setProfile(user);
    setLoadedId('');
  }, [user]);

  useEffect(() => {
    if (!user || typeof document === 'undefined') return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [user]);

  useEffect(() => {
    let alive = true;
    if (!id || loadedId === id) return undefined;

    apiRequest(`/profiles/${id}`)
      .then((data) => {
        if (!alive) return;
        setProfile((current) => ({ ...(current || {}), ...(data.profile || {}) }));
        setLoadedId(id);
      })
      .catch(() => {
        if (alive) setLoadedId(id);
      });

    return () => {
      alive = false;
    };
  }, [id, loadedId]);

  const displayUser = profile || user;
  const displayName = cleanText(displayUser?.name) || 'Learner';
  const displayEmail = cleanText(displayUser?.email) || text.noEmail;
  const level = cleanText(displayUser?.level) || 'A2';
  const goal = cleanText(displayUser?.goal) || text.defaultGoal;
  const bio = cleanText(displayUser?.bio) || text.defaultBio;
  const avatarClass = `profile-color-${displayUser?.avatarColor || 'emerald'}`;
  const handle = handleFor(displayUser, displayName);

  const stats = useMemo(
    () => [
      { value: readStat(displayUser, ['learnedWords', 'wordsLearned', 'learned']), label: text.learned },
      { value: accuracyText(readStat(displayUser, ['accuracy'])), label: text.accuracy },
      { value: readStat(displayUser, ['setCount', 'setsCount', 'sets']), label: text.sets },
      { value: readStat(displayUser, ['weeklyXp', 'xpWeek', 'xp']), label: text.xpWeek }
    ],
    [displayUser, text.accuracy, text.learned, text.sets, text.xpWeek]
  );

  if (!user) return null;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="modal-backdrop public-profile-backdrop" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-box public-profile-modal" role="dialog" aria-modal="true" aria-label={text.kicker}>
        <div className="public-profile-cover">
          <span className="public-profile-kicker">{text.kicker}</span>
          <button type="button" onClick={onClose} className="public-profile-close" aria-label={text.close}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="public-profile-head">
          <span className="public-avatar-wrap">
            <span className={`public-profile-avatar ${avatarClass}`}>
              {displayUser?.avatarUrl ? <img src={displayUser.avatarUrl} alt={displayName} /> : initial(displayName)}
            </span>
          </span>
          <div className="public-profile-title">
            <h3>{displayName}</h3>
            <p>{handle}</p>
            <p>{displayEmail}</p>
            <span className="public-profile-level">
              {level} <span aria-hidden="true">{'\u00b7'}</span> {goal}
            </span>
          </div>
        </div>

        <div className="public-profile-body">
          <p className="public-profile-bio">{bio}</p>
          <div className="public-profile-tags">
            <span className="public-profile-tag">{level}</span>
            <span className="public-profile-tag">{text.streak(readStat(displayUser, ['streak']))}</span>
            <span className="public-profile-tag">{text.memoryTag}</span>
          </div>
          <div className="public-profile-grid">
            {stats.map((item) => (
              <div key={item.label} className="public-profile-stat">
                <b>{item.value}</b>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="public-profile-actions public-profile-actions-single">
            <button type="button" className="btn public-profile-close-btn" onClick={onClose}>
              {text.close}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
