import { useEffect, useMemo, useState } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { cleanText } from '../../utils/text.js';

const folderIcon = '\uD83D\uDDC2\uFE0F';
const wordFallbackIcon = '\uD83D\uDD24';
const plusIcon = '\uFF0B';
const lockIcon = '\uD83D\uDD12';
const usersIcon = '\uD83D\uDC65';

const emptyWord = {
  word: '',
  ipa: '',
  meaningVi: '',
  example: '',
  partOfSpeech: '',
  image: ''
};

const labels = {
  vi: {
    eyebrow: 'MY SETS',
    title: 'B\u1ED9 t\u1EEB c\u1EE7a t\u00F4i',
    createSet: '+ T\u1EA1o b\u1ED9 t\u1EEB',
    back: '\u2190 Danh s\u00E1ch b\u1ED9 t\u1EEB',
    createTitle: 'T\u1EA1o b\u1ED9 t\u1EEB m\u1EDBi',
    infoTitle: 'Th\u00F4ng tin b\u1ED9 t\u1EEB',
    setName: 'T\u00EAn b\u1ED9 t\u1EEB',
    setNamePlaceholder: 'VD: Business hay qu\u00EAn',
    description: 'M\u00F4 t\u1EA3',
    descriptionPlaceholder: 'Ghi ch\u00FA m\u1EE5c ti\u00EAu h\u1ECDc',
    private: 'Ri\u00EAng t\u01B0',
    public: 'C\u00F4ng khai',
    cancel: 'H\u1EE7y',
    save: 'L\u01B0u l\u1EA1i',
    addWord: 'Th\u00EAm t\u1EEB m\u1EDBi',
    englishWord: 'T\u1EEB ti\u1EBFng Anh',
    vietnameseMeaning: 'Ngh\u0129a ti\u1EBFng Vi\u1EC7t',
    partOfSpeech: 'Lo\u1EA1i t\u1EEB',
    icon: 'Icon',
    imageDescription: '\u1EA2nh m\u00F4 t\u1EA3',
    chooseImage: 'Ch\u1ECDn \u1EA3nh',
    changeImage: '\u0110\u1ED5i \u1EA3nh',
    removeImage: 'B\u1ECF \u1EA3nh',
    example: 'V\u00ED d\u1EE5',
    addToSet: '+ Th\u00EAm v\u00E0o b\u1ED9',
    newSet: 'B\u1ED9 t\u1EEB m\u1EDBi',
    newSetDesc: 'Th\u00EAm m\u00F4 t\u1EA3 \u0111\u1EC3 ghi nh\u1EDB m\u1EE5c ti\u00EAu h\u1ECDc.',
    wordCount: '{count} t\u1EEB',
    currentWords: 'T\u1EEB hi\u1EC7n c\u00F3',
    noWordsTitle: 'Ch\u01B0a c\u00F3 t\u1EEB',
    noWordsDetail: 'B\u1EA5m n\u00FAt Th\u00EAm t\u1EEB \u0111\u1EC3 nh\u1EADp t\u1EEB \u0111\u1EA7u ti\u00EAn.',
    noWordsStart: 'Th\u00EAm t\u1EEB \u0111\u1EA7u ti\u00EAn \u0111\u1EC3 b\u1EAFt \u0111\u1EA7u luy\u1EC7n.',
    noSetTitle: 'Ch\u01B0a c\u00F3 b\u1ED9 t\u1EEB',
    noSetDetail: 'B\u1EA5m T\u1EA1o b\u1ED9 t\u1EEB \u0111\u1EC3 th\u00EAm b\u1ED9 \u0111\u1EA7u ti\u00EAn.',
    previewReveal: 'Hi\u1EC7n \u0111\u00E1p \u00E1n',
    previous: 'T\u1EEB tr\u01B0\u1EDBc',
    next: 'T\u1EEB sau',
    review: '\u00D4n t\u1EADp',
    add: 'Th\u00EAm t\u1EEB',
    delete: 'X\u00F3a b\u1ED9 t\u1EEB'
  },
  en: {
    eyebrow: 'MY SETS',
    title: 'My vocabulary sets',
    createSet: '+ Create set',
    back: '\u2190 Set list',
    createTitle: 'Create a new set',
    infoTitle: 'Set information',
    setName: 'Set name',
    setNamePlaceholder: 'Example: Business words I forget',
    description: 'Description',
    descriptionPlaceholder: 'Note your study goal',
    private: 'Private',
    public: 'Public',
    cancel: 'Cancel',
    save: 'Save',
    addWord: 'Add a new word',
    englishWord: 'English word',
    vietnameseMeaning: 'Vietnamese meaning',
    partOfSpeech: 'Part of speech',
    icon: 'Icon',
    imageDescription: 'Description image',
    chooseImage: 'Choose image',
    changeImage: 'Change image',
    removeImage: 'Remove image',
    example: 'Example',
    addToSet: '+ Add to set',
    newSet: 'New vocabulary set',
    newSetDesc: 'Add a description to remember your learning goal.',
    wordCount: '{count} words',
    currentWords: 'Current words',
    noWordsTitle: 'No words yet',
    noWordsDetail: 'Tap Add word to enter the first word.',
    noWordsStart: 'Add the first word to start practicing.',
    noSetTitle: 'No set yet',
    noSetDetail: 'Tap Create set to add your first set.',
    previewReveal: 'Show answer',
    previous: 'Previous word',
    next: 'Next word',
    review: 'Review',
    add: 'Add word',
    delete: 'Delete set'
  }
};

