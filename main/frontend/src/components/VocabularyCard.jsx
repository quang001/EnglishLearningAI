import { Star, Volume2 } from 'lucide-react';
import { useSettings } from '../features/settings/SettingsContext.jsx';
import { speakWord } from '../utils/speech.js';
import { cleanText } from '../utils/text.js';

export function VocabularyCard({ word, favorite, onToggleFavorite }) {
  const { t } = useSettings();

  return (
    <article className={`study-word-card vocabulary-card interactive-card ${favorite ? 'active' : ''}`}>
      <div className="study-word-main">
        <div className="study-word-top">
          <div className="study-word-title">
            <span className="study-word-icon" aria-hidden="true">
              {cleanText(word.image)}
            </span>
            <div>
              <b>{cleanText(word.word)}</b>
              <small>{cleanText(word.ipa)}</small>
            </div>
          </div>

          <div className="study-word-tools">
            <button
              type="button"
              aria-label={`${t('flashcard.pronounce')} ${word.word}`}
              onClick={() => speakWord(word.word)}
              title={t('flashcard.pronounce')}
            >
              <Volume2 size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={favorite ? t('vocabCard.unfavorite') : t('vocabCard.favorite')}
              onClick={onToggleFavorite}
              className={favorite ? 'active' : ''}
              title={favorite ? t('vocabCard.unfavorite') : t('vocabCard.favorite')}
            >
              <Star size={17} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="study-word-field">
          <label>{t('vocabCard.meaning')}</label>
          <span>{cleanText(word.meaningVi)}</span>
        </div>

        <div className="study-word-field">
          <label>{t('vocabCard.example')}</label>
          <span>{cleanText(word.example)}</span>
        </div>
      </div>

      <div className="study-note vocabulary-note">
        <div className="study-note-head">
          <b>{t('vocabCard.partOfSpeech')}</b>
          <span>{cleanText(word.partOfSpeech)}</span>
        </div>
        <p className="study-note-text">{cleanText(word.meaningVi)}</p>
      </div>
    </article>
  );
}
