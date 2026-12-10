import { Bell, Languages, Moon, PanelLeftClose, Search, Sparkles, SunMedium } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { ProfileMenu } from '../features/auth/ProfileMenu.jsx';
import { useSettings } from '../features/settings/SettingsContext.jsx';

const topLinks = ['dashboard', 'sets', 'community', 'explore', 'review'];

const topLinkLabels = {
  vi: {
    dashboard: 'Trang ch\u1ee7',
    sets: 'B\u1ed9 t\u1eeb',
    community: 'C\u1ed9ng \u0111\u1ed3ng',
    explore: 'Kh\u00e1m ph\u00e1',
    review: '\u00d4n t\u1eadp'
  },
  en: {
    dashboard: 'Dashboard',
    sets: 'Sets',
    community: 'Community',
    explore: 'Explore',
    review: 'Review'
  }
};

const topNavText = {
  vi: {
    sidebarToggle: 'Thu g\u1ecdn / m\u1edf r\u1ed9ng sidebar',
    searchPlaceholder: 'T\u00ecm b\u1ed9 t\u1eeb, ch\u1ee7 \u0111\u1ec1...',
    theme: '\u0110\u1ed5i giao di\u1ec7n s\u00e1ng/t\u1ed1i',
    language: '\u0110\u1ed5i ng\u00f4n ng\u1eef',
    notifications: 'Th\u00f4ng b\u00e1o',
    readAll: '\u0110\u1ecdc t\u1ea5t c\u1ea3',
    close: '\u0110\u00f3ng',
    empty: 'Ch\u01b0a c\u00f3 th\u00f4ng b\u00e1o.'
  },
  en: {
    sidebarToggle: 'Collapse or expand sidebar',
    searchPlaceholder: 'Search sets, topics...',
    theme: 'Toggle light/dark theme',
    language: 'Toggle language',
    notifications: 'Notifications',
    readAll: 'Read all',
    close: 'Close',
    empty: 'No notifications yet.'
  }
};

const notificationStorageKeyPrefix = 'vocabai:readNotifications';

function readStoredNotificationIds(storageKey) {
  if (typeof window === 'undefined') return [];

  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(parsed) ? parsed.filter(Boolean).map(String) : [];
  } catch {
    return [];
  }
}