function fillTemplate(text, values) {
  return Object.entries(values).reduce((result, [key, value]) => result.replace(`{${key}}`, value), text);
}

function getSetWords(set) {
  return Array.isArray(set?.words) ? set.words : [];
}

function getSetCount(set, draftWords = null) {
  if (draftWords) return draftWords.length;
  return getSetWords(set).length || Number(set?.wordCount || 0);
}

function getWordMeaning(word) {
  return cleanText(word.meaningVi || word.vi || word.meaning || '');
}

function getWordType(word) {
  return cleanText(word.partOfSpeech || word.type || 'word');
}

function getWordIcon(word) {
  return cleanText(word.image || word.emoji || wordFallbackIcon);
}

function isImageValue(value) {
  const text = cleanText(value);
  return /^data:image\//i.test(text) || /^https?:\/\/.+\.(png|jpe?g|gif|webp|avif|svg)(\?.*)?$/i.test(text);
}

function WordVisual({ word, className = '' }) {
  const visual = getWordIcon(word);
  if (isImageValue(visual)) {
    return <img className={`word-image-visual ${className}`.trim()} src={visual} alt="" aria-hidden="true" />;
  }
  return <span className={className} aria-hidden="true">{visual}</span>;
}

function normalizeWordDraft(wordForm) {
  return {
    word: wordForm.word.trim(),
    ipa: wordForm.ipa.trim(),
    meaningVi: wordForm.meaningVi.trim(),
    example: wordForm.example.trim(),
    partOfSpeech: wordForm.partOfSpeech.trim() || 'word',
    image: wordForm.image.trim() || wordFallbackIcon
  };
}

function VisibilityPill({ visibility, text }) {
  const isPublic = visibility === 'public';
  return <span className={`visibility-pill ${isPublic ? 'public' : 'private'}`}>{isPublic ? text.public : text.private}</span>;
}

function CreatedWordCard({ word }) {
  return (
    <article className="created-word-card">
      <span className="emoji-box" aria-hidden="true"><WordVisual word={word} /></span>
      <div>
        <b>{cleanText(word.word)}</b>
        <span>{getWordMeaning(word)} {'\u00B7'} {getWordType(word)}</span>
      </div>
    </article>
  );
}

