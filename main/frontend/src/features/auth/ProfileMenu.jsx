import { Camera, LogIn, LogOut, Settings, UserRound, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import { useSettings } from '../settings/SettingsContext.jsx';
import { useAuth } from './AuthContext.jsx';

const profileLabels = {
  vi: {
    menuTitle: 'T\u00e0i kho\u1ea3n',
    myProfile: 'H\u1ed3 s\u01a1 c\u1ee7a t\u00f4i',
    settings: 'C\u00e0i \u0111\u1eb7t',
    login: '\u0110\u0103ng nh\u1eadp',
    register: 'T\u1ea1o t\u00e0i kho\u1ea3n',
    logout: '\u0110\u0103ng xu\u1ea5t',
    close: '\u0110\u00f3ng',
    publicProfile: 'H\u1ed3 s\u01a1 c\u00f4ng khai',
    editCover: 'S\u1eeda \u1ea3nh b\u00eca',
    editSettings: 'Ch\u1ec9nh c\u00e0i \u0111\u1eb7t',
    defaultBio: 'T\u00f4i h\u1ecdc ti\u1ebfng Anh m\u1ed7i ng\u00e0y \u0111\u1ec3 nh\u1edb t\u1eeb l\u00e2u h\u01a1n v\u00e0 giao ti\u1ebfp t\u1ef1 tin h\u01a1n trong c\u00f4ng vi\u1ec7c.',
    words: 'T\u1eeb \u0111\u00e3 h\u1ecdc',
    accuracy: 'Ch\u00ednh x\u00e1c',
    sets: 'B\u1ed9 t\u1eeb',
    xpWeek: 'XP tu\u1ea7n',
    streak: (count) => `${count} ng\u00e0y streak`,
    learnerTag: 'Memory learner',
    noEmail: 'Ch\u01b0a c\u00f3 email'
  },
  en: {
    menuTitle: 'Account',
    myProfile: 'My profile',
    settings: 'Settings',
    login: 'Sign in',
    register: 'Create account',
    logout: 'Sign out',
    close: 'Close',
    publicProfile: 'Public profile',
    editCover: 'Edit cover',
    editSettings: 'Edit settings',
    defaultBio: 'I study English every day to remember words longer and communicate more confidently at work.',
    words: 'Learned',
    accuracy: 'Accuracy',
    sets: 'Sets',
    xpWeek: 'XP week',
    streak: (count) => `${count} day streak`,
    learnerTag: 'Memory learner',
    noEmail: 'No email'
  }
};

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function readStat(stats, user, keys, fallback = 0) {
  const pools = [stats, user?.stats, user].filter(Boolean);
  for (const pool of pools) {
    const value = firstValue(...keys.map((key) => pool?.[key]));
    if (value !== undefined) return value;
  }
  return fallback;
}

function readAccuracy(stats, user) {
  const value = readStat(stats, user, ['accuracy'], 0);
  return typeof value === 'string' && value.includes('%') ? value : `${value}%`;
}

function makeHandle(user, displayName) {
  const explicit = firstValue(user?.handle, user?.username);
  if (explicit) return String(explicit).startsWith('@') ? explicit : `@${explicit}`;

  const source = firstValue(user?.email?.split('@')[0], displayName, 'learner');
  const slug = String(source)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0111/g, 'd')
    .replace(/\u0110/g, 'D')
    .replace(/[^a-zA-Z0-9_]+/g, '')
    .toLowerCase();

  return `@${slug || 'learner'}`;
}