export function AppTopNav({ view, setView, stats, sidebarCollapsed = false, onToggleSidebar }) {
  const { theme, language, t, toggleTheme, toggleLanguage } = useSettings();
  const { user } = useAuth();
  const notificationStorageKey = `${notificationStorageKeyPrefix}:${user?.id || user?.email || 'guest'}`;
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState(() => readStoredNotificationIds(notificationStorageKey));
  const text = topNavText[language] || topNavText.vi;
  const isDark = theme === 'dark';
  const dueCount = Number(stats?.dueToday || 0);
  const weakCount = Array.isArray(stats?.weakTopics) ? stats.weakTopics.length : 0;
  const notifications = useMemo(() => {
    const items = [];

    if (dueCount > 0) {
      items.push({
        id: `review-due-${dueCount}`,
        icon: 'SR',
        title: t('dashboard.due'),
        body: t('sidebar.coachText', { count: dueCount }),
        time: t('review.eyebrow'),
        view: 'review'
      });
    }

    if (weakCount > 0) {
      items.push({
        id: `weak-topics-${weakCount}`,
        icon: 'AI',
        title: t('dashboard.weakTopics'),
        body: t('dashboard.weakHint'),
        time: t('common.aiPlan'),
        view: 'coach'
      });
    }

    return items;
  }, [dueCount, t, weakCount]);
  const unreadNotificationCount = notifications.filter((item) => !readNotificationIds.includes(item.id)).length;
  const linkLabel = (id) => topLinkLabels[language]?.[id] || t(`nav.${id}`);

  useEffect(() => {
    localStorage.setItem(notificationStorageKey, JSON.stringify(readNotificationIds));
  }, [notificationStorageKey, readNotificationIds]);

  useEffect(() => {
    setReadNotificationIds(readStoredNotificationIds(notificationStorageKey));
  }, [notificationStorageKey]);

  function runThemeCurtain() {
    const curtain = document.getElementById('theme-curtain');
    if (!curtain) {
      toggleTheme();
      return;
    }

    curtain.classList.remove('to-dark', 'to-light', 'is-running');
    void curtain.offsetWidth;
    curtain.classList.add(isDark ? 'to-light' : 'to-dark', 'is-running');
    window.setTimeout(toggleTheme, 260);
    window.setTimeout(() => curtain.classList.remove('to-dark', 'to-light', 'is-running'), 1500);
  }

  function goTo(nextView) {
    setView(nextView);
    setNotificationsOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function markNotificationRead(notificationId) {
    setReadNotificationIds((current) => (current.includes(notificationId) ? current : [...current, notificationId]));
  }

  function markAllNotificationsRead() {
    const ids = notifications.map((item) => item.id);
    setReadNotificationIds((current) => [...new Set([...current, ...ids])]);
  }

  function openNotification(item) {
    markNotificationRead(item.id);
    goTo(item.view);
  }

  return (
    <header className="topnav">
      <div className="topnav-inner">
        <button type="button" onClick={() => goTo('dashboard')} className="brand" aria-label="VocabAI">
          <span className="brand-mark">VA</span>
          <span className="brand-name">
            Vocab<em>AI</em>
          </span>
        </button>

        <button
          id="sidebarToggleBtn"
          type="button"
          onClick={onToggleSidebar}
          className={`top-sidebar-toggle ${sidebarCollapsed ? 'active' : ''}`}
          title={text.sidebarToggle}
          aria-label={text.sidebarToggle}
        >
          <PanelLeftClose size={18} aria-hidden="true" />
        </button>

        <nav className="topnav-links" id="topLinks">
          {topLinks.map((id) => (
            <button key={id} type="button" onClick={() => goTo(id)} className={`toplink ${view === id ? 'active' : ''}`}>
              {linkLabel(id)}
            </button>
          ))}
        </nav>

        <div className="topsearch">
          <Search size={17} aria-hidden="true" />
          <input id="topSearchInput" placeholder={text.searchPlaceholder} />
        </div>

        <div className="top-actions">
          <button id="themeBtn" type="button" onClick={runThemeCurtain} className="icon-btn" title={text.theme} aria-label={text.theme}>
            {isDark ? <Moon size={18} aria-hidden="true" /> : <SunMedium size={18} aria-hidden="true" />}
          </button>

          <button type="button" onClick={toggleLanguage} className="lang-btn" title={text.language} aria-label={text.language}>
            <Languages size={15} aria-hidden="true" />
            <span id="langLabel">{language.toUpperCase()}</span>
          </button>

          <div className="dropdown">
            <button
              type="button"
              className="icon-btn"
              title={text.notifications}
              aria-label={text.notifications}
              onClick={() => setNotificationsOpen((value) => !value)}
            >
              <Bell size={18} aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span className="badge-dot" id="notifBadge">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="dropdown-panel notif-panel" id="notifPanel">
                <div className="notif-head">
                  <h4>{text.notifications}</h4>
                  <button
                    type="button"
                    className="notif-read-all"
                    onClick={markAllNotificationsRead}
                    disabled={!unreadNotificationCount}
                  >
                    {text.readAll}
                  </button>
                </div>

                <div className="notif-list">
                  {notifications.map((item) => {
                    const isRead = readNotificationIds.includes(item.id);

                    return (
                    <button
                      key={item.id}
                      type="button"
                      className={`notif-item ${isRead ? 'read' : 'unread'}`}
                      onClick={() => openNotification(item)}
                    >
                      <span className="notif-icon">{item.icon}</span>
                      <span>
                        <span className="notif-title">{item.title}</span>
                        <span className="notif-text">{item.body}</span>
                        <span className="notif-time">{item.time}</span>
                      </span>
                      <span className="notif-dot" />
                    </button>
                    );
                  })}

                  {!notifications.length && <div className="notif-empty">{text.empty}</div>}
                </div>
              </div>
            )}
          </div>

          <div className="top-profile-slot">
            <ProfileMenu setView={setView} stats={stats} />
          </div>

          <button type="button" onClick={() => goTo('coach')} className="ai-plan-btn">
            <Sparkles size={16} aria-hidden="true" />
            {t('common.aiPlan')}
          </button>
        </div>
      </div>
    </header>
  );
}
