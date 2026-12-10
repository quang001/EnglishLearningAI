import { useEffect, useMemo, useState } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const titleIcon = '\u270F\uFE0F';
const sparkleIcon = '\u2728';
const checkIcon = '\u2705';
const trashIcon = '\uD83D\uDDD1';

const localCopy = {
  vi: {
    history: 'L\u1ECBch s\u1EED luy\u1EC7n vi\u1EBFt',
    createPromptTitle: 'T\u1EA1o \u0111\u1EC1 luy\u1EC7n vi\u1EBFt',
    goalPlaceholder: 'M\u1EE5c \u0111\u00EDch: luy\u1EC7n email, IELTS, nh\u1EADt k\u00FD...',
    requirementPlaceholder: 'Y\u00EAu c\u1EA7u b\u00E0i vi\u1EBFt (c\u00F3 th\u1EC3 b\u1ECF tr\u1ED1ng \u0111\u1EC3 AI t\u1EF1 ra \u0111\u1EC1)',
    aiPrompt: 'AI t\u1EF1 ra \u0111\u1EC1',
    savePrompt: 'L\u01B0u \u0111\u1EC1',
    customMeta: 'custom \u00B7 AI writing',
    customSubmitNote: 'Backend hi\u1EC7n ch\u01B0a c\u00F3 API l\u01B0u/ch\u1EA5m \u0111\u1EC1 writing t\u1EF1 t\u1EA1o. H\u00E3y ch\u1ECDn m\u1ED9t \u0111\u1EC1 t\u1EEB backend \u0111\u1EC3 AI ch\u1EA5m.',
    newPromptName: '\u0110\u1EC1 luy\u1EC7n vi\u1EBFt m\u1EDBi',
    promptTemplate: 'Vi\u1EBFt m\u1ED9t \u0111o\u1EA1n ng\u1EAFn 6-8 c\u00E2u v\u1EC1 "{goal}". H\u00E3y n\u00EAu m\u1EE5c ti\u00EAu, l\u00FD do, m\u1ED9t kh\u00F3 kh\u0103n hi\u1EC7n t\u1EA1i v\u00E0 m\u1ED9t h\u00E0nh \u0111\u1ED9ng c\u1EE5 th\u1EC3 b\u1EA1n s\u1EBD l\u00E0m trong tu\u1EA7n n\u00E0y.',
    deleteHistory: 'X\u00F3a l\u1ECBch s\u1EED',
    words: 'words'
  },
  en: {
    history: 'Writing history',
    createPromptTitle: 'Create writing prompt',
    goalPlaceholder: 'Goal: work email, IELTS, journal...',
    requirementPlaceholder: 'Writing requirement (leave blank for AI suggestion)',
    aiPrompt: 'AI creates prompt',
    savePrompt: 'Save prompt',
    customMeta: 'custom \u00B7 AI writing',
    customSubmitNote: 'The backend does not currently expose an API to save/review custom writing prompts. Choose a backend prompt for AI review.',
    newPromptName: 'New writing prompt',
    promptTemplate: 'Write a short 6-8 sentence paragraph about "{goal}". Include your goal, reason, one current difficulty, and one specific action you will take this week.',
    deleteHistory: 'Delete history',
    words: 'words'
  }
};

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function makePromptMeta(prompt, t) {
  if (!prompt) return '';
  if (prompt.isCustom) return prompt.meta;
  return `${cleanText(prompt.level)} \u00B7 ${t('writing.targetWords', { count: prompt.targetWords || 0 })}`;
}

function makePromptRequirement(goal, text) {
  const cleanGoal = goal.trim() || text.newPromptName;
  return text.promptTemplate.replace('{goal}', cleanGoal);
}

function getPromptId(prompt) {
  return prompt?._id || prompt?.id || '';
}

function getPromptTitleFromSubmission(item) {
  return cleanText(item.prompt?.title || item.band || 'Writing');
}

