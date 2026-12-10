import { useMemo } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

const titleIcon = '\uD83D\uDCC5';
const statIcons = {
  overdue: '\u23F1\uFE0F',
  next7: '\uD83D\uDCC6',
  average: '\uD83D\uDD52'
};

const ratingSymbols = {
  forgot: '\uD83D\uDE35',
  hard: '\uD83D\uDE2C',
  normal: '\uD83D\uDE42',
  easy: '\uD83D\uDE04'
};

const ratingBackground = {
  forgot: 'var(--ink-400)',
  hard: 'var(--ember-500)',
  normal: 'var(--gold-500)',
  easy: 'var(--tide-600)'
};

const copy = {
  vi: {
    overdue: 'Qu\u00E1 h\u1EA1n',
    next7: '7 ng\u00E0y t\u1EDBi',
    avg: 'Interval TB',
    days: 'ng\u00E0y',
    interval: 'Interval',
    upcomingHint: 'Chu k\u1EF3 t\u0103ng ho\u1EB7c gi\u1EA3m theo \u0111\u00E1nh gi\u00E1.',
    empty: '\uD83C\uDF89 Tuy\u1EC7t v\u1EDDi! B\u1EA1n \u0111\u00E3 \u00F4n h\u1EBFt t\u1EEB h\u00F4m nay.',
    noUpcoming: 'Ch\u01B0a c\u00F3 l\u1ECBch \u00F4n ti\u1EBFp theo.',
    normalShort: '\u1ED4n'
  },
  en: {
    overdue: 'Overdue',
    next7: 'Next 7 days',
    avg: 'Avg interval',
    days: 'days',
    interval: 'Interval',
    upcomingHint: 'Intervals grow or shrink based on your rating.',
    empty: '\uD83C\uDF89 Great! You have reviewed every due word today.',
    noUpcoming: 'No upcoming reviews yet.',
    normalShort: 'OK'
  }
};

function asWord(card, wordById) {
  if (!card) return null;
  const byId = wordById?.[card.wordId] || wordById?.[card.id];
  return byId || card.vocabulary || card;
}

function getWordIcon(word) {
  return cleanText(word?.image || word?.emoji || '\uD83D\uDCD8');
}

function getWordText(word) {
  return cleanText(word?.word || word?.term || '');
}

function getWordMeaning(word) {
  return cleanText(word?.meaningVi || word?.meaning || word?.definition || '');
}

function formatShortDate(dateString, language) {
  if (!dateString) return '';

  return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: '2-digit'
  }).format(new Date(dateString));
}

function ReviewStat({ value, label, icon, tone }) {
  return (
    <section className="stat-card">
      <div>
        <b>{value}</b>
        <span>{label}</span>
      </div>
      <span className="ic" style={{ background: `var(--${tone}-50)`, color: `var(--${tone}-600)` }}>
        {icon}
      </span>
    </section>
  );
}

function ReviewRow({ word, labels, t, onRate }) {
  const text = getWordText(word);
  const meaning = getWordMeaning(word);
  const example = cleanText(word?.example);

  return (
    <article className="glass-panel interactive-card review-due-row">
      <div className="review-due-main">
        <span className="review-due-icon" aria-hidden="true">{getWordIcon(word)}</span>
        <div>
          <b>{text}</b>
          <p>
            {meaning}
            {example ? ` \u00B7 "${example}"` : ''}
          </p>
        </div>
      </div>
      <div className="rate-row review-rate-row">
        {['forgot', 'hard', 'normal', 'easy'].map((rating) => (
          <button
            key={rating}
            type="button"
            className="rate-btn"
            style={{ background: ratingBackground[rating], padding: '8px 12px' }}
            onClick={() => onRate(word, rating)}
          >
            {rating === 'normal' ? labels.normalShort : t(`flashcard.ratings.${rating}`)}
          </button>
        ))}
      </div>
    </article>
  );
}

function UpcomingRow({ card, word, labels, language }) {
  const text = getWordText(word);
  const meaning = getWordMeaning(word);
  const date = formatShortDate(card.dueAt, language);

  return (
    <div className="upcoming-row">
      <div>
        <b>{text}</b>
        <span className="vi">{meaning}</span>
      </div>
      <div className="upcoming-date">
        {date && <span className="chip chip-tide">{date}</span>}
        <br />
        <span className="vi">{labels.interval}: {card.interval || 0} {labels.days}</span>
      </div>
    </div>
  );
}

export function ReviewPage({ dueWords, upcomingCards, wordById, onRateWord }) {
  const { language, t } = useSettings();
  const labels = copy[language] || copy.en;
  const now = useMemo(() => new Date(), []);
  const sevenDaysFromNow = useMemo(() => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), []);
  const upcomingRows = useMemo(() => upcomingCards.map((card) => ({ card, word: asWord(card, wordById) })).filter((item) => item.word), [upcomingCards, wordById]);
  const nextSevenDays = upcomingCards.filter((card) => {
    const dueAt = new Date(card.dueAt);
    return dueAt > now && dueAt <= sevenDaysFromNow;
  }).length;
  const averageInterval = upcomingCards.length
    ? Math.round(upcomingCards.reduce((total, card) => total + Number(card.interval || 0), 0) / upcomingCards.length)
    : 0;

  return (
    <div className="page-enter review-page">
      <p className="eyebrow" style={{ color: 'var(--ember-600)' }}>{t('review.eyebrow')}</p>
      <h2 className="page-title">
        <span className="title-ic" style={{ background: 'var(--ember-50)', color: 'var(--ember-600)' }}>{titleIcon}</span>
        {t('review.title')}
      </h2>

      <div className="stat-grid review-stat-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', margin: '18px 0 20px' }}>
        <ReviewStat value={dueWords.length} label={labels.overdue} icon={statIcons.overdue} tone="ember" />
        <ReviewStat value={nextSevenDays} label={labels.next7} icon={statIcons.next7} tone="tide" />
        <ReviewStat value={`${averageInterval} ${labels.days}`} label={labels.avg} icon={statIcons.average} tone="violet" />
      </div>

      <div className="review-grid-wrap" id="reviewGridWrap">
        <div>
          <div id="reviewList">
            {dueWords.map((word) => (
              <ReviewRow key={word.id} word={word} labels={labels} t={t} onRate={onRateWord} />
            ))}
          </div>
          {!dueWords.length && (
            <div id="reviewEmpty" className="glass-panel review-empty-panel">
              {labels.empty}
            </div>
          )}
        </div>

        <section className="glass-panel upcoming-panel">
          <h3 className="section-title">{t('review.upcoming')}</h3>
          <p>{labels.upcomingHint}</p>
          <div id="upcomingList">
            {upcomingRows.slice(0, 8).map(({ card, word }) => (
              <UpcomingRow key={card.id || card._id || card.wordId} card={card} word={word} labels={labels} language={language} />
            ))}
            {!upcomingRows.length && <div className="upcoming-empty">{labels.noUpcoming}</div>}
          </div>
        </section>
      </div>
    </div>
  );
}
