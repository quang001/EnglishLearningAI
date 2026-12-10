import { Mic, Send, Square, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { speakMany, speakText, stopSpeaking } from '../../services/speechService.js';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const starters = [
  'Can you help me introduce myself?',
  'Ask me questions about my job.',
  'Correct my pronunciation gently.'
];

const emptyForm = {
  title: '',
  purpose: ''
};

const copy = {
  vi: {
    title: 'H\u1ed9i tho\u1ea1i AI',
    history: 'L\u1ecaCH S\u1eec H\u1ed8I THO\u1ea0I',
    create: '+ T\u1ea1o cu\u1ed9c h\u1ed9i tho\u1ea1i m\u1edbi',
    empty: 'Ch\u01b0a c\u00f3 l\u1ecbch s\u1eed h\u1ed9i tho\u1ea1i n\u00e0o.',
    back: '\u2190 L\u1ecbch s\u1eed h\u1ed9i tho\u1ea1i',
    replayAll: '\uD83C\uDFA7 Nghe l\u1ea1i to\u00e0n b\u1ed9 h\u1ed9i tho\u1ea1i',
    suggestions: '\u2728 G\u1ee3i \u00fd ph\u1ea3n x\u1ea1',
    quickScore: 'Ch\u1ea5m nhanh',
    inputPlaceholder: 'Nh\u1eadp c\u00e2u tr\u1ea3 l\u1eddi ti\u1ebfng Anh...',
    listening: '\u0110ang nghe microphone...',
    modalTitle: 'T\u1ea1o cu\u1ed9c h\u1ed9i tho\u1ea1i m\u1edbi',
    namePlaceholder: 'T\u00ean h\u1ed9i tho\u1ea1i: Ph\u1ecfng v\u1ea5n th\u1eed, Du l\u1ecbch...',
    purposePlaceholder: 'M\u1ee5c \u0111\u00edch h\u1ed9i tho\u1ea1i (c\u00f3 th\u1ec3 b\u1ecf tr\u1ed1ng \u0111\u1ec3 AI g\u1ee3i \u00fd)',
    suggest: 'AI g\u1ee3i \u00fd m\u1ee5c \u0111\u00edch',
    submit: 'T\u1ea1o h\u1ed9i tho\u1ea1i',
    newTitle: 'Cu\u1ed9c h\u1ed9i tho\u1ea1i m\u1edbi',
    justCreated: 'AI Tutor \u00b7 V\u1eeba t\u1ea1o',
    defaultPurpose: (name) => `Luy\u1ec7n ph\u1ea3n x\u1ea1 t\u1ef1 nhi\u00ean cho "${name}", c\u00f3 s\u1eeda l\u1ed7i nh\u1eb9 v\u00e0 g\u1ee3i \u00fd di\u1ec5n \u0111\u1ea1t.`,
    purposeSuggestion: (name) => `Luy\u1ec7n ph\u1ea3n x\u1ea1 t\u1ef1 nhi\u00ean cho "${name}", g\u1ed3m c\u00e2u h\u1ecfi m\u1edf, s\u1eeda l\u1ed7i nh\u1eb9 v\u00e0 g\u1ee3i \u00fd c\u00e2u tr\u1ea3 l\u1eddi ng\u1eafn.`,
    messages: 'tin nh\u1eafn',
    listenAgain: 'Nghe l\u1ea1i',
    stop: 'D\u1eebng',
    send: 'G\u1eedi',
    micOn: 'B\u1eadt microphone',
    micOff: 'T\u1eaft microphone',
    delete: 'X\u00f3a h\u1ed9i tho\u1ea1i'
  },
  en: {
    title: 'AI Conversation',
    history: 'CONVERSATION HISTORY',
    create: '+ Create new conversation',
    empty: 'No conversation history yet.',
    back: '\u2190 Conversation history',
    replayAll: '\uD83C\uDFA7 Replay the whole conversation',
    suggestions: '\u2728 Response prompts',
    quickScore: 'Quick score',
    inputPlaceholder: 'Type your English reply...',
    listening: 'Listening to microphone...',
    modalTitle: 'Create new conversation',
    namePlaceholder: 'Conversation name: Mock interview, Travel...',
    purposePlaceholder: 'Conversation purpose (leave blank and AI can suggest)',
    suggest: 'AI suggest purpose',
    submit: 'Create conversation',
    newTitle: 'New conversation',
    justCreated: 'AI Tutor \u00b7 Just created',
    defaultPurpose: (name) => `Practice natural reflexes for "${name}", with gentle corrections and expression suggestions.`,
    purposeSuggestion: (name) => `Practice natural reflexes for "${name}", including open questions, gentle correction, and short answer prompts.`,
    messages: 'messages',
    listenAgain: 'Listen again',
    stop: 'Stop',
    send: 'Send',
    micOn: 'Turn microphone on',
    micOff: 'Turn microphone off',
    delete: 'Delete conversation'
  }
};

function getCopy(language) {
  return language === 'en' ? copy.en : copy.vi;
}

function clampMetric(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.min(100, Math.round(numeric)));
}

function initial(value) {
  return cleanText(value || 'AI').charAt(0).toUpperCase() || 'A';
}

