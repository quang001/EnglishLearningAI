import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

const filters = ['all', 'beginner', 'intermediate', 'advanced'];
const titleIcon = '\uD83E\uDDED';
const trendIcon = '\u2668';

const filterLabels = {
  vi: {
    all: 'T\u1EA5t c\u1EA3',
    beginner: 'Ng\u01B0\u1EDDi m\u1EDBi',
    intermediate: 'Trung c\u1EA5p',
    advanced: 'Cao c\u1EA5p',
    empty: 'Kh\u00F4ng t\u00ECm th\u1EA5y b\u1ED9 t\u1EEB ph\u00F9 h\u1EE3p.'
  },
  en: {
    all: 'All',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    empty: 'No matching vocabulary set found.'
  }
};

function getTopicWordCount(topic, vocabulary) {
  return vocabulary[topic.id]?.length || topic.wordCount || 0;
}

function getTopicTitle(topic, language) {
  if (topic.source === 'user') {
    return cleanText(topic.name);
  }

  return cleanText(language === 'vi' ? topic.nameVi || topic.name : topic.name || topic.nameVi);
}

function getTopicDescription(topic, language) {
  if (topic.source === 'user') {
    return cleanText(topic.description || topic.nameVi || topic.name);
  }

  const fallback = language === 'vi' ? topic.name || topic.nameVi : topic.nameVi || topic.name;
  return cleanText(topic.description || fallback);
}

function ExploreTopicCard({ topic, wordCount, language, onStudy }) {
  const { t } = useSettings();
  const labels = filterLabels[language] || filterLabels.en;
  const levelLabel = topic.level ? labels[topic.level] || cleanText(topic.level) : '';
  const sourceLabel = topic.source ? cleanText(topic.source) : '';
  const meta = [levelLabel, sourceLabel, `${wordCount} ${t('common.words')}`].filter(Boolean);

  return (
    <article className="explore-card interactive-card">
      <div className="explore-card-head">
        <span className="topic-emoji" aria-hidden="true">
          {cleanText(topic.icon || '\uD83D\uDCDA')}
        </span>
        <span className="explore-trend">
          {trendIcon} {t('explore.trending')}
        </span>
      </div>
      <b className="explore-card-title">{getTopicTitle(topic, language)}</b>
      <p className="explore-card-desc">{getTopicDescription(topic, language)}</p>
      <div className="explore-meta">
        {meta.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <button type="button" className="btn btn-dark" onClick={onStudy}>
        {t('explore.studySet')}
      </button>
    </article>
  );
}

export function ExplorePage({ topics, vocabulary, setView, setSelectedTopicId }) {
  const { t, language } = useSettings();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('all');

  const collections = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return topics.filter((topic) => {
      const haystack = `${topic.name || ''} ${topic.nameVi || ''} ${topic.description || ''} ${topic.source || ''} ${topic.level || ''}`.toLowerCase();
      const topicLevel = String(topic.level || '').toLowerCase();
      const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);
      const matchesLevel = level === 'all' || topicLevel === level;

      return matchesQuery && matchesLevel;
    });
  }, [level, query, topics]);
  const labels = filterLabels[language] || filterLabels.en;

  return (
    <div className="page-enter explore-page">
      <p className="eyebrow" style={{ color: 'var(--tide-600)' }}>{t('explore.eyebrow')}</p>
      <h2 className="page-title">
        <span className="title-ic" style={{ background: 'var(--tide-50)', color: 'var(--tide-600)' }}>{titleIcon}</span>
        {t('explore.title')}
      </h2>
      <p className="explore-subtitle">{t('explore.subtitle')}</p>

      <div className="search-bar explore-search" style={{ maxWidth: '100%', marginBottom: '6px' }}>
        <Search size={17} aria-hidden="true" />
        <input id="exploreSearch" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('explore.search')} />
      </div>

      <div className="tab-filter-row" id="exploreFilters">
        {filters.map((item) => (
          <button key={item} type="button" onClick={() => setLevel(item)} className={`tab-btn ${level === item ? 'active' : ''}`}>
            {labels[item]}
          </button>
        ))}
      </div>

      <section className="topic-grid" id="exploreGrid">
        {collections.map((topic) => {
          const wordCount = getTopicWordCount(topic, vocabulary);

          return (
            <ExploreTopicCard
              key={topic.id}
              topic={topic}
              wordCount={wordCount}
              language={language}
              onStudy={() => {
                setSelectedTopicId(topic.id);
                setView('study');
              }}
            />
          );
        })}
        {!collections.length && <p className="explore-empty">{labels.empty}</p>}
      </section>
    </div>
  );
}
