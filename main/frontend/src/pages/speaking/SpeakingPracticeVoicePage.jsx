import { Mic, Send, Square, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSettings } from '../../features/settings/SettingsContext.jsx';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { speakText, stopSpeaking } from '../../services/speechService.js';
import { apiRequest } from '../../utils/api.js';
import { cleanText } from '../../utils/text.js';

const avatarIcons = {
  teacher: '\uD83D\uDC69\u200D\uD83C\uDFEB',
  consultant: '\uD83E\uDDD1\u200D\uD83D\uDCBC',
  agent: '\uD83D\uDC6E',
  coach: '\uD83E\uDDD1\u200D\uD83C\uDF93',
  friend: '\uD83D\uDE0A',
  interviewer: '\uD83E\uDDD1\u200D\uD83D\uDCBC'
};

const copy = {
  vi: {
    setup: 'Thi\u1ebft l\u1eadp',
    session: 'Phi\u00ean hi\u1ec7n t\u1ea1i',
    history: 'L\u1ecbch s\u1eed',
    subtitle: 'Ch\u1ecdn ch\u1ee7 \u0111\u1ec1, ch\u1ecdn b\u1ea1n \u0111\u1ed3ng h\u00e0nh v\u00e0 b\u1eaft \u0111\u1ea7u tr\u00f2 chuy\u1ec7n ti\u1ebfng Anh theo ng\u1eef c\u1ea3nh th\u1eadt.',
    companionTitle: 'Thi\u1ebft l\u1eadp nh\u00e2n v\u1eadt \u0111\u1ed3ng h\u00e0nh',
    companionName: 'T\u00caN NH\u00c2N V\u1eacT AI',
    todaySession: 'BU\u1ed4I LUY\u1ec6N H\u00d4M NAY',
    voiceTitle: 'Ch\u1ecdn gi\u1ecdng \u0111\u1ecdc & qu\u1ed1c gia',
    start: 'B\u1eaft \u0111\u1ea7u luy\u1ec7n n\u00f3i',
    loadingStart: '\u0110ang t\u1ea1o bu\u1ed5i luy\u1ec7n...',
    ai: 'AI',
    voice: 'Gi\u1ecdng',
    addPrompt: 'T\u1ea1o \u0111\u1ec1 luy\u1ec7n n\u00f3i',
    emptyScenarios: 'Ch\u01b0a c\u00f3 ch\u1ee7 \u0111\u1ec1 n\u00f3i t\u1eeb backend.',
    noScenario: 'Vui l\u00f2ng ch\u1ecdn m\u1ed9t ch\u1ee7 \u0111\u1ec1 n\u00f3i t\u1eeb backend.',
    unsupportedPrompt: 'Backend hi\u1ec7n ch\u01b0a c\u00f3 API t\u1ea1o speaking scenario. Vui l\u00f2ng ch\u1ecdn ch\u1ee7 \u0111\u1ec1 c\u00f3 s\u1eb5n t\u1eeb backend.',
    promptTitle: 'T\u1ea1o \u0111\u1ec1 luy\u1ec7n n\u00f3i',
    promptName: 'T\u00ean \u0111\u1ec1',
    promptSituation: 'T\u00ecnh hu\u1ed1ng',
    cancel: 'H\u1ee7y',
    save: 'L\u01b0u',
    noSessionTitle: 'Ch\u01b0a c\u00f3 phi\u00ean luy\u1ec7n',
    noSessionText: 'H\u00e3y quay l\u1ea1i tab Thi\u1ebft l\u1eadp v\u00e0 b\u1eaft \u0111\u1ea7u m\u1ed9t bu\u1ed5i luy\u1ec7n n\u00f3i.',
    backSetup: 'Quay l\u1ea1i thi\u1ebft l\u1eadp',
    suggestions: 'G\u1ee3i \u00fd tr\u1ea3 l\u1eddi',
    noSuggestions: 'Scenario n\u00e0y ch\u01b0a c\u00f3 g\u1ee3i \u00fd t\u1eeb backend.',
    quickScore: '\u0110i\u1ec3m nhanh',
    pronunciation: 'Ph\u00e1t \u00e2m',
    grammar: 'Ng\u1eef ph\u00e1p',
    fluency: '\u0110\u1ed9 tr\u00f4i ch\u1ea3y',
    confidence: 'T\u1ef1 tin',
    messages: 'tin nh\u1eafn',
    open: 'M\u1edf',
    delete: 'X\u00f3a',
    noHistory: 'Ch\u01b0a c\u00f3 l\u1ecbch s\u1eed luy\u1ec7n n\u00f3i.',
    inputPlaceholder: 'Nh\u1eadp ho\u1eb7c n\u00f3i c\u00e2u tr\u1ea3 l\u1eddi...',
    listening: '\u0110ang nghe...',
    listenAgain: 'Nghe l\u1ea1i',
    stop: 'D\u1eebng',
    level: {
      beginner: 'C\u01a1 b\u1ea3n',
      intermediate: 'Trung c\u1ea5p',
      advanced: 'N\u00e2ng cao'
    }
  },
  en: {
    setup: 'Setup',
    session: 'Current session',
    history: 'History',
    subtitle: 'Choose a topic, choose an AI companion, and start a real-context English conversation.',
    companionTitle: 'Set up your AI companion',
    companionName: 'AI COMPANION NAME',
    todaySession: 'TODAY SESSION',
    voiceTitle: 'Choose voice & country',
    start: 'Start speaking practice',
    loadingStart: 'Creating session...',
    ai: 'AI',
    voice: 'Voice',
    addPrompt: 'Create speaking prompt',
    emptyScenarios: 'No speaking topics are available from the backend yet.',
    noScenario: 'Please choose a speaking topic from the backend.',
    unsupportedPrompt: 'The backend does not currently expose an API for creating speaking scenarios. Please choose an existing backend topic.',
    promptTitle: 'Create speaking prompt',
    promptName: 'Prompt title',
    promptSituation: 'Situation',
    cancel: 'Cancel',
    save: 'Save',
    noSessionTitle: 'No active session',
    noSessionText: 'Go back to Setup and start a speaking practice session.',
    backSetup: 'Back to setup',
    suggestions: 'Reply suggestions',
    noSuggestions: 'This scenario has no backend suggestions yet.',
    quickScore: 'Quick score',
    pronunciation: 'Pronunciation',
    grammar: 'Grammar',
    fluency: 'Fluency',
    confidence: 'Confidence',
    messages: 'messages',
    open: 'Open',
    delete: 'Delete',
    noHistory: 'No speaking history yet.',
    inputPlaceholder: 'Type or speak your answer...',
    listening: 'Listening...',
    listenAgain: 'Listen again',
    stop: 'Stop',
    level: {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced'
    }
  }
};

