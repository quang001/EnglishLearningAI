import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const copy = {
  vi: {
    eyebrow: 'AI C\u00c1 NH\u00c2N H\u00d3A',
    title: 'K\u1ebf ho\u1ea1ch h\u1ecdc ch\u1ee7 \u0111\u1ed9ng',
    subtitle: 'AI kh\u00f4ng ch\u1ec9 \u0111\u01b0a s\u1ed1 l\u01b0\u1ee3ng t\u1eeb, m\u00e0 c\u00f2n ch\u1ec9 r\u00f5 n\u00ean h\u1ecdc g\u00ec, h\u1ecdc l\u00fac n\u00e0o v\u00e0 d\u00f9ng ch\u1ee9c n\u0103ng n\u00e0o \u0111\u1ec3 nh\u1edb l\u00e2u h\u01a1n.',
    assistant: 'Tr\u1ee3 l\u00fd h\u1ecdc t\u1eadp',
    summary: ({ learned, accuracy, total }) => `\u0110\u00e3 h\u1ecdc ${learned} t\u1eeb, \u0111\u1ed9 ch\u00ednh x\u00e1c ${accuracy}%, t\u1ed5ng kho ${total} t\u1eeb.`,
    newWords: 'T\u1eeb m\u1edbi',
    reviewWords: 'T\u1eeb \u00f4n',
    weakWords: 'T\u1eeb y\u1ebfu',
    actionsTitle: 'Vi\u1ec7c n\u00ean l\u00e0m ngay',
    reviewFirst: '\u00d4n tr\u01b0\u1edbc khi h\u1ecdc m\u1edbi',
    reviewFirstDetail: ({ due, review }) => `C\u00f3 ${due} th\u1ebb \u0111\u1ebfn h\u1ea1n. H\u00e3y \u00f4n ${review} t\u1eeb tr\u01b0\u1edbc \u0111\u1ec3 tr\u00e1nh qu\u00ean d\u00e2y chuy\u1ec1n.`,
    weakFocus: 'T\u1eadp trung ch\u1ee7 \u0111\u1ec1 y\u1ebfu',
    weakFocusDetail: ({ topic }) => `Ch\u1ee7 \u0111\u1ec1 \u0111ang y\u1ebfu nh\u1ea5t l\u00e0 ${topic}. H\u00f4m nay ch\u1ec9 h\u1ecdc th\u00eam 5-10 t\u1eeb trong nh\u00f3m n\u00e0y.`,
    contextMemory: 'K\u00edch ho\u1ea1t ghi nh\u1edb ng\u1eef c\u1ea3nh',
    contextMemoryDetail: 'Ch\u1ecdn 1 \u1ea3nh th\u1eadt trong ph\u00f2ng ho\u1eb7c b\u00e0n h\u1ecdc, g\u1eafn nh\u00e3n b\u1eb1ng Memory Palace \u0111\u1ec3 t\u0103ng li\u00ean k\u1ebft h\u00ecnh \u1ea3nh.',
    speakingAction: 'Luy\u1ec7n n\u00f3i 8 ph\u00fat',
    speakingActionDetail: 'AI g\u1ee3i \u00fd luy\u1ec7n t\u00ecnh hu\u1ed1ng ng\u1eafn \u0111\u1ec3 c\u1ee7ng c\u1ed1 ph\u1ea3n x\u1ea1 v\u00e0 gi\u1eef nh\u1ecbp h\u1ecdc h\u00f4m nay.',
    schedule: 'L\u1ecbch h\u1ecdc h\u00f4m nay',
    scheduleReview: ({ review }) => `- \u00d4n ${review} th\u1ebb kh\u00f3`,
    scheduleNew: ({ count }) => `- H\u1ecdc ${count} t\u1eeb m\u1edbi`,
    scheduleSpeaking: '- Luy\u1ec7n n\u00f3i 8 ph\u00fat',
    schedulePalace: '- Memory Palace cho t\u1eeb y\u1ebfu',
    warning: 'C\u1ea3nh b\u00e1o qu\u00ean',
    warningText: ({ topic }) => `N\u1ebfu b\u1ecf qua l\u1ecbch \u00f4n h\u00f4m nay, nh\u00f3m ${topic} c\u00f3 nguy c\u01a1 gi\u1ea3m \u0111\u1ed9 nh\u1edb. \u01afu ti\u00ean \u00f4n tr\u01b0\u1edbc khi h\u1ecdc th\u00eam.`,
    noWeakTopic: 'ch\u01b0a c\u00f3 d\u1eef li\u1ec7u y\u1ebfu r\u00f5 r\u00e0ng',
    loading: 'AI \u0111ang c\u1eadp nh\u1eadt k\u1ebf ho\u1ea1ch t\u1eeb backend...',
    fallback: 'Ch\u01b0a l\u1ea5y \u0111\u01b0\u1ee3c k\u1ebf ho\u1ea1ch AI t\u1eeb backend, \u0111ang hi\u1ec3n th\u1ecb theo ti\u1ebfn \u0111\u1ed9 hi\u1ec7n c\u00f3.'
  },
  en: {
    eyebrow: 'PERSONALIZED AI',
    title: 'Proactive study plan',
    subtitle: 'AI does more than count words. It tells you what to study, when to study, and which feature helps memory last longer.',
    assistant: 'Learning assistant',
    summary: ({ learned, accuracy, total }) => `Learned ${learned} words, ${accuracy}% accuracy, ${total} total words.`,
    newWords: 'New words',
    reviewWords: 'Review words',
    weakWords: 'Weak words',
    actionsTitle: 'Do now',
    reviewFirst: 'Review before learning new words',
    reviewFirstDetail: ({ due, review }) => `${due} cards are due. Review ${review} words first to prevent a forgetting chain.`,
    weakFocus: 'Focus on the weak topic',
    weakFocusDetail: ({ topic }) => `Your weakest topic is ${topic}. Learn only 5-10 extra words in this group today.`,
    contextMemory: 'Activate contextual memory',
    contextMemoryDetail: 'Choose one real photo from your room or desk and label it with Memory Palace to strengthen visual links.',
    speakingAction: 'Speak for 8 minutes',
    speakingActionDetail: 'AI suggests a short situation to strengthen reflexes and keep today study rhythm.',
    schedule: 'Today schedule',
    scheduleReview: ({ review }) => `- Review ${review} hard cards`,
    scheduleNew: ({ count }) => `- Learn ${count} new words`,
    scheduleSpeaking: '- Speak for 8 minutes',
    schedulePalace: '- Memory Palace for weak words',
    warning: 'Forgetting warning',
    warningText: ({ topic }) => `If you skip today review, the ${topic} group may lose memory strength. Review first before learning more.`,
    noWeakTopic: 'no clear weak-topic data yet',
    loading: 'AI is updating your plan from the backend...',
    fallback: 'Could not load the AI plan from the backend, showing the current progress-based plan.'
  }
};

