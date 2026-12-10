import {
  Bot,
  Brain,
  CalendarCheck,
  Camera,
  Compass,
  FolderPlus,
  LayoutDashboard,
  LibraryBig,
  MessageSquareText,
  Mic2,
  PenLine,
  Settings as SettingsIcon,
  Trophy,
  UsersRound
} from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { useSettings } from '../features/settings/SettingsContext.jsx';

const groupConfig = [
  {
    key: 'vocabulary',
    items: [
      { id: 'dashboard', icon: LayoutDashboard },
      { id: 'sets', icon: FolderPlus },
      { id: 'explore', icon: Compass },
      { id: 'review', icon: CalendarCheck }
    ]
  },
  {
    key: 'practice',
    items: [
      { id: 'study', icon: LibraryBig },
      { id: 'writing', icon: PenLine },
      { id: 'speaking', icon: Mic2 },
      { id: 'conversation', icon: MessageSquareText },
      { id: 'palace', icon: Camera }
    ]
  },
  {
    key: 'community',
    items: [
      { id: 'community', icon: UsersRound },
      { id: 'ranking', icon: Trophy }
    ]
  },
  {
    key: 'system',
    items: [
      { id: 'coach', icon: Brain },
      { id: 'settings', icon: SettingsIcon }
    ]
  }
];

const sidebarCopy = {
  vi: {
    groups: {
      vocabulary: 'T\u1eeb v\u1ef1ng',
      practice: 'LUY\u1ec6N T\u1eacP',
      community: 'C\u1ed8NG \u0110\u1ed2NG',
      system: 'H\u1ec6 TH\u1ed0NG'
    },
    items: {
      dashboard: 'Trang ch\u1ee7',
      sets: 'B\u1ed9 t\u1eeb c\u1ee7a t\u00f4i',
      explore: 'Kh\u00e1m ph\u00e1 b\u1ed9 t\u1eeb',
      review: 'L\u1ecbch \u00f4n',
      study: 'H\u1ecdc t\u1eeb',
      writing: 'Luy\u1ec7n vi\u1ebft',
      speaking: 'Luy\u1ec7n n\u00f3i',
      conversation: 'H\u1ed9i tho\u1ea1i AI',
      palace: 'Memory Palace 3D',
      community: 'C\u1ed9ng \u0111\u1ed3ng',
      ranking: 'X\u1ebfp h\u1ea1ng',
      coach: 'AI Coach',
      settings: 'C\u00e0i \u0111\u1eb7t'
    },
    stats: {
      streak: 'Streak',
      correct: '\u0110\u00fang',
      weak: 'Y\u1ebfu'
    },
    guestLearner: 'Guest learner',
    loginToSave: '\u0110\u0103ng nh\u1eadp \u0111\u1ec3 l\u01b0u ti\u1ebfn \u0111\u1ed9',
    coachTitle: 'AI Coach',
    coachText: (count) =>
      `B\u1ea1n c\u00f2n ${count} t\u1eeb c\u1ea7n \u00f4n h\u00f4m nay. AI Coach \u0111\u00e3 l\u00ean l\u1ecbch \u0111\u1ec3 b\u1ea1n kh\u00f4ng qu\u00ean ch\u00fang.`,
    settings: 'C\u00e0i \u0111\u1eb7t'
  },
  en: {
    groups: {
      vocabulary: 'VOCABULARY',
      practice: 'PRACTICE',
      community: 'COMMUNITY',
      system: 'SYSTEM'
    },
    items: {
      dashboard: 'Home',
      sets: 'My Sets',
      explore: 'Explore Sets',
      review: 'Review Schedule',
      study: 'Study',
      writing: 'Writing',
      speaking: 'Speaking',
      conversation: 'AI Conversation',
      palace: 'Memory Palace 3D',
      community: 'Community',
      ranking: 'Ranking',
      coach: 'AI Coach',
      settings: 'Settings'
    },
    stats: {
      streak: 'Streak',
      correct: 'Correct',
      weak: 'Weak'
    },
    guestLearner: 'Guest learner',
    loginToSave: 'Log in to save progress',
    coachTitle: 'AI Coach',
    coachText: (count) => `You have ${count} words to review today. AI Coach has scheduled them so they stay fresh.`,
    settings: 'Settings'
  }
};

export function AppSidebar({ view, setView, stats, collapsed = false }) {
  const { user, isAuthenticated } = useAuth();
  const { language, t } = useSettings();
  const text = sidebarCopy[language] || sidebarCopy.vi;
  const weakCount = Array.isArray(stats?.weakTopics) ? stats.weakTopics.length : stats?.weakTopics || 0;
  const displayName = isAuthenticated ? user?.name || user?.email || text.guestLearner : text.guestLearner;
  const displayEmail = isAuthenticated ? user?.email || text.loginToSave : text.loginToSave;
  const avatarInitial = (displayName || 'G').charAt(0).toUpperCase();

  function goTo(nextView) {
    setView(nextView);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`} id="sidebar">
      <div className="sidebar-shell">
        <div className="profile-card glass-panel">
          <div className="profile-row">
            <span className="avatar-circle">{avatarInitial}</span>
            <div className="profile-main">
              <p className="profile-name">{displayName}</p>
              <p className="profile-email">{displayEmail}</p>
            </div>
          </div>

          <div className="mini-stats">
            <div className="mini-stat streak">
              <b>{stats?.streak || 0}</b>
              <span>{text.stats.streak}</span>
            </div>
            <div className="mini-stat acc">
              <b>{stats?.accuracy || 0}%</b>
              <span>{text.stats.correct}</span>
            </div>
            <div className="mini-stat weak">
              <b>{weakCount}</b>
              <span>{text.stats.weak}</span>
            </div>
          </div>
        </div>

        <nav className="nav-groups" id="sideNav">
          {groupConfig.map((group) => (
            <div key={group.key} className="nav-group">
              <p className="nav-group-label">{text.groups[group.key]}</p>
              <div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id;
                  const label = text.items[item.id] || t(`nav.${item.id}`);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-id={item.id}
                      title={label}
                      onClick={() => goTo(item.id)}
                      className={`nav-item ${active ? 'active' : ''}`}
                    >
                      <span className="ic">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <button type="button" onClick={() => goTo('coach')} className="coach-teaser">
          <div className="head">
            <Bot size={17} aria-hidden="true" />
            {text.coachTitle}
          </div>
          <p>{text.coachText(stats?.dueToday || 0)}</p>
        </button>

        <div className="sidebar-bottom">
          <div className="avatar-circle" title={text.settings}>
            {avatarInitial}
          </div>
        </div>
      </div>
    </aside>
  );
}