function EmptyCreatedWord({ title, detail }) {
  return (
    <article className="created-word-card">
      <span className="emoji-box" aria-hidden="true">{plusIcon}</span>
      <div>
        <b>{title}</b>
        <span>{detail}</span>
      </div>
    </article>
  );
}

function SetRow({ set, active, text, onOpen, onEdit }) {
  const wordsCount = getSetCount(set);

  return (
    <article className={`my-set-row interactive-card ${active ? 'active' : ''}`}>
      <button type="button" className="my-set-row-main" onClick={onOpen}>
        <span className="my-set-icon" aria-hidden="true">{cleanText(set.icon || folderIcon)}</span>
        <span className="my-set-info">
          <span className="my-set-title-line">
            <b>{cleanText(set.title)}</b>
            <VisibilityPill visibility={set.visibility} text={text} />
          </span>
          <span className="my-set-desc">{cleanText(set.description || set.desc || '')}</span>
          <span className="my-set-count">{titleIconBook()} {fillTemplate(text.wordCount, { count: wordsCount })}</span>
        </span>
      </button>
      <span className="my-set-actions">
        <button type="button" className="set-action-btn play" title={text.review} onClick={onOpen}>{'\u25B6'}</button>
        <button type="button" className="set-action-btn add" title={text.add} onClick={onEdit}>+</button>
        <button type="button" className="set-action-btn del" title={text.delete} disabled>{'\uD83D\uDDD1'}</button>
      </span>
    </article>
  );
}

function titleIconBook() {
  return '\uD83D\uDCD8';
}