function getFeedbackSuggestions(submission) {
  const corrections = submission?.feedback?.corrections || [];
  if (corrections.length) {
    return corrections.map((item) => ({
      id: `${item.original}-${item.suggestion}`,
      text: `${cleanText(item.original)} -> ${cleanText(item.suggestion)}`
    }));
  }

  return (submission?.feedback?.nextSteps || []).map((item, index) => ({
    id: `step-${index}`,
    text: cleanText(item)
  }));
}

export function WritingPracticeLivePage() {
  const { language, t } = useSettings();
  const textCopy = localCopy[language] || localCopy.en;
  const [prompts, setPrompts] = useState([]);
  const [customPrompts, setCustomPrompts] = useState([]);
  const [promptId, setPromptId] = useState('');
  const [text, setText] = useState('');
  const [submission, setSubmission] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [promptGoal, setPromptGoal] = useState('');
  const [promptRequirement, setPromptRequirement] = useState('');
  const allPrompts = useMemo(() => [...customPrompts, ...prompts], [customPrompts, prompts]);
  const selectedPrompt = useMemo(() => allPrompts.find((prompt) => getPromptId(prompt) === promptId), [allPrompts, promptId]);
  const wordCount = countWords(text);
  const score = submission?.score || 0;
  const suggestions = getFeedbackSuggestions(submission);

  useEffect(() => {
    async function loadWriting() {
      try {
        const [promptData, submissionData] = await Promise.all([
          apiRequest('/writing/prompts'),
          apiRequest('/writing/submissions')
        ]);
        const nextPrompts = promptData.prompts || [];
        const nextSubmissions = submissionData.submissions || [];
        setPrompts(nextPrompts);
        setPromptId(nextPrompts[0]?._id || '');
        setSubmissions(nextSubmissions);
        setSubmission(nextSubmissions[0] || null);
        if (nextSubmissions[0]?.text) {
          setText(nextSubmissions[0].text);
          if (nextSubmissions[0]?.prompt?._id) setPromptId(nextSubmissions[0].prompt._id);
        }
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadWriting();
  }, []);

  async function submitWriting() {
    if (!selectedPrompt || selectedPrompt.isCustom) {
      setError(textCopy.customSubmitNote);
      return;
    }

    if (!promptId || !text.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/writing/submissions', {
        method: 'POST',
        body: JSON.stringify({ promptId, text })
      });
      setSubmission(result.submission);
      setSubmissions((current) => [result.submission, ...current.filter((item) => item._id !== result.submission._id)]);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSubmission(submissionId) {
    await apiRequest(`/writing/submissions/${submissionId}`, { method: 'DELETE' });
    const nextSubmissions = submissions.filter((item) => item._id !== submissionId);
    setSubmissions(nextSubmissions);
    if (submission?._id === submissionId) {
      setSubmission(nextSubmissions[0] || null);
      setText(nextSubmissions[0]?.text || '');
      if (nextSubmissions[0]?.prompt?._id) setPromptId(nextSubmissions[0].prompt._id);
    }
  }

  function openSubmission(item) {
    setSubmission(item);
    setText(item.text || '');
    if (item.prompt?._id) setPromptId(item.prompt._id);
  }

  function fillAiWritingPrompt() {
    setPromptRequirement(makePromptRequirement(promptGoal, textCopy));
  }

  function saveWritingPrompt() {
    const title = promptGoal.trim() || textCopy.newPromptName;
    const requirement = promptRequirement.trim() || makePromptRequirement(title, textCopy);
    const prompt = {
      _id: `custom-${Date.now()}`,
      title,
      description: requirement,
      meta: textCopy.customMeta,
      isCustom: true
    };
    setCustomPrompts((current) => [prompt, ...current]);
    setPromptId(prompt._id);
    setPromptGoal('');
    setPromptRequirement('');
    setPromptModalOpen(false);
  }

  return (
    <div className="page-enter writing-page">
      <p className="eyebrow" style={{ color: 'var(--violet-600)' }}>{t('writing.eyebrow')}</p>
      <h2 className="page-title">
        <span className="title-ic" style={{ background: 'var(--violet-50)', color: 'var(--violet-600)' }}>{titleIcon}</span>
        {t('writing.title')}
      </h2>

      {error && <div className="form-error">{error}</div>}

      <div className="writing-layout" id="writingGridWrap">
        <section className="writing-editor-card">
          <div className="writing-tabs" id="writingPrompts">
            {allPrompts.map((prompt) => {
              const id = getPromptId(prompt);
              return (
                <button key={id} type="button" onClick={() => setPromptId(id)} className={`tab-btn ${promptId === id ? 'active' : ''}`}>
                  {cleanText(prompt.title)}
                </button>
              );
            })}
            <button type="button" className="writing-add-prompt" title={textCopy.createPromptTitle} onClick={() => setPromptModalOpen(true)}>+</button>
          </div>

          {selectedPrompt && (
            <div className="writing-prompt-card" id="writingPromptCard">
              <b id="writingPromptMeta">{makePromptMeta(selectedPrompt, t)}</b>
              <p id="writingPromptText">{cleanText(selectedPrompt.description)}</p>
            </div>
          )}

          <textarea className="writing-box writing-editor" id="writingText" value={text} onChange={(event) => setText(event.target.value)} />

          <div className="writing-submit-row">
            <button type="button" className="btn btn-violet" onClick={submitWriting} disabled={loading || !text.trim()}>
              {sparkleIcon} {loading ? t('writing.submitting') : t('writing.submit')}
            </button>
            <span id="writingWordCount">{t('writing.words', { count: wordCount })}</span>
          </div>
        </section>

        <aside className="writing-side">
          <section className="writing-side-card">
            <h3>{textCopy.history}</h3>
            <div className="writing-history-list" id="writingHistoryList">
              {submissions.map((item) => (
                <article key={item._id} className={`writing-history-item ${submission?._id === item._id ? 'active' : ''}`}>
                  <button type="button" className="writing-history-main" onClick={() => openSubmission(item)}>
                    <b>{getPromptTitleFromSubmission(item)}</b>
                    <span>{item.score || 0} pts {'\u00B7'} {item.wordCount || 0} {textCopy.words}</span>
                  </button>
                  <button type="button" title={textCopy.deleteHistory} onClick={() => deleteSubmission(item._id)} aria-label={t('common.delete')}>
                    {trashIcon}
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="writing-side-card">
            <h3>{t('writing.draftScore')}</h3>
            <p className="writing-score" id="writingScore">{score}</p>
            <p className="writing-level" id="writingLevel">{cleanText(submission?.band || '')} {'\u00B7'} {t('writing.words', { count: wordCount })}</p>
          </section>

          <section className="writing-side-card">
            <h3>{t('writing.suggestions')}</h3>
            <p className="writing-feedback">{cleanText(submission?.feedback?.summaryVi) || t('writing.fallback')}</p>
            {suggestions.map((item) => (
              <div key={item.id} className="suggestion writing-suggestion">
                {checkIcon} {item.text}
              </div>
            ))}
          </section>
        </aside>
      </div>

      {promptModalOpen && (
        <div className="modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) setPromptModalOpen(false); }}>
          <div className="modal-box">
            <h3>{textCopy.createPromptTitle}</h3>
            <input value={promptGoal} onChange={(event) => setPromptGoal(event.target.value)} placeholder={textCopy.goalPlaceholder} />
            <textarea value={promptRequirement} onChange={(event) => setPromptRequirement(event.target.value)} rows="4" placeholder={textCopy.requirementPlaceholder} />
            <div className="writing-modal-actions">
              <button type="button" className="btn btn-ghost" onClick={fillAiWritingPrompt}>{textCopy.aiPrompt}</button>
              <button type="button" className="btn btn-violet" onClick={saveWritingPrompt}>{textCopy.savePrompt}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