function getCopy(language) {
  return language === 'en' ? copy.en : copy.vi;
}

function getVoiceKey(tutor = {}) {
  return [tutor.voiceId, tutor.name, tutor.accent, tutor.gender].filter(Boolean).join('-').toLowerCase();
}

function getAvatarIcon(avatar) {
  return avatarIcons[String(avatar || '').toLowerCase()] || '\uD83E\uDDD1\u200D\uD83C\uDF93';
}

function getGenderMark(gender) {
  if (gender === 'male') return '\u2642';
  if (gender === 'female') return '\u2640';
  return '\u25cf';
}

function clampMetric(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.min(100, Math.round(numeric)));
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

function getScenarioIdFromSession(item) {
  return typeof item?.scenario === 'object' ? item.scenario?._id : item?.scenario;
}

function getScenarioTitle(item) {
  return cleanText(item?.scenario?.title || item?.title || item?.tutorSnapshot?.name || '');
}

function getScenarioLevelLabel(level, text) {
  return text.level[level] || cleanText(level || '');
}

export function SpeakingPracticeVoicePage() {
  const { language, t } = useSettings();
  const text = getCopy(language);
  const [scenarios, setScenarios] = useState([]);
  const [scenarioId, setScenarioId] = useState('');
  const [session, setSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [selectedAvatar, setSelectedAvatar] = useState('');
  const [selectedVoiceId, setSelectedVoiceId] = useState('');
  const [companionName, setCompanionName] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('setup');
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptDraft, setPromptDraft] = useState({ title: '', situation: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speakingKey, setSpeakingKey] = useState('');

  const selectedScenario = useMemo(() => scenarios.find((scenario) => scenario._id === scenarioId), [scenarioId, scenarios]);

  const voiceOptions = useMemo(() => {
    const options = new Map();
    scenarios.forEach((scenario) => {
      const tutor = scenario.tutor || {};
      const key = getVoiceKey(tutor);
      if (!key) return;
      options.set(key, {
        key,
        name: cleanText(tutor.name || ''),
        voiceId: tutor.voiceId || '',
        accent: cleanText(tutor.accent || ''),
        gender: tutor.gender || ''
      });
    });
    return Array.from(options.values());
  }, [scenarios]);

  const avatarOptions = useMemo(() => {
    const options = new Map();
    scenarios.forEach((scenario) => {
      const avatar = scenario.tutor?.avatar;
      if (!avatar) return;
      options.set(avatar, {
        avatar,
        icon: getAvatarIcon(avatar),
        label: cleanText(scenario.tutor?.name || avatar)
      });
    });
    return Array.from(options.values());
  }, [scenarios]);

  const selectedVoice = useMemo(() => {
    return voiceOptions.find((voice) => voice.key === selectedVoiceId) || voiceOptions[0] || null;
  }, [selectedVoiceId, voiceOptions]);

  const suggestions = useMemo(() => {
    const source = session?.scenario || selectedScenario || {};
    return [...(source.goals || []), ...(source.suggestedVocabulary || [])].filter(Boolean).slice(0, 6);
  }, [selectedScenario, session]);

  const metrics = session?.metrics || {};
  const metricCards = [
    { key: 'pronunciation', label: text.pronunciation, value: clampMetric(metrics.pronunciation), className: '' },
    { key: 'grammar', label: text.grammar, value: clampMetric(metrics.grammar), className: '' },
    { key: 'fluency', label: text.fluency, value: clampMetric(metrics.fluency), className: 'fluency' },
    { key: 'confidence', label: text.confidence, value: clampMetric(metrics.confidence), className: 'confidence' }
  ];

  const { listening, speechError, toggle, stop } = useSpeechRecognition({
    language,
    onResult: (transcript) => setMessage(transcript)
  });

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

  function selectScenario(scenario) {
    setScenarioId(scenario._id);
    if (scenario.tutor?.avatar) setSelectedAvatar(scenario.tutor.avatar);
    const nextVoice = getVoiceKey(scenario.tutor || {});
    if (nextVoice) setSelectedVoiceId(nextVoice);
    if (!companionName.trim() && scenario.tutor?.name) {
      setCompanionName(cleanText(scenario.tutor.name));
    }
  }

  useEffect(() => {
    async function loadSpeaking() {
      try {
        const [scenarioData, sessionData] = await Promise.all([
          apiRequest('/speaking/scenarios'),
          apiRequest('/speaking/sessions')
        ]);
        const nextScenarios = scenarioData.scenarios || [];
        const firstScenario = nextScenarios[0] || null;
        setScenarios(nextScenarios);
        setScenarioId(firstScenario?._id || '');
        setSelectedAvatar(firstScenario?.tutor?.avatar || '');
        setSelectedVoiceId(getVoiceKey(firstScenario?.tutor || {}));
        setCompanionName(cleanText(firstScenario?.tutor?.name || ''));
        setSessions(sessionData.sessions || []);
        setSession(sessionData.sessions?.[0] || null);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadSpeaking();
  }, []);

  async function startSession() {
    if (!scenarioId) {
      setError(text.noScenario);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/speaking/sessions', {
        method: 'POST',
        body: JSON.stringify({
          scenarioId,
          tutor: {
            avatar: selectedAvatar || selectedScenario?.tutor?.avatar || '',
            name: companionName.trim() || selectedVoice?.name || selectedScenario?.tutor?.name || '',
            voiceId: selectedVoice?.voiceId || selectedScenario?.tutor?.voiceId || '',
            accent: selectedVoice?.accent || selectedScenario?.tutor?.accent || '',
            gender: selectedVoice?.gender || selectedScenario?.tutor?.gender || ''
          }
        })
      });
      setSession(result.session);
      setSessions((current) => [result.session, ...current.filter((item) => item._id !== result.session._id)]);
      setActiveTab('session');
    } catch (startError) {
      setError(startError.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage() {
    if (!session?._id) {
      await startSession();
      return;
    }

    if (!message.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/speaking/sessions/${session._id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: message.trim() })
      });
      setSession(result.session);
      setSessions((current) => current.map((item) => (item._id === result.session._id ? result.session : item)));
      const lastAi = [...(result.session.messages || [])].reverse().find((item) => item.role === 'ai');
      if (lastAi?.text) playText(lastAi.text, `latest-${result.session._id}`);
      setMessage('');
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSession(sessionId) {
    try {
      await apiRequest(`/speaking/sessions/${sessionId}`, { method: 'DELETE' });
      const nextSessions = sessions.filter((item) => item._id !== sessionId);
      setSessions(nextSessions);
      if (session?._id === sessionId) {
        setSession(nextSessions[0] || null);
      }
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  function openHistorySession(item) {
    setSession(item);
    const nextScenarioId = getScenarioIdFromSession(item);
    if (nextScenarioId) setScenarioId(nextScenarioId);
    setActiveTab('session');
  }

  function handlePromptSave() {
    setPromptOpen(false);
    setError(text.unsupportedPrompt);
  }

  function renderSetupPane() {
    return (
      <div id="speakSetupPane">
        <div className="topic-grid speaking-topic-grid" id="speakingTopics">
          {scenarios.map((scenario) => {
            const phrases = [...(scenario.goals || []), ...(scenario.suggestedVocabulary || [])].filter(Boolean).slice(0, 3);
            return (
              <button
                key={scenario._id}
                type="button"
                onClick={() => selectScenario(scenario)}
                className={`situation-card interactive-card ${scenarioId === scenario._id ? 'active' : ''}`}
              >
                <div className="situation-card-head">
                  <span className="situation-icon" aria-hidden="true">
                    {cleanText(scenario.topic?.icon || '') || getAvatarIcon(scenario.tutor?.avatar)}
                  </span>
                  <span className="speak-level-pill">{getScenarioLevelLabel(scenario.level, text)}</span>
                </div>
                <b>{cleanText(scenario.title)}</b>
                <p>{cleanText(scenario.description || scenario.situation)}</p>
                {phrases.length > 0 && (
                  <div className="phrase-row">
                    {phrases.map((phrase) => (
                      <span key={phrase} className="phrase-chip">
                        {cleanText(phrase)}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
          <button type="button" className="speak-add-card interactive-card" onClick={() => setPromptOpen(true)}>
            <span aria-hidden="true">+</span>
            {text.addPrompt}
          </button>
        </div>

        {scenarios.length === 0 && <div className="form-error">{text.emptyScenarios}</div>}

        <div className="speaking-setup-grid" id="speakingGridWrap">
          <div className="glass-panel speaking-config-panel">
            <h3 className="section-title speaking-section-title">{text.companionTitle}</h3>
            <div className="speaking-avatar-row" id="avatarPicker">
              {avatarOptions.map((avatar) => (
                <button
                  key={avatar.avatar}
                  type="button"
                  title={avatar.label}
                  onClick={() => setSelectedAvatar(avatar.avatar)}
                  className={`avatar-pick ${selectedAvatar === avatar.avatar ? 'active' : ''}`}
                >
                  {avatar.icon}
                </button>
              ))}
            </div>
            <p className="speaking-field-label">{text.companionName}</p>
            <input
              id="companionName"
              value={companionName}
              onChange={(event) => setCompanionName(event.target.value)}
              className="speaking-name-input"
            />
            <div className="glass-panel speaking-summary-card">
              <p>{text.todaySession}</p>
              <strong id="sessionTopicLabel">{cleanText(selectedScenario?.title || '')}</strong>
              <span>
                {text.ai}: <b id="sessionCompanion">{companionName || selectedVoice?.name || cleanText(selectedScenario?.tutor?.name || '')}</b> {'\u00b7'} {text.voice}{' '}
                <b id="sessionVoice">{selectedVoice?.name || cleanText(selectedScenario?.tutor?.name || '')}</b>
              </span>
            </div>
          </div>

          <div className="glass-panel speaking-config-panel">
            <h3 className="section-title speaking-section-title">{text.voiceTitle}</h3>
            <div className="voice-picker-grid" id="voicePicker">
              {voiceOptions.map((voice) => (
                <button
                  key={voice.key}
                  type="button"
                  onClick={() => setSelectedVoiceId(voice.key)}
                  className={`voice-card ${selectedVoice?.key === voice.key ? 'active' : ''}`}
                >
                  <span className="voice-dot" aria-hidden="true">
                    {getGenderMark(voice.gender)}
                  </span>
                  <span>
                    <b>{voice.name}</b>
                    <small>
                      {voice.accent}
                      {voice.gender ? ` \u00b7 ${voice.gender}` : ''}
                    </small>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button type="button" className="btn btn-primary speaking-start-btn" onClick={startSession} disabled={loading || !scenarioId}>
          <span aria-hidden="true">&#9654;</span>
          {loading ? text.loadingStart : text.start}
        </button>
      </div>
    );
  }

  function renderSessionPane() {
    if (!session) {
      return (
        <div id="speakSessionPane" className="glass-panel speak-empty-panel">
          <h3>{text.noSessionTitle}</h3>
          <p>{text.noSessionText}</p>
          <button type="button" className="btn btn-primary" onClick={() => setActiveTab('setup')}>
            {text.backSetup}
          </button>
        </div>
      );
    }

    const sessionScenario = session.scenario || selectedScenario || {};
    const title = getScenarioTitle(sessionScenario) || getScenarioTitle(session) || text.session;
    const tutorName = cleanText(session.tutorSnapshot?.name || companionName || selectedVoice?.name || '');
    const sessionDate = formatDate(session.updatedAt || session.startedAt || session.createdAt, language);

    return (
      <div id="speakSessionPane" className="speak-session-shell">
        <div className="speak-session-hero">
          <div className="speak-session-hero-top">
            <div>
              <h3>{title}</h3>
              <p>
                {text.ai}: {tutorName || text.ai}
                {session.tutorSnapshot?.accent ? ` \u00b7 ${cleanText(session.tutorSnapshot.accent)}` : ''}
                {sessionDate ? ` \u00b7 ${sessionDate}` : ''}
              </p>
            </div>
            <span className="speak-level-pill">{getScenarioLevelLabel(sessionScenario.level, text)}</span>
          </div>
          <div className="speak-score-grid">
            {metricCards.map((metric) => (
              <div key={metric.key} className={`speak-score-card ${metric.className}`}>
                <span>{metric.label}</span>
                <b>{metric.value}%</b>
              </div>
            ))}
          </div>
        </div>

        <div className="speak-chat-layout">
          <div className="speak-chat-card">
            <div className="speak-chat-window">
              {(session.messages || []).map((item, index) => {
                const key = `${item.role}-${index}`;
                const isCurrentAudio = speaking && speakingKey === key;
                return (
                  <div key={key} className={`speak-msg ${item.role === 'user' ? 'me' : 'ai'}`}>
                    <div className="speak-msg-row">
                      <div className="speak-msg-text">
                        {cleanText(item.text)}
                        {item.feedbackVi && <small>{cleanText(item.feedbackVi)}</small>}
                      </div>
                      <button
                        type="button"
                        className="speak-listen-btn"
                        title={isCurrentAudio ? text.stop : text.listenAgain}
                        onClick={() => (isCurrentAudio ? stopAudio() : playText(item.text, key))}
                      >
                        {isCurrentAudio ? <Square size={12} aria-hidden="true" /> : <Volume2 size={13} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="speak-input-row">
              <button
                type="button"
                className={`speak-mic-btn ${listening ? 'recording' : ''}`}
                title={listening ? t('speaking.micOff') : t('speaking.micOn')}
                onClick={listening ? stop : toggle}
              >
                {listening ? <Square size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
              </button>
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') sendMessage();
                }}
                placeholder={listening ? text.listening : text.inputPlaceholder}
              />
              <button type="button" className="speak-send-btn" onClick={sendMessage} disabled={loading}>
                <Send size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="speak-side">
            <div className="speak-side-card">
              <h3>{text.suggestions}</h3>
              {suggestions.length > 0 ? (
                suggestions.map((suggestion) => (
                  <button key={suggestion} type="button" className="speak-suggestion" onClick={() => setMessage(cleanText(suggestion))}>
                    {cleanText(suggestion)}
                  </button>
                ))
              ) : (
                <p className="speaking-muted">{text.noSuggestions}</p>
              )}
            </div>
            <div className="speak-side-card">
              <h3>{text.quickScore}</h3>
              {metricCards.map((metric) => (
                <div key={metric.key} className="speak-mini-score">
                  <label>
                    <span>{metric.label}</span>
                    <b>{metric.value}%</b>
                  </label>
                  <div className="speak-mini-track">
                    <span className="speak-mini-fill" style={{ width: `${metric.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  function renderHistoryPane() {
    return (
      <div id="speakHistoryPane" className="speak-history-grid">
        {sessions.length === 0 && <div className="glass-panel speak-empty-panel">{text.noHistory}</div>}
        {sessions.map((item) => {
          const itemMetrics = item.metrics || {};
          const statItems = [
            [text.pronunciation, clampMetric(itemMetrics.pronunciation)],
            [text.grammar, clampMetric(itemMetrics.grammar)],
            [text.fluency, clampMetric(itemMetrics.fluency)],
            [text.confidence, clampMetric(itemMetrics.confidence)]
          ];
          return (
            <article key={item._id} className="speak-history-card">
              <div className="speak-history-card-head">
                <div>
                  <h3>{getScenarioTitle(item) || text.session}</h3>
                  <p>
                    {formatDate(item.updatedAt || item.startedAt || item.createdAt, language)}
                    {item.messages?.length ? ` \u00b7 ${item.messages.length} ${text.messages}` : ''}
                  </p>
                </div>
                <div className="speak-history-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => openHistorySession(item)}>
                    {text.open}
                  </button>
                  <button type="button" className="speak-history-delete" title={text.delete} onClick={() => deleteSession(item._id)}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="speak-history-stats">
                {statItems.map(([label, value]) => (
                  <div key={label} className="speak-history-stat">
                    <span>{label}</span>
                    <b>{value}%</b>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <div className="page-enter speaking-page">
      <p className="eyebrow speaking-eyebrow">{t('speaking.eyebrow')}</p>
      <h2 className="page-title">
        <span className="title-ic speaking-title-icon">
          <Mic size={24} aria-hidden="true" />
        </span>
        {t('speaking.title')}
      </h2>
      <p className="page-subtitle speaking-subtitle">{text.subtitle}</p>

      <div className="tab-row speaking-tabs">
        <button type="button" className={`tab-btn ${activeTab === 'setup' ? 'active' : ''}`} onClick={() => setActiveTab('setup')}>
          {text.setup}
        </button>
        <button type="button" className={`tab-btn ${activeTab === 'session' ? 'active' : ''}`} onClick={() => setActiveTab('session')}>
          {text.session}
        </button>
        <button type="button" className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
          {text.history} ({sessions.length})
        </button>
      </div>

      {(error || speechError) && <div className="form-error">{error || speechError}</div>}

      {activeTab === 'setup' && renderSetupPane()}
      {activeTab === 'session' && renderSessionPane()}
      {activeTab === 'history' && renderHistoryPane()}

      {promptOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box speaking-modal">
            <h3>{text.promptTitle}</h3>
            <input
              value={promptDraft.title}
              onChange={(event) => setPromptDraft((current) => ({ ...current, title: event.target.value }))}
              placeholder={text.promptName}
            />
            <textarea
              value={promptDraft.situation}
              onChange={(event) => setPromptDraft((current) => ({ ...current, situation: event.target.value }))}
              placeholder={text.promptSituation}
              rows={4}
            />
            <p className="speaking-modal-note">{text.unsupportedPrompt}</p>
            <div className="speaking-modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setPromptOpen(false)}>
                {text.cancel}
              </button>
              <button type="button" className="btn btn-primary" onClick={handlePromptSave}>
                {text.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