export function MySetsPage({
  customSets,
  activeSetId,
  setActiveSetId,
  onCreateSet,
  onAddWord
}) {
  const { language } = useSettings();
  const text = labels[language] || labels.en;
  const [mode, setMode] = useState('list');
  const [setForm, setSetForm] = useState({ title: '', description: '', visibility: 'private' });
  const [wordForm, setWordForm] = useState(emptyWord);
  const [draftWords, setDraftWords] = useState([]);
  const [activePreviewWordIndex, setActivePreviewWordIndex] = useState(0);
  const [previewRevealed, setPreviewRevealed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const activeSet = customSets.find((set) => set.id === activeSetId) || customSets[0];
  const activeWords = mode === 'create' ? draftWords : getSetWords(activeSet);
  const canSaveSet = setForm.title.trim().length >= 2;
  const canAddWord = wordForm.word.trim().length >= 1 && wordForm.meaningVi.trim().length >= 1;
  const previewWord = activeWords[activePreviewWordIndex];

  useEffect(() => {
    if (!activeSetId && customSets[0]?.id) {
      setActiveSetId(customSets[0].id);
    }
  }, [activeSetId, customSets, setActiveSetId]);

  useEffect(() => {
    if (activePreviewWordIndex >= activeWords.length) {
      setActivePreviewWordIndex(Math.max(0, activeWords.length - 1));
      setPreviewRevealed(false);
    }
  }, [activePreviewWordIndex, activeWords.length]);

  function resetWordForm() {
    setWordForm(emptyWord);
  }

  function updateWordImageFromFile(file) {
    if (!file || !file.type?.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setWordForm((form) => ({ ...form, image: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  }

  function openCreateSetView() {
    setSetForm({ title: '', description: '', visibility: 'private' });
    setDraftWords([]);
    resetWordForm();
    setActivePreviewWordIndex(0);
    setPreviewRevealed(false);
    setFormError('');
    setMode('create');
  }

  function openSetDetail(setId) {
    setActiveSetId(setId);
    setActivePreviewWordIndex(0);
    setPreviewRevealed(false);
    setFormError('');
    setMode('detail');
  }

  function openEditSetView(set) {
    setActiveSetId(set.id);
    setSetForm({
      title: set.title || '',
      description: set.description || '',
      visibility: set.visibility === 'public' ? 'public' : 'private'
    });
    resetWordForm();
    setActivePreviewWordIndex(0);
    setPreviewRevealed(false);
    setFormError('');
    setMode('edit');
  }

  function backToSetsList() {
    setMode('list');
    setDraftWords([]);
    resetWordForm();
    setPreviewRevealed(false);
    setFormError('');
  }

  function movePreviewWord(direction) {
    if (activeWords.length < 2) return;
    setActivePreviewWordIndex((index) => (index + direction + activeWords.length) % activeWords.length);
    setPreviewRevealed(false);
  }

  async function addWordToActiveSet(event) {
    event.preventDefault();
    if (!canAddWord || submitting) return;

    const draft = normalizeWordDraft(wordForm);

    if (mode === 'create') {
      setDraftWords((words) => [draft, ...words]);
      setActivePreviewWordIndex(0);
      setPreviewRevealed(false);
      resetWordForm();
      return;
    }

    if (!activeSet) return;
    setSubmitting(true);
    setFormError('');
    try {
      await onAddWord(activeSet.id, draft);
      setActivePreviewWordIndex(0);
      setPreviewRevealed(false);
      resetWordForm();
    } catch (error) {
      setFormError(error.message || 'Could not save this word.');
    } finally {
      setSubmitting(false);
    }
  }

  async function saveSetBuilder(event) {
    event.preventDefault();
    if (!canSaveSet || submitting) return;

    if (mode === 'edit') {
      setMode('detail');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const created = await onCreateSet(setForm);
      if (created?.id) {
        setActiveSetId(created.id);
        for (const word of draftWords.toReversed ? draftWords.toReversed() : [...draftWords].reverse()) {
          await onAddWord(created.id, word);
        }
      }
      backToSetsList();
    } catch (error) {
      setFormError(error.message || 'Could not save this set.');
    } finally {
      setSubmitting(false);
    }
  }

  const rootClassName = mode === 'create' || mode === 'edit' ? 'sets-workspace' : 'sets-list-view';

  return (
    <div className="page-enter sets-page">
      <div className="sets-page-head">
        <div>
          <p className="eyebrow" style={{ color: 'var(--tide-600)' }}>{text.eyebrow}</p>
          <h2 className="page-title">
            <span className="title-ic" style={{ background: 'var(--tide-50)', color: 'var(--tide-600)' }}>{folderIcon}</span>
            {text.title}
          </h2>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateSetView}>{text.createSet}</button>
      </div>

      <div id="mySetsGrid" className={rootClassName}>
        {mode === 'list' && (
          customSets.length ? (
            customSets.map((set) => (
              <SetRow
                key={set.id}
                set={set}
                active={activeSet?.id === set.id}
                text={text}
                onOpen={() => openSetDetail(set.id)}
                onEdit={() => openEditSetView(set)}
              />
            ))
          ) : (
            <EmptyCreatedWord title={text.noSetTitle} detail={text.noSetDetail} />
          )
        )}

        {mode === 'detail' && activeSet && (
          <SetDetail
            set={activeSet}
            words={getSetWords(activeSet)}
            text={text}
            onBack={backToSetsList}
            onEdit={() => openEditSetView(activeSet)}
            onOpen={() => openSetDetail(activeSet.id)}
          />
        )}

        {(mode === 'create' || mode === 'edit') && (
          <SetBuilder
            mode={mode}
            text={text}
            setForm={setForm}
            setSetForm={setSetForm}
            wordForm={wordForm}
            setWordForm={setWordForm}
            words={activeWords}
            previewWord={previewWord}
            previewIndex={activePreviewWordIndex}
            previewRevealed={previewRevealed}
            canSaveSet={canSaveSet}
            canAddWord={canAddWord}
            submitting={submitting}
            onBack={backToSetsList}
            onSave={saveSetBuilder}
            onAddWord={addWordToActiveSet}
            onMovePreview={movePreviewWord}
            onRevealPreview={() => setPreviewRevealed((revealed) => !revealed)}
            onPickWordImage={updateWordImageFromFile}
            formError={formError}
          />
        )}
      </div>
    </div>
  );
}

function SetDetail({ set, words, text, onBack, onEdit, onOpen }) {
  return (
    <>
      <div className="sets-subhead">
        <button type="button" className="back-link" onClick={onBack}>{text.back}</button>
        <button type="button" className="btn btn-primary" onClick={onEdit}>{text.addToSet}</button>
      </div>
      <SetRow set={set} active text={text} onOpen={onOpen} onEdit={onEdit} />
      <h3 className="section-title" style={{ marginTop: '24px' }}>{text.currentWords}</h3>
      <div className="created-words">
        {words.length ? words.map((word) => <CreatedWordCard key={word.id || word.word} word={word} />) : <EmptyCreatedWord title={text.noWordsTitle} detail={text.noWordsDetail} />}
      </div>
    </>
  );
}

function SetBuilder({
  mode,
  text,
  setForm,
  setSetForm,
  wordForm,
  setWordForm,
  words,
  previewWord,
  previewIndex,
  previewRevealed,
  canSaveSet,
  canAddWord,
  submitting,
  onBack,
  onSave,
  onAddWord,
  onMovePreview,
  onRevealPreview,
  onPickWordImage,
  formError
}) {
  const isCreate = mode === 'create';
  const title = setForm.title || text.newSet;
  const description = setForm.description || text.newSetDesc;

  return (
    <>
      <div className="sets-stack">
        <button type="button" className="back-link" onClick={onBack}>{text.back}</button>
        {formError && <div className="form-error">{formError}</div>}
        <form className="builder-card" id="createSetCard" onSubmit={onSave}>
          <div className="builder-head">
            <div className="builder-title">
              <span className="mini-icon">{isCreate ? plusIcon : folderIcon}</span>
              <span>{isCreate ? text.createTitle : text.infoTitle}</span>
            </div>
          </div>
          <label className="field-label" htmlFor="setTitleInput">{text.setName}</label>
          <input className="set-input" id="setTitleInput" placeholder={text.setNamePlaceholder} value={setForm.title} onChange={(event) => setSetForm((form) => ({ ...form, title: event.target.value }))} />
          <label className="field-label" htmlFor="setDescInput">{text.description}</label>
          <textarea className="set-textarea" id="setDescInput" placeholder={text.descriptionPlaceholder} value={setForm.description} onChange={(event) => setSetForm((form) => ({ ...form, description: event.target.value }))} />
          <div className="privacy-toggle">
            <button type="button" className={`privacy-option ${setForm.visibility !== 'public' ? 'active' : ''}`} onClick={() => setSetForm((form) => ({ ...form, visibility: 'private' }))}>{lockIcon} {text.private}</button>
            <button type="button" className={`privacy-option ${setForm.visibility === 'public' ? 'active' : ''}`} onClick={() => setSetForm((form) => ({ ...form, visibility: 'public' }))}>{usersIcon} {text.public}</button>
          </div>
          <div className="builder-actions">
            <button type="button" className="btn btn-ghost" onClick={onBack}>{text.cancel}</button>
            <button type="submit" className="btn create-set-btn" disabled={!canSaveSet || submitting}>{text.save}</button>
          </div>
        </form>
      </div>

      <div>
        <div className="active-set-hero">
          <div>
            <h3>{cleanText(title)}</h3>
            <p>{cleanText(description)}</p>
          </div>
          <span className="set-count-badge">{fillTemplate(text.wordCount, { count: words.length })}</span>
        </div>
        <div className="word-builder-grid">
          <form className="builder-card" onSubmit={onAddWord}>
            <div className="builder-title" style={{ marginBottom: '16px' }}>
              <span className="mini-icon">{plusIcon}</span>
              <span>{text.addWord}</span>
            </div>
            <div className="word-form-grid">
              <label><span className="field-label">{text.englishWord}</span><input className="word-input" value={wordForm.word} onChange={(event) => setWordForm((form) => ({ ...form, word: event.target.value }))} placeholder="Revenue" /></label>
              <label><span className="field-label">{text.vietnameseMeaning}</span><input className="word-input" value={wordForm.meaningVi} onChange={(event) => setWordForm((form) => ({ ...form, meaningVi: event.target.value }))} placeholder="Doanh thu" /></label>
              <label><span className="field-label">IPA</span><input className="word-input" value={wordForm.ipa} onChange={(event) => setWordForm((form) => ({ ...form, ipa: event.target.value }))} placeholder="/revenju:/" /></label>
              <label><span className="field-label">{text.partOfSpeech}</span><input className="word-input" value={wordForm.partOfSpeech} onChange={(event) => setWordForm((form) => ({ ...form, partOfSpeech: event.target.value }))} placeholder="noun" /></label>
              <label><span className="field-label">{text.icon}</span><input className="word-input" value={isImageValue(wordForm.image) ? '' : wordForm.image} onChange={(event) => setWordForm((form) => ({ ...form, image: event.target.value }))} placeholder={wordFallbackIcon} /></label>
              <div className="word-image-field">
                <span className="field-label">{text.imageDescription}</span>
                <div className="word-image-picker">
                  <div className="word-image-preview">
                    {isImageValue(wordForm.image) ? <img src={wordForm.image} alt="" /> : <span>{wordFallbackIcon}</span>}
                  </div>
                  <div className="word-image-actions">
                    <label className="btn btn-ghost word-image-button">
                      {isImageValue(wordForm.image) ? text.changeImage : text.chooseImage}
                      <input type="file" accept="image/*" onChange={(event) => onPickWordImage(event.target.files?.[0])} />
                    </label>
                    {isImageValue(wordForm.image) && (
                      <button type="button" className="btn btn-ghost word-image-remove" onClick={() => setWordForm((form) => ({ ...form, image: '' }))}>{text.removeImage}</button>
                    )}
                  </div>
                </div>
              </div>
              <label className="wide"><span className="field-label">{text.example}</span><input className="word-input" value={wordForm.example} onChange={(event) => setWordForm((form) => ({ ...form, example: event.target.value }))} placeholder="The company increased its revenue." /></label>
            </div>
            <button type="submit" className="btn create-set-btn" style={{ marginTop: '18px' }} disabled={!canAddWord || submitting}>{text.addToSet}</button>
          </form>
          <PreviewCard text={text} words={words} word={previewWord} index={previewIndex} revealed={previewRevealed} onMove={onMovePreview} onReveal={onRevealPreview} />
        </div>
        <div className="created-words">
          {words.length ? words.map((word) => <CreatedWordCard key={word.id || word.word} word={word} />) : <EmptyCreatedWord title={text.noWordsTitle} detail={text.noWordsStart} />}
        </div>
      </div>
    </>
  );
}

function PreviewCard({ text, words, word, index, revealed, onMove, onReveal }) {
  return (
    <section className="preview-card">
      <div className="preview-top">
        <span>{words.length ? index + 1 : 1}/{Math.max(words.length, 1)}</span>
        <span>{'\uD83D\uDD0A'} {'\u21BB'}</span>
      </div>
      <div className="preview-stage">
        <div className="preview-emoji">{word ? <WordVisual word={word} /> : wordFallbackIcon}</div>
        {revealed && word ? (
          <span className="preview-answer">
            <b>{cleanText(word.word)}</b>
            <strong>{getWordMeaning(word)}</strong>
            <em>{cleanText(word.example)}</em>
          </span>
        ) : (
          <button type="button" className="preview-reveal" onClick={onReveal}>{text.previewReveal}</button>
        )}
      </div>
      <div className="preview-nav">
        <button type="button" className="preview-arrow" title={text.previous} onClick={() => onMove(-1)} disabled={words.length < 2}>{'\u2039'}</button>
        <button type="button" className="preview-arrow" title={text.next} onClick={() => onMove(1)} disabled={words.length < 2}>{'\u203A'}</button>
      </div>
    </section>
  );
}
