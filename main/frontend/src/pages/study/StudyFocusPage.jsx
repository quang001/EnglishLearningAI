import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { speakWord } from '../../utils/speech.js';
import { cleanText } from '../../utils/text.js';

const titleIcon = '\uD83D\uDCDA';
const symbols = {
  forgot: '\uD83D\uDE35',
  hard: '\uD83D\uDE2C',
  normal: '\uD83D\uDE42',
  easy: '\uD83D\uDE04',
  audio: '\uD83D\uDD0A',
  star: '\u2606',
  starred: '\u2605'
};

const copy = {
  vi: {
    eyebrow: 'STUDY',
    title: 'H\u1ECDc t\u1EEB b\u1EB1ng Flashcard',
    flipFront: 'Nh\u1EA5n \u0111\u1EC3 xem ngh\u0129a',
    flipBack: 'Nh\u1EA5n \u0111\u1EC3 xem t\u1EEB ti\u1EBFng Anh',
    hint: 'Nh\u1EA5n v\u00E0o th\u1EBB \u0111\u1EC3 l\u1EADt',
    deckTitle: 'T\u1EEB m\u1EDBi \u0111ang h\u1ECDc',
    deckCount: '{count} t\u1EEB trong phi\u00EAn n\u00E0y',
    meaning: 'Ngh\u0129a',
    example: 'V\u00ED d\u1EE5',
    exampleFallback: '\u0110ang c\u1EADp nh\u1EADt v\u00ED d\u1EE5.',
    partOfSpeech: 'Lo\u1EA1i t\u1EEB',
    noteTitle: 'Note h\u1ECDc th\u00F4ng minh',
    noteSaved: 'T\u1EF1 \u0111\u1ED9ng l\u01B0u tr\u00EAn m\u00E1y n\u00E0y',
    notePlaceholder: 'V\u00ED d\u1EE5: {meaning} g\u1EE3i nh\u1EDB t\u1EDBi "{word}", th\u00EAm mnemonic ho\u1EB7c v\u00ED d\u1EE5 ri\u00EAng c\u1EE7a b\u1EA1n...',
    emptyTitle: 'Kh\u00F4ng c\u00F3 th\u1EBB c\u1EA7n h\u1ECDc',
    emptySubtitle: 'Danh s\u00E1ch t\u1EEB \u0111ang tr\u1ED1ng.',
    previous: 'T\u1EEB tr\u01B0\u1EDBc',
    next: 'T\u1EEB sau'
  },
  en: {
    eyebrow: 'STUDY',
    title: 'Study words with Flashcards',
    flipFront: 'Tap to see the meaning',
    flipBack: 'Tap to see the English word',
    hint: 'Tap the card to flip',
    deckTitle: 'New words in study',
    deckCount: '{count} words in this session',
    meaning: 'Meaning',
    example: 'Example',
    exampleFallback: 'Example is being updated.',
    partOfSpeech: 'Part of speech',
    noteTitle: 'Smart study note',
    noteSaved: 'Autosaved on this device',
    notePlaceholder: 'Example: {meaning} reminds me of "{word}", add a mnemonic or your own example...',
    emptyTitle: 'No cards to study',
    emptySubtitle: 'The word list is empty.',
    previous: 'Previous word',
    next: 'Next word'
  }
};

const ratingOrder = ['forgot', 'hard', 'normal', 'easy'];
const ratingTone = {
  forgot: 'var(--ink-400)',
  hard: 'var(--ember-500)',
  normal: 'var(--gold-500)',
  easy: 'var(--tide-600)'
};

function template(value, params) {
  return Object.entries(params).reduce((text, [key, replacement]) => text.replace(`{${key}}`, replacement), value);
}

function getWordIcon(word) {
  return cleanText(word.image || word.icon || titleIcon);
}

function getWordMeaning(word) {
  return cleanText(word.meaningVi || word.meaning || '');
}

function StudyWordCard({ word, active, favorite, labels, note, onNoteChange, onSelect, onToggleFavorite }) {
  const meaning = getWordMeaning(word);
  const placeholder = template(labels.notePlaceholder, {
    meaning: meaning || labels.meaning.toLowerCase(),
    word: cleanText(word.word)
  });

  return (
    <article className={`study-word-card interactive-card ${active ? 'active' : ''}`} onClick={onSelect}>
      <div className="study-word-main">
        <div className="study-word-top">
          <div className="study-word-title">
            <span className="study-word-icon" aria-hidden="true">{getWordIcon(word)}</span>
            <span>
              <b>{cleanText(word.word)}</b>
              <small>{cleanText(word.ipa)}</small>
            </span>
          </div>
          <div className="study-word-tools">
            <button type="button" title="Pronounce" onClick={(event) => { event.stopPropagation(); speakWord(word.word); }}>
              {symbols.audio}
            </button>
            <button type="button" title="Favorite" onClick={(event) => { event.stopPropagation(); onToggleFavorite(); }}>
              {favorite ? symbols.starred : symbols.star}
            </button>
          </div>
        </div>
        <div className="study-word-field">
          <label>{labels.meaning}</label>
          <span>{meaning}</span>
        </div>
        <div className="study-word-field">
          <label>{labels.example}</label>
          <span>{cleanText(word.example) || labels.exampleFallback}</span>
        </div>
        <div className="study-word-field">
          <label>{labels.partOfSpeech}</label>
          <span>{cleanText(word.partOfSpeech) || 'n'}</span>
        </div>
      </div>
      <div className="study-note">
        <div className="study-note-head">
          <b>{labels.noteTitle}</b>
          <span>{labels.noteSaved}</span>
        </div>
        <textarea
          className="study-note-box"
          value={note}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => onNoteChange(event.target.value)}
          placeholder={placeholder}
        />
      </div>
    </article>
  );
}

