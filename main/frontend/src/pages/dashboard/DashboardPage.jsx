import { StatCard } from '../../components/StatCard.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

const actionTones = {
  speaking: { background: 'var(--tide-50)', border: 'var(--tide-100)', color: 'var(--tide-600)', symbol: '\uD83C\uDFA4\uFE0F' },
  conversation: { background: 'var(--violet-50)', border: 'var(--violet-100)', color: 'var(--violet-600)', symbol: '\uD83D\uDCAC' },
  palace: { background: 'var(--gold-50)', border: 'var(--gold-100)', color: 'var(--gold-600)', symbol: '\uD83D\uDCF7' },
  coach: { background: 'var(--petal-50)', border: 'var(--petal-100)', color: 'var(--petal-600)', symbol: '\u2728' }
};

const heroSymbols = {
  review: '\uD83D\uDCC5',
  speaking: '\uD83C\uDFA4\uFE0F',
  recall: '\uD83E\uDDE0',
  palace: '\uD83C\uDFDB\uFE0F'
};

const statSymbols = {
  learned: '\uD83D\uDCD6',
  due: '\uD83D\uDCC5',
  accuracy: '\uD83C\uDFAF',
  total: '\uD83D\uDCCA'
};

const topicTints = [
  { background: 'var(--tide-50)', border: 'var(--tide-200)', color: 'var(--tide-600)' },
  { background: 'var(--gold-50)', border: 'var(--gold-100)', color: 'var(--gold-600)' },
  { background: 'var(--petal-50)', border: 'var(--petal-100)', color: 'var(--petal-600)' }
];

function DashboardTopicCard({ topic, wordCount, tint, onClick, actionLabel }) {
  const { language, t } = useSettings();
  const title = cleanText(topic.name);
  const description = cleanText(language === 'vi' ? topic.nameVi || topic.description : topic.description || topic.nameVi);
  const sourceLabel = topic.source === 'user' ? t('nav.sets') : t('nav.explore');

  return (
    <article
      className="topic-card dashboard-topic-card interactive-card"
      style={{
        '--dash-topic-bg': tint.background,
        '--dash-topic-border': tint.border,
        '--dash-topic-color': tint.color
      }}
    >
      <div className="row">
        <span className="topic-emoji dashboard-topic-icon" aria-hidden="true">
          {cleanText(topic.icon)}
        </span>
        <span className="chip dashboard-topic-count">
          {wordCount} {t('common.words')}
        </span>
      </div>
      <b>{title}</b>
      <p>{description}</p>
      <div className="topic-meta">
        <span>{sourceLabel}</span>
        <span>{t('common.topic')}</span>
      </div>
      <button type="button" className="btn btn-dark dashboard-topic-btn" onClick={onClick}>
        {actionLabel}
      </button>
    </article>
  );
}

export function DashboardPage({ stats, topics, vocabulary, selectedTopicId, onSelectTopic, setView }) {
  const { t } = useSettings();
  const actions = [
    { id: 'speaking', labelKey: 'dashboard.actions.speaking' },
    { id: 'conversation', labelKey: 'dashboard.actions.conversation' },
    { id: 'palace', labelKey: 'dashboard.actions.palace' },
    { id: 'coach', labelKey: 'dashboard.actions.coach' }
  ];

  return (
    <div className="page-enter">
      <section className="hero">
        <div>
          <p className="hero-eyebrow">{t('dashboard.eyebrow')}</p>
          <h1 className="hero-title">{t('dashboard.title')}</h1>
          <p className="hero-text">{t('dashboard.subtitle')}</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-dark" onClick={() => setView('review')}>
              <span aria-hidden="true">{heroSymbols.review}</span>
              {t('dashboard.reviewToday')}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setView('speaking')}>
              <span aria-hidden="true">{heroSymbols.speaking}</span>
              {t('dashboard.speaking')}
            </button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="card float-soft">
            {heroSymbols.recall}
            <span>Recall</span>
          </div>
          <div className="card dark float-soft" style={{ animationDelay: '.6s' }}>
            {heroSymbols.palace}
            <span>3D Palace</span>
          </div>
        </div>
      </section>

      <section className="grid-4">
        {actions.map((action) => {
          const tone = actionTones[action.id];
          return (
            <button
              key={action.id}
              type="button"
              className="action-card interactive-card"
              style={{
                '--action-bg': tone.background,
                '--action-border': tone.border,
                '--action-color': tone.color
              }}
              onClick={() => setView(action.id)}
            >
              <span className="ic">
                {tone.symbol}
              </span>
              <b>{t(action.labelKey)}</b>
            </button>
          );
        })}
      </section>

      <p className="section-label">{t('dashboard.progressEyebrow')}</p>
      <h2 className="section-title">{t('dashboard.progressTitle')}</h2>
      <div className="stat-grid">
        <StatCard label={t('dashboard.learned')} value={stats.learnedWords} symbol={statSymbols.learned} accent="tide" />
        <StatCard label={t('dashboard.due')} value={stats.dueToday} symbol={statSymbols.due} accent="ember" />
        <StatCard label={t('dashboard.accuracy')} value={`${stats.accuracy}%`} symbol={statSymbols.accuracy} accent="gold" />
        <StatCard label={t('dashboard.total')} value={stats.totalWords} symbol={statSymbols.total} accent="violet" />
      </div>

      <div className="dashboard-topic-heading">
        <h2 className="section-title">{t('dashboard.suggestedTopics')}</h2>
      </div>
      <section className="topic-grid" id="dashboardTopics">
        {topics.slice(0, 3).map((topic, index) => (
          <DashboardTopicCard
            key={topic.id}
            topic={topic}
            wordCount={vocabulary[topic.id]?.length || 0}
            active={selectedTopicId === topic.id}
            tint={topicTints[index % topicTints.length]}
            actionLabel={t('explore.studySet')}
            onClick={() => {
              onSelectTopic(topic.id);
              setView('study');
            }}
          />
        ))}
      </section>
    </div>
  );
}