function formatDate(value, language) {
  if (!value) return '';
  try {
    return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'vi-VN', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  } catch {
    return '';
  }
}

function sessionTag(session, language, text) {
  const name = cleanText(session?.persona?.name || 'AI Tutor');
  const date = formatDate(session?.updatedAt || session?.createdAt, language);
  if (date) return `${name} \u00b7 ${date}`;
  return name || text.justCreated;
}

export function AiConversationSpeechPage() {
  const { language, t } = useSettings();
  const text = getCopy(language);
  const chatWindowRef = useRef(null);
  const [viewMode, setViewMode] = useState('list');
  const [session, setSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speakingKey, setSpeakingKey] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { listening, speechError, toggle, stop } = useSpeechRecognition({ language, onResult: setInput });

  const activeMetrics = useMemo(
    () => [
      { key: 'pronunciation', label: t('common.pronunciation'), value: clampMetric(session?.metrics?.pronunciation), className: '' },
      { key: 'grammar', label: t('common.grammar'), value: clampMetric(session?.metrics?.grammar), className: 'grammar' },
      { key: 'fluency', label: t('common.fluency'), value: clampMetric(session?.metrics?.fluency), className: 'fluency' }
    ],
    [session?.metrics?.fluency, session?.metrics?.grammar, session?.metrics?.pronunciation, t]
  );

  async function loadSessions() {
    const data = await apiRequest('/conversations/sessions');
    const nextSessions = data.sessions || [];
    setSessions(nextSessions);
    return nextSessions;
  }

  useEffect(() => {
    async function init() {
      try {
        await loadSessions();
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    init();
  }, []);

  useEffect(() => {
    if (viewMode !== 'chat' || !chatWindowRef.current) return;
    chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
  }, [session?.messages?.length, viewMode]);

  function playText(textValue, key = '') {
    speakText(textValue, {
      onStart: () => {
        setSpeaking(true);
        setSpeakingKey(key);
      },
      onEnd: () => {
        setSpeaking(false);
        setSpeakingKey('');
      }
    });
  }

  function stopAudio() {
    stopSpeaking();
    setSpeaking(false);
    setSpeakingKey('');
  }

  function openSession(item) {
    setSession(item);
    setViewMode('chat');
    setInput('');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function backToList() {
    setViewMode('list');
    stopAudio();
  }

  function openCreateModal() {
    setForm(emptyForm);
    setModalOpen(true);
  }

  function suggestPurpose() {
    const name = form.title.trim() || (language === 'en' ? 'new conversation' : 'cu\u1ed9c h\u1ed9i tho\u1ea1i m\u1edbi');
    setForm((current) => ({ ...current, purpose: text.purposeSuggestion(name) }));
  }

  async function createSession(event) {
    event?.preventDefault();
    const title = form.title.trim() || text.newTitle;
    const purpose = form.purpose.trim() || text.defaultPurpose(title);

    setLoading(true);
    setError('');
    try {
      const created = await apiRequest('/conversations/sessions', {
        method: 'POST',
        body: JSON.stringify({
          title,
          purpose
        })
      });
      setSession(created.session);
      setSessions((current) => [created.session, ...current.filter((item) => item._id !== created.session._id)]);
      setModalOpen(false);
      setViewMode('chat');
    } catch (createError) {
      setError(createError.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage() {
    if (!input.trim() || !session?._id) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/conversations/sessions/${session._id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: input.trim() })
      });
      setSession(result.session);
      setSessions((current) => current.map((item) => (item._id === result.session._id ? result.session : item)));
      const lastAi = [...(result.session.messages || [])].reverse().find((message) => message.role === 'ai');
      if (lastAi?.text) playText(lastAi.text, `latest-${result.session._id}`);
      setInput('');
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSession(sessionId) {
    try {
      await apiRequest(`/conversations/sessions/${sessionId}`, { method: 'DELETE' });
      const nextSessions = sessions.filter((item) => item._id !== sessionId);
      setSessions(nextSessions);
      if (session?._id === sessionId) {
        setSession(null);
        setViewMode('list');
      }
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  function replayAll() {
    if (speaking) {
      stopAudio();
      return;
    }
    speakMany(session?.messages || [], {
      onStart: () => {
        setSpeaking(true);
        setSpeakingKey('all');
      },
      onEnd: () => {
        setSpeaking(false);
        setSpeakingKey('');
      }
    });
  }

  function renderHistory() {
    return (
      <>
        <div className="convo-toolbar">
          <p>{text.history}</p>
          <button type="button" className="btn btn-violet" onClick={openCreateModal}>
            {text.create}
          </button>
        </div>
        <div className="convo-list">
          {sessions.length === 0 && <div className="convo-empty">{text.empty}</div>}
          {sessions.map((item) => {
            const stats = [
              { label: t('common.pronunciation'), value: clampMetric(item.metrics?.pronunciation), className: '' },
              { label: t('common.grammar'), value: clampMetric(item.metrics?.grammar), className: 'grammar' },
              { label: t('common.fluency'), value: clampMetric(item.metrics?.fluency), className: 'fluency' }
            ];

            return (
              <article key={item._id} className="convo-history-card interactive-card" onClick={() => openSession(item)}>
                <div className="convo-history-head">
                  <div className="convo-history-main">
                    <span className="convo-avatar">{initial(item.persona?.name || item.title)}</span>
                    <div>
                      <h3>{cleanText(item.title)}</h3>
                      <p>
                        {sessionTag(item, language, text)}
                        {item.messages?.length ? ` \u00b7 ${item.messages.length} ${text.messages}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="convo-card-actions">
                    <span className="convo-status">{cleanText(item.status || 'active')}</span>
                    <button
                      type="button"
                      className="convo-delete"
                      title={text.delete}
                      onClick={(event) => {
                        event.stopPropagation();
                        deleteSession(item._id);
                      }}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="convo-stat-grid">
                  {stats.map((stat) => (
                    <div key={stat.label} className={`convo-stat ${stat.className}`}>
                      <span>{stat.label}</span>
                      <b>{stat.value}%</b>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </>
    );
  }

  function renderChat() {
    if (!session) return renderHistory();

    return (
      <>
        <div className="convo-chat-head">
          <div>
            <button type="button" className="convo-back" onClick={backToList}>
              {text.back}
            </button>
            <h3>{cleanText(session.title)}</h3>
            <p>{sessionTag(session, language, text)}</p>
          </div>
          <button type="button" className="btn convo-replay-all" onClick={replayAll}>
            {speakingKey === 'all' ? text.stop : text.replayAll}
          </button>
        </div>

        <div className="convo-grid-wrap" id="convoGridWrap">
          <div className="glass-panel convo-panel">
            <div className="chat-window" id="chatWindow" ref={chatWindowRef}>
              {(session.messages || []).map((message, index) => {
                const key = `${message.role}-${index}`;
                const isCurrentAudio = speaking && speakingKey === key;
                return (
                  <div key={key} className={`bubble ${message.role === 'user' ? 'me' : 'ai'}`}>
                    <div className="bubble-row">
                      <div className="bubble-text">
                        {cleanText(message.text)}
                        {message.feedbackVi && <small>{cleanText(message.feedbackVi)}</small>}
                      </div>
                      <button
                        type="button"
                        className="convo-listen-btn"
                        title={isCurrentAudio ? text.stop : text.listenAgain}
                        onClick={() => (isCurrentAudio ? stopAudio() : playText(message.text, key))}
                      >
                        {isCurrentAudio ? <Square size={13} aria-hidden="true" /> : <Volume2 size={13} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="convo-input-row">
              <input
                id="chatInput"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') sendMessage();
                }}
                placeholder={listening ? text.listening : text.inputPlaceholder}
              />
              <button
                type="button"
                className={`convo-mic-btn ${listening ? 'recording' : ''}`}
                title={listening ? text.micOff : text.micOn}
                onClick={listening ? stop : toggle}
              >
                {listening ? <Square size={17} aria-hidden="true" /> : <Mic size={17} aria-hidden="true" />}
              </button>
              <button type="button" className="btn btn-primary convo-send-btn" onClick={sendMessage} disabled={loading} title={text.send}>
                <Send size={17} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="convo-side-stack">
            <div className="glass-panel convo-panel">
              <h3 className="section-title">{text.suggestions}</h3>
              <div className="convo-suggestions">
                {starters.map((starter) => (
                  <button key={starter} type="button" className="btn btn-ghost" onClick={() => setInput(starter)}>
                    {starter}
                  </button>
                ))}
              </div>
            </div>
            <div className="glass-panel convo-panel">
              <h3 className="section-title">{text.quickScore}</h3>
              <div id="scoreBars">
                {activeMetrics.map((metric) => (
                  <div key={metric.key} className="score-row">
                    <div className="score-row-head">
                      <span>{metric.label}</span>
                      <span>{metric.value}%</span>
                    </div>
                    <div className="score-bar-track">
                      <div className="score-bar-fill" style={{ width: `${metric.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="page-enter conversation-page">
      <p className="eyebrow conversation-eyebrow">AI CONVERSATION</p>
      <h2 className="page-title">
        <span className="title-ic conversation-title-icon" aria-hidden="true">
          {'\uD83E\uDD16'}
        </span>
        {text.title}
      </h2>

      {(error || speechError) && <div className="form-error">{error || speechError}</div>}

      <div id="conversationRoot">{viewMode === 'chat' ? renderChat() : renderHistory()}</div>

      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <form className="modal-box convo-modal" onSubmit={createSession}>
            <h3>{text.modalTitle}</h3>
            <input
              id="newConvoName"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder={text.namePlaceholder}
            />
            <textarea
              id="newConvoPurpose"
              rows={4}
              value={form.purpose}
              onChange={(event) => setForm((current) => ({ ...current, purpose: event.target.value }))}
              placeholder={text.purposePlaceholder}
            />
            <div className="writing-modal-actions">
              <button type="button" className="btn btn-ghost" onClick={suggestPurpose}>
                {text.suggest}
              </button>
              <button type="submit" className="btn btn-violet" disabled={loading}>
                {loading ? t('common.loading') : text.submit}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
