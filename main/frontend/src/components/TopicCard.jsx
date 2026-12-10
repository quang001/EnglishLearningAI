import { BookOpen, Star, UsersRound } from 'lucide-react';
import { useSettings } from '../features/settings/SettingsContext.jsx';
import { cleanText } from '../utils/text.js';

export function TopicCard({ topic, wordCount, active, onClick }) {
  const { language, t } = useSettings();
  const title = cleanText(topic.name);
  const subtitle = language === 'vi' ? cleanText(topic.nameVi) : cleanText(topic.description || topic.nameVi);
  const learnerCount = topic.users ?? topic.learners ?? topic.userCount;
  const rating = topic.rating ?? topic.score;

  return (
    <button type="button" onClick={onClick} className={`topic-card interactive-card ${active ? 'active' : ''}`}>
      <div className="row">
        <span className="topic-emoji" aria-hidden="true">{cleanText(topic.icon)}</span>
        <span className="chip chip-tide topic-count">
          <BookOpen size={14} aria-hidden="true" />
          {wordCount} {t('common.words')}
        </span>
      </div>
      <b>{title}</b>
      <p>{subtitle}</p>
      {(learnerCount !== undefined || rating !== undefined) && (
        <span className="topic-meta">
          {learnerCount !== undefined && (
            <span>
              <UsersRound size={13} aria-hidden="true" />
              {learnerCount}
            </span>
          )}
          {rating !== undefined && (
            <span>
              <Star size={13} aria-hidden="true" />
              {rating}
            </span>
          )}
        </span>
      )}
      <span className="btn btn-dark topic-card-action">{active ? t('study.wordCount', { count: wordCount }) : t('explore.studySet')}</span>
    </button>
  );
}
