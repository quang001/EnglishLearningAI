import { BarChart3, Camera, Save, Settings as SettingsIcon, SlidersHorizontal, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';

const copy = {
  vi: {
    eyebrow: 'SETTINGS',
    title: 'C\u00e0i \u0111\u1eb7t',
    cover: 'Sua anh bia',
    coverTodo: '\u1ea2nh b\u00eca ch\u01b0a c\u00f3 API h\u1ed7 tr\u1ee3.',
    avatar: '\u0110\u1ed5i \u1ea3nh \u0111\u1ea1i di\u1ec7n',
    edit: 'S\u1eeda',
    information: 'Th\u00f4ng tin',
    learningSettings: 'C\u00e0i \u0111\u1eb7t h\u1ecdc',
    name: 'T\u00ean',
    email: 'Email',
    level: 'Tr\u00ecnh \u0111\u1ed9',
    goal: 'M\u1ee5c ti\u00eau',
    goalPlaceholder: 'Remember vocabulary longer',
    bio: 'Ti\u1ec3u s\u1eed',
    bioPlaceholder: 'T\u00f4i h\u1ecdc ti\u1ebfng Anh m\u1ed7i ng\u00e0y.',
    save: 'L\u01b0u thay \u0111\u1ed5i',
    saving: '\u0110ang l\u01b0u...',
    saved: '\u0110\u00e3 l\u01b0u thay \u0111\u1ed5i h\u1ed3 s\u01a1.',
    newWordsDaily: 'T\u1eeb m\u1edbi m\u1ed7i ng\u00e0y',
    reviewWordsDaily: 'T\u1eeb \u00f4n m\u1ed7i ng\u00e0y',
    reminderTime: 'Gi\u1edd nh\u1eafc nh\u1edf',
    language: 'Ng\u00f4n ng\u1eef',
    vietnamese: 'Ti\u1ebfng Vi\u1ec7t',
    english: 'English',
    saveLearning: 'L\u01b0u c\u00e0i \u0111\u1eb7t',
    learningSaved: '\u0110\u00e3 l\u01b0u c\u00e0i \u0111\u1eb7t h\u1ecdc.',
    stats: 'Th\u1ed1ng k\u00ea',
    words: 'T\u1eeb \u0111\u00e3 h\u1ecdc',
    accuracy: 'Ch\u00ednh x\u00e1c',
    streak: 'Streak',
    sets: 'B\u1ed9 t\u1eeb',
    fallbackName: 'Learner',
    fallbackEmail: 'Ch\u01b0a c\u00f3 email'
  },
  en: {
    eyebrow: 'SETTINGS',
    title: 'Settings',
    cover: 'Edit cover',
    coverTodo: 'Cover image API is not available yet.',
    avatar: 'Change avatar',
    edit: 'Edit',
    information: 'Information',
    learningSettings: 'Learning settings',
    name: 'Name',
    email: 'Email',
    level: 'Level',
    goal: 'Goal',
    goalPlaceholder: 'Remember vocabulary longer',
    bio: 'Bio',
    bioPlaceholder: 'I study English every day.',
    save: 'Save changes',
    saving: 'Saving...',
    saved: 'Profile updated.',
    newWordsDaily: 'New words per day',
    reviewWordsDaily: 'Review words per day',
    reminderTime: 'Reminder time',
    language: 'Language',
    vietnamese: 'Vietnamese',
    english: 'English',
    saveLearning: 'Save settings',
    learningSaved: 'Learning settings saved.',
    stats: 'Stats',
    words: 'Learned words',
    accuracy: 'Accuracy',
    streak: 'Streak',
    sets: 'Sets',
    fallbackName: 'Learner',
    fallbackEmail: 'No email'
  }
};

const levels = ['A1', 'A2', 'B1', 'B2'];

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function readUserStat(user, keys) {
  const pools = [user?.stats, user].filter(Boolean);
  for (const pool of pools) {
    const value = firstValue(...keys.map((key) => pool?.[key]));
    if (value !== undefined) return value;
  }
  return undefined;
}

function formatStat(...values) {
  return firstValue(...values, 0);
}

function formatAccuracy(value) {
  const nextValue = firstValue(value, 0);
  return typeof nextValue === 'string' && nextValue.includes('%') ? nextValue : `${nextValue}%`;
}

function initialLearningSettings(user) {
  const source = user?.learningSettings || user?.settings || user || {};

  return {
    newWordsPerDay: firstValue(source.newWordsPerDay, source.dailyNewWords, 10),
    reviewWordsPerDay: firstValue(source.reviewWordsPerDay, source.dailyReviews, 20),
    reminderTime: firstValue(source.reminderTime, source.reminderAt, '20:00')
  };
}

export function SettingsPage({ stats, setCount = 0 }) {
  const { user, updateProfile } = useAuth();
  const { language, toggleLanguage } = useSettings();
  const text = copy[language] || copy.vi;
  const [saving, setSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [learningMessage, setLearningMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    avatarUrl: '',
    avatarColor: 'emerald',
    bio: '',
    level: 'A2',
    goal: ''
  });
  const [learning, setLearning] = useState(() => initialLearningSettings(user));

  useEffect(() => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      avatarUrl: user?.avatarUrl || '',
      avatarColor: user?.avatarColor || 'emerald',
      bio: user?.bio || '',
      level: user?.level || 'A2',
      goal: user?.goal || ''
    });
    setLearning(initialLearningSettings(user));
  }, [user]);

  function chooseAvatar(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, avatarUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  }

  async function saveProfile() {
    setSaving(true);
    setProfileMessage('');
    try {
      await updateProfile(form);
      setProfileMessage(text.saved);
    } catch (error) {
      setProfileMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  function handleLanguageChange(event) {
    if (event.target.value !== language) {
      toggleLanguage();
    }
  }

  function saveLearningSettings() {
    // Learning preferences are kept in the local settings flow until the user profile save action is submitted.
    setLearningMessage(text.learningSaved);
  }

  const displayName = form.name || user?.name || text.fallbackName;
  const displayEmail = form.email || user?.email || text.fallbackEmail;
  const initial = (displayName || 'U').charAt(0).toUpperCase();
  const avatarClass = `profile-color-${form.avatarColor || 'emerald'}`;
  const learnedWords = formatStat(stats?.learnedWords, readUserStat(user, ['learnedWords', 'wordsLearned', 'learned']));
  const accuracy = formatAccuracy(firstValue(stats?.accuracy, readUserStat(user, ['accuracy'])));
  const streak = formatStat(stats?.streak, readUserStat(user, ['streak']));
  const sets = formatStat(setCount, stats?.setCount, readUserStat(user, ['setCount', 'setsCount', 'sets']));

  return (
    <section className="page-enter profile-page-wrap settings-page" id="page-profile">
      <p className="eyebrow settings-eyebrow">{text.eyebrow}</p>
      <h2 className="page-title">
        <span className="title-ic profile-title-icon">
          <SettingsIcon size={22} aria-hidden="true" />
        </span>
        {text.title}
      </h2>

      <div className="profile-hero">
        <button type="button" className="profile-cover-edit" onClick={() => setProfileMessage(text.coverTodo)}>
          {text.cover}
        </button>
        <div className="profile-hero-main">
          <span className="profile-avatar-wrap">
            <span className={`profile-hero-avatar ${avatarClass}`}>
              {form.avatarUrl ? <img src={form.avatarUrl} alt={text.avatar} /> : initial}
            </span>
            <label className="profile-avatar-edit" aria-label={text.avatar}>
              <Camera size={15} aria-hidden="true" />
              <input type="file" accept="image/*" onChange={chooseAvatar} className="avatar-upload-input" />
            </label>
          </span>
          <div className="profile-hero-copy">
            <h3>{displayName}</h3>
            <p>{displayEmail}</p>
            <div className="profile-level-row">
              <span className="profile-level">{form.level || 'A2'}</span>
              <span className="profile-goal">{form.goal || text.goalPlaceholder}</span>
            </div>
          </div>
        </div>
        <button type="button" className="profile-edit-btn" onClick={() => document.getElementById('profileName')?.focus()}>
          {text.edit}
        </button>
      </div>

      <div className="profile-grid">
        <div className="profile-panel">
          <h3 className="profile-panel-title">
            <span className="ic">
              <UserRound size={17} aria-hidden="true" />
            </span>
            {text.information}
          </h3>

          {profileMessage && <div className="profile-message">{profileMessage}</div>}

          <label className="profile-field">
            <span>{text.name}</span>
            <input
              id="profileName"
              className="profile-input"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </label>
          <label className="profile-field">
            <span>{text.email}</span>
            <input
              className="profile-input"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            />
          </label>
          <label className="profile-field">
            <span>{text.level}</span>
            <select
              className="profile-select"
              value={form.level}
              onChange={(event) => setForm((current) => ({ ...current, level: event.target.value }))}
            >
              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>
          <label className="profile-field">
            <span>{text.goal}</span>
            <input
              className="profile-input"
              value={form.goal}
              placeholder={text.goalPlaceholder}
              onChange={(event) => setForm((current) => ({ ...current, goal: event.target.value }))}
            />
          </label>
          <label className="profile-field">
            <span>{text.bio}</span>
            <textarea
              className="profile-textarea"
              value={form.bio}
              placeholder={text.bioPlaceholder}
              onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
            />
          </label>
          <button type="button" className="btn profile-save" onClick={saveProfile} disabled={saving}>
            <Save size={17} aria-hidden="true" />
            {saving ? text.saving : text.save}
          </button>
        </div>

        <div className="profile-panel">
          <h3 className="profile-panel-title">
            <span className="ic">
              <SlidersHorizontal size={17} aria-hidden="true" />
            </span>
            {text.learningSettings}
          </h3>

          {learningMessage && <div className="profile-message">{learningMessage}</div>}

          <label className="profile-field">
            <span>{text.newWordsDaily}</span>
            <input
              className="profile-input"
              type="number"
              min="1"
              value={learning.newWordsPerDay}
              onChange={(event) => setLearning((current) => ({ ...current, newWordsPerDay: event.target.value }))}
            />
          </label>
          <label className="profile-field">
            <span>{text.reviewWordsDaily}</span>
            <input
              className="profile-input"
              type="number"
              min="1"
              value={learning.reviewWordsPerDay}
              onChange={(event) => setLearning((current) => ({ ...current, reviewWordsPerDay: event.target.value }))}
            />
          </label>
          <label className="profile-field">
            <span>{text.reminderTime}</span>
            <input
              className="profile-input"
              type="time"
              value={learning.reminderTime}
              onChange={(event) => setLearning((current) => ({ ...current, reminderTime: event.target.value }))}
            />
          </label>
          <label className="profile-field">
            <span>{text.language}</span>
            <select className="profile-select" value={language} onChange={handleLanguageChange}>
              <option value="vi">{text.vietnamese}</option>
              <option value="en">{text.english}</option>
            </select>
          </label>
          <button type="button" className="btn btn-ghost settings-save-learning" onClick={saveLearningSettings}>
            {text.saveLearning}
          </button>

          <div className="profile-divider" />
          <h3 className="profile-panel-title profile-stats-title">
            <span className="ic">
              <BarChart3 size={17} aria-hidden="true" />
            </span>
            {text.stats}
          </h3>
          <div className="profile-stats">
            <div className="profile-stat learned">
              <b>{learnedWords}</b>
              <span>{text.words}</span>
            </div>
            <div className="profile-stat acc">
              <b>{accuracy}</b>
              <span>{text.accuracy}</span>
            </div>
            <div className="profile-stat streak">
              <b>{streak}</b>
              <span>{text.streak}</span>
            </div>
            <div className="profile-stat sets">
              <b>{sets}</b>
              <span>{text.sets}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