export function ProfileMenu({ setView, stats }) {
  const { user, isAuthenticated, requestLogin, logout } = useAuth();
  const { language } = useSettings();
  const text = profileLabels[language] || profileLabels.vi;
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  function openAuth(mode) {
    setDropdownOpen(false);
    requestLogin(mode);
  }

  function openProfile() {
    setDropdownOpen(false);
    if (!isAuthenticated) {
      requestLogin('login');
      return;
    }
    setProfileOpen(true);
  }

  function openSettings() {
    setDropdownOpen(false);
    setProfileOpen(false);
    if (!isAuthenticated) {
      requestLogin('login');
      return;
    }
    setView?.('settings');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  async function handleLogout() {
    setDropdownOpen(false);
    setProfileOpen(false);
    await logout();
  }

  const displayName = user?.name || text.myProfile;
  const displayEmail = user?.email || text.noEmail;
  const initial = (displayName || 'U').charAt(0).toUpperCase();
  const avatarClass = `profile-color-${user?.avatarColor || 'emerald'}`;
  const handle = makeHandle(user, displayName);
  const level = user?.level || 'A2';
  const goal = user?.goal || 'Remember vocabulary longer';
  const learnedWords = readStat(stats, user, ['learnedWords', 'wordsLearned', 'learned']);
  const setCount = readStat(stats, user, ['setCount', 'setsCount', 'sets']);
  const streak = readStat(stats, user, ['streak']);
  const weeklyXp = readStat(stats, user, ['weeklyXp', 'xpWeek', 'xp'], 0);
  const bio = user?.bio || text.defaultBio;

  return (
    <div className="profile-menu">
      <button type="button" onClick={() => setDropdownOpen((value) => !value)} className="profile-trigger" title={text.menuTitle}>
        {user?.avatarUrl ? (
          <img src={user.avatarUrl} alt={text.menuTitle} className="profile-trigger-img" />
        ) : isAuthenticated ? (
          <span className={`profile-trigger-avatar ${avatarClass}`}>{initial}</span>
        ) : (
          <UserRound size={19} aria-hidden="true" />
        )}
      </button>

      {dropdownOpen && (
        <div className="dropdown-panel profile-panel-dropdown" id="profilePanel">
          {isAuthenticated ? (
            <>
              <button type="button" className="profile-item" onClick={openProfile}>
                <UserRound size={16} aria-hidden="true" />
                {text.myProfile}
              </button>
              <button type="button" className="profile-item" onClick={openSettings}>
                <Settings size={16} aria-hidden="true" />
                {text.settings}
              </button>
              <button type="button" className="profile-item danger" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" />
                {text.logout}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="profile-item" onClick={() => openAuth('login')}>
                <LogIn size={16} aria-hidden="true" />
                {text.login}
              </button>
              <button type="button" className="profile-item" onClick={() => openAuth('register')}>
                <UserPlus size={16} aria-hidden="true" />
                {text.register}
              </button>
            </>
          )}
        </div>
      )}

      {profileOpen && (
        <div className="modal-backdrop public-profile-backdrop" onClick={(event) => event.target === event.currentTarget && setProfileOpen(false)}>
          <div className="modal-box public-profile-modal">
            <div className="public-profile-cover">
              <span className="public-profile-kicker">{text.publicProfile}</span>
              <button type="button" onClick={() => setProfileOpen(false)} className="public-profile-close" aria-label={text.close}>
                <X size={18} aria-hidden="true" />
              </button>
              <button type="button" className="public-cover-edit" onClick={openSettings}>
                {text.editCover}
              </button>
            </div>

            <div className="public-profile-head">
              <span className="public-avatar-wrap">
                <span className={`public-profile-avatar ${avatarClass}`}>
                  {user?.avatarUrl ? <img src={user.avatarUrl} alt={text.myProfile} /> : initial}
                </span>
                <button type="button" className="public-avatar-edit" onClick={openSettings} aria-label={text.editCover}>
                  <Camera size={15} aria-hidden="true" />
                </button>
              </span>
              <div className="public-profile-title">
                <h3>{displayName}</h3>
                <p>{handle}</p>
                <p>{displayEmail}</p>
                <span className="public-profile-level">
                  {level} <span aria-hidden="true">\u00b7</span> {goal}
                </span>
              </div>
            </div>

            <div className="public-profile-body">
              <p className="public-profile-bio">{bio}</p>
              <div className="public-profile-tags">
                <span className="public-profile-tag">{level}</span>
                <span className="public-profile-tag">{text.streak(streak)}</span>
                <span className="public-profile-tag">{text.learnerTag}</span>
              </div>
              <div className="public-profile-grid">
                <div className="public-profile-stat">
                  <b>{learnedWords}</b>
                  <span>{text.words}</span>
                </div>
                <div className="public-profile-stat">
                  <b>{readAccuracy(stats, user)}</b>
                  <span>{text.accuracy}</span>
                </div>
                <div className="public-profile-stat">
                  <b>{setCount}</b>
                  <span>{text.sets}</span>
                </div>
                <div className="public-profile-stat">
                  <b>{weeklyXp}</b>
                  <span>{text.xpWeek}</span>
                </div>
              </div>
              <div className="public-profile-actions">
                <button type="button" className="btn public-profile-settings-btn" onClick={openSettings}>
                  {text.editSettings}
                </button>
                <button type="button" className="btn public-profile-close-btn" onClick={() => setProfileOpen(false)}>
                  {text.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