function getCopy(language) {
  return language === 'en' ? copy.en : copy.vi;
}

function toNumber(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function AiCoachProactivePage({ stats = {}, setView }) {
  const { language } = useSettings();
  const { isAuthenticated } = useAuth();
  const text = getCopy(language);
  const [coachData, setCoachData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let alive = true;

    async function loadCoachPlan() {
      if (!isAuthenticated) {
        setCoachData(null);
        setLoadError('');
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError('');

      try {
        const data = await apiRequest('/ai/study-plan');
        if (!alive) return;
        setCoachData(data);
      } catch (error) {
        if (!alive) return;
        setCoachData(null);
        setLoadError(error.message || text.fallback);
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadCoachPlan();

    return () => {
      alive = false;
    };
  }, [isAuthenticated, text.fallback]);

  const coachStats = useMemo(
    () => ({
      ...stats,
      ...(coachData?.metrics || {}),
      totalWords: toNumber(stats.totalWords),
      weakTopics: coachData?.metrics?.weakTopics || stats.weakTopics || []
    }),
    [coachData, stats]
  );

  const backendPlan = coachData?.plan || {};
  const weakTopic = cleanText(coachStats.weakTopics?.[0]?.nameVi || coachStats.weakTopics?.[0]?.name || '');
  const focusTopic = weakTopic || text.noWeakTopic;
  const dueToday = toNumber(coachStats.dueToday);
  const learnedWords = toNumber(coachStats.learnedWords);
  const accuracy = toNumber(coachStats.accuracy);
  const totalWords = toNumber(coachStats.totalWords);
  const plan = {
    newWords: toNumber(backendPlan.today?.newWords) || (dueToday > 20 ? 5 : 10),
    reviewWords: toNumber(backendPlan.today?.reviewWords) || Math.max(0, Math.min(dueToday, 30)),
    weakWords: toNumber(coachStats.weakTopics?.[0]?.count),
    focusTopic: cleanText(backendPlan.today?.focusTopic) || focusTopic,
    summary: cleanText(backendPlan.summary),
    recommendations: Array.isArray(backendPlan.recommendations) ? backendPlan.recommendations.map(cleanText).filter(Boolean) : []
  };

  const actions = [
    {
      icon: '\u21bb',
      title: text.reviewFirst,
      detail: plan.recommendations[0] || text.reviewFirstDetail({ due: dueToday, review: plan.reviewWords }),
      view: 'review',
      primary: true
    },
    {
      icon: '\u25ce',
      title: text.weakFocus,
      detail: plan.recommendations[1] || text.weakFocusDetail({ topic: plan.focusTopic }),
      view: 'explore'
    },
    {
      icon: '\u2668',
      title: text.contextMemory,
      detail: plan.recommendations[2] || text.contextMemoryDetail,
      view: 'palace'
    },
    {
      icon: '\uD83C\uDF99',
      title: text.speakingAction,
      detail: text.speakingActionDetail,
      view: 'speaking'
    }
  ];

  return (
    <div className="page-enter coach-page">
      <p className="eyebrow coach-eyebrow">{text.eyebrow}</p>
      <h2 className="page-title">{text.title}</h2>
      <p className="coach-hero-text">{text.subtitle}</p>
      {(loading || loadError) && <p className="coach-hero-text">{loading ? text.loading : text.fallback}</p>}

      <div className="coach-summary">
        <div className="coach-summary-main">
          <span className="coach-brain" aria-hidden="true">{'\uD83E\uDDE0'}</span>
          <div>
            <h3>{text.assistant}</h3>
            <p>{plan.summary || text.summary({ learned: learnedWords, accuracy, total: totalWords })}</p>
          </div>
        </div>
        <div className="coach-stats">
          <div className="coach-stat new"><b>{plan.newWords}</b><span>{text.newWords}</span></div>
          <div className="coach-stat review"><b>{plan.reviewWords}</b><span>{text.reviewWords}</span></div>
          <div className="coach-stat weak"><b>{plan.weakWords}</b><span>{text.weakWords}</span></div>
        </div>
      </div>

      <div className="coach-grid">
        <div className="coach-card">
          <h3>{'\u2728'} {text.actionsTitle}</h3>
          {actions.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setView?.(item.view)}
              className={`coach-task ${item.primary ? 'primary' : ''}`}
            >
              <span className="coach-task-icon" aria-hidden="true">{item.icon}</span>
              <span><b>{item.title}</b><p>{item.detail}</p></span>
            </button>
          ))}
        </div>

        <div>
          <div className="coach-card">
            <h3>{'\uD83D\uDCC5'} {text.schedule}</h3>
            <div className="coach-schedule">
              <div><b>08:00</b><span>{text.scheduleReview({ review: plan.reviewWords })}</span></div>
              <div><b>12:30</b><span>{text.scheduleNew({ count: plan.newWords })}</span></div>
              <div><b>20:00</b><span>{text.scheduleSpeaking}</span></div>
              <div><b>21:00</b><span>{text.schedulePalace}</span></div>
            </div>
          </div>
          <div className="coach-warning">
            <h3>{text.warning}</h3>
            <p>{text.warningText({ topic: plan.focusTopic })}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