export function StudyFocusPage({
  topics,
  vocabulary,
  selectedTopicId,
  setSelectedTopicId,
  favorites,
  onToggleFavorite,
  onRateWord
}) {
  const { user } = useAuth();
  const { language, t } = useSettings();
  const labels = copy[language] || copy.en;
  const selectedTopic = topics.find((topic) => topic.id === selectedTopicId) || topics[0];
  const words = vocabulary[selectedTopic?.id] || [];
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [notes, setNotes] = useState({});
  const noteKey = useMemo(() => `studyNotes:${user?.id || 'guest'}`, [user?.id]);
  const current = words[cardIndex % Math.max(words.length, 1)];

  useEffect(() => {
    if (!selectedTopicId && selectedTopic?.id) {
      setSelectedTopicId(selectedTopic.id);
    }
  }, [selectedTopic?.id, selectedTopicId, setSelectedTopicId]);

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [selectedTopic?.id]);

  useEffect(() => {
    if (cardIndex >= words.length) {
      setCardIndex(0);
      setFlipped(false);
    }
  }, [cardIndex, words.length]);

  useEffect(() => {
    try {
      setNotes(JSON.parse(localStorage.getItem(noteKey) || '{}'));
    } catch {
      setNotes({});
    }
  }, [noteKey]);

  function moveStudyCard(direction) {
    if (!words.length) return;
    setCardIndex((value) => (value + direction + words.length) % words.length);
    setFlipped(false);
  }

  function nextCard(rating) {
    if (!current) return;
    onRateWord(current, rating);
    moveStudyCard(1);
  }

  function setStudyCard(index) {
    setCardIndex(index);
    setFlipped(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateNote(wordId, value) {
    setNotes((existing) => {
      const next = { ...existing, [wordId]: value };
      localStorage.setItem(noteKey, JSON.stringify(next));
      return next;
    });
  }

  return (
    <div className="page-enter study-page">
      <p className="eyebrow" style={{ color: 'var(--tide-600)' }}>{labels.eyebrow}</p>
      <h2 className="page-title">
        <span className="title-ic" style={{ background: 'var(--tide-50)', color: 'var(--tide-600)' }}>{titleIcon}</span>
        {labels.title}
      </h2>

      <div className="flash-wrap" style={{ marginTop: '18px' }}>
        <button type="button" className="flashcard" id="flashcard" onClick={() => setFlipped((value) => !value)}>
          {current ? (
            flipped ? (
              <>
                <b>{getWordMeaning(current)}</b>
                <span>{labels.flipBack}</span>
              </>
            ) : (
              <>
                <span className="emoji" aria-hidden="true">{getWordIcon(current)}</span>
                <b>{cleanText(current.word)}</b>
                <span>{labels.flipFront}</span>
              </>
            )
          ) : (
            <>
              <b>{labels.emptyTitle}</b>
              <span>{labels.emptySubtitle}</span>
            </>
          )}
        </button>

        <div className="rate-row">
          {ratingOrder.map((rating) => (
            <button
              key={rating}
              type="button"
              className="rate-btn"
              style={{ background: ratingTone[rating] }}
              onClick={() => nextCard(rating)}
              disabled={!current}
            >
              {symbols[rating]} {t(`flashcard.ratings.${rating}`)}
            </button>
          ))}
        </div>

        <p className="study-card-hint">
          {labels.hint} {'\u00B7'} {language === 'vi' ? 'T\u1EEB' : 'Word'} <span id="cardIndex">{words.length ? cardIndex + 1 : 0}</span>/<span id="cardTotal">{words.length}</span>
        </p>

        <div className="study-nav">
          <button type="button" className="study-arrow" title={labels.previous} onClick={() => moveStudyCard(-1)} disabled={words.length < 2}>
            {'\u2039'}
          </button>
          <button type="button" className="study-arrow" title={labels.next} onClick={() => moveStudyCard(1)} disabled={words.length < 2}>
            {'\u203A'}
          </button>
        </div>

        <section className="study-deck-section">
          <div className="study-deck-head">
            <h3>{labels.deckTitle}</h3>
            <span id="studyDeckCount">{template(labels.deckCount, { count: words.length })}</span>
          </div>
          <div className="study-word-grid" id="studyWordGrid">
            {words.map((word, index) => (
              <StudyWordCard
                key={word.id}
                word={word}
                active={index === cardIndex}
                favorite={favorites.includes(word.id)}
                labels={labels}
                note={notes[word.id] || ''}
                onSelect={() => setStudyCard(index)}
                onToggleFavorite={() => onToggleFavorite(word.id)}
                onNoteChange={(value) => updateNote(word.id, value)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
