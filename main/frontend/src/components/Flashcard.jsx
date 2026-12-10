import { ChevronLeft, ChevronRight, RotateCcw, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSettings } from '../features/settings/SettingsContext.jsx';
import { ratingConfig } from '../utils/srs.js';
import { speakWord } from '../utils/speech.js';
import { cleanText } from '../utils/text.js';

export function Flashcard({ words, onRate }) {
  const { language, t } = useSettings();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = words[index % Math.max(words.length, 1)];
  const hint = revealed
    ? language === 'en'
      ? 'Tap to see the English word'
      : 'Nh\u1ea5n \u0111\u1ec3 xem t\u1eeb ti\u1ebfng Anh'
    : language === 'en'
      ? 'Tap to see the meaning'
      : 'Nh\u1ea5n \u0111\u1ec3 xem ngh\u0129a';

  const progress = useMemo(() => {
    if (!words.length) return '0/0';
    return `${index + 1}/${words.length}`;
  }, [index, words.length]);

  function moveTo(direction) {
    if (!words.length) return;
    setRevealed(false);
    setIndex((value) => (value + direction + words.length) % words.length);
  }

  if (!current) {
    return (
      <section className="flash-wrap shared-flash-wrap">
        <div className="flashcard flashcard-empty">
          <p className="section-title">{t('flashcard.emptyTitle')}</p>
          <span>{t('flashcard.emptySubtitle')}</span>
        </div>
      </section>
    );
  }

  function handleRate(rating) {
    onRate(current, rating);
    moveTo(1);
  }

  return (
    <section className="flash-wrap shared-flash-wrap">
      <div className="flashcard-tools">
        <span className="flashcard-progress">{progress}</span>
        <span className="preview-tools">
          <button type="button" onClick={() => speakWord(current.word)} title={t('flashcard.pronounce')} aria-label={`${t('flashcard.pronounce')} ${current.word}`}>
            <Volume2 size={17} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setRevealed(false)} title={t('flashcard.next')} aria-label={t('flashcard.next')}>
            <RotateCcw size={17} aria-hidden="true" />
          </button>
        </span>
      </div>

      <button type="button" className={`flashcard ${revealed ? 'revealed' : ''}`} onClick={() => setRevealed((value) => !value)}>
        {!revealed ? (
          <>
            <span className="emoji" aria-hidden="true">{cleanText(current.image)}</span>
            <b>{cleanText(current.word)}</b>
            <span>{hint}</span>
          </>
        ) : (
          <>
            <strong>{cleanText(current.meaningVi)}</strong>
            <span>{hint}</span>
            <small>{cleanText(current.word)} {cleanText(current.ipa)}</small>
          </>
        )}
      </button>

      <div className="rate-row">
        {Object.entries(ratingConfig).map(([rating, config]) => (
          <button key={rating} type="button" onClick={() => handleRate(rating)} className={`rate-btn ${config.tone}`} disabled={!revealed}>
            {t(`flashcard.ratings.${rating}`)}
          </button>
        ))}
      </div>

      <p className="study-card-hint">
        {language === 'en' ? 'Tap the card to flip' : 'Nh\u1ea5n v\u00e0o th\u1ebb \u0111\u1ec3 l\u1eadt'} · {progress}
      </p>

      <div className="study-nav">
        <button type="button" className="study-arrow" onClick={() => moveTo(-1)} disabled={words.length < 2} aria-label="Previous word">
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button type="button" className="study-arrow" onClick={() => moveTo(1)} disabled={words.length < 2} aria-label="Next word">
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
