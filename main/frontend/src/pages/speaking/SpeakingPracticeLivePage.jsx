import { CheckCircle2, Mic2, Play, Send, SlidersHorizontal, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../utils/api.js';

const avatars = ['👩🏽', '👨🏻‍🦳', '👩🏾‍⚕️', '👱‍♀️', '👨🏻‍🍳', '👩🏿‍💼', '👨🏾', '🧑🏻‍💻'];

export function SpeakingPracticeLivePage() {
  const [scenarios, setScenarios] = useState([]);
  const [scenarioId, setScenarioId] = useState('');
  const [session, setSession] = useState(null);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [message, setMessage] = useState('I am learning English to communicate at work.');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedScenario = useMemo(
    () => scenarios.find((scenario) => scenario._id === scenarioId),
    [scenarioId, scenarios]
  );

  useEffect(() => {
    async function loadSpeaking() {
      try {
        const [scenarioData, sessionData] = await Promise.all([
          apiRequest('/speaking/scenarios'),
          apiRequest('/speaking/sessions')
        ]);
        const nextScenarios = scenarioData.scenarios || [];
        setScenarios(nextScenarios);
        setScenarioId(nextScenarios[0]?._id || '');
        setSession(sessionData.sessions?.[0] || null);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadSpeaking();
  }, []);

  async function startSession() {
    if (!scenarioId) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/speaking/sessions', {
        method: 'POST',
        body: JSON.stringify({
          scenarioId,
          tutor: {
            avatar: avatars[selectedAvatar],
            name: selectedScenario?.tutor?.name || 'Emma'
          }
        })
      });
      setSession(result.session);
    } catch (startError) {
      setError(startError.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage() {
    if (!session?._id || !message.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/speaking/sessions/${session._id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: message })
      });
      setSession(result.session);
      setMessage('');
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-enter space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-sky-700">Speaking AI</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Mic2 size={24} aria-hidden="true" />
            </span>
            Luyện nói giao tiếp AI
          </h2>
          <p className="mt-2 max-w-3xl text-base font-semibold text-zinc-500">
            Chủ đề, nhân vật, session hội thoại và điểm luyện nói đều được lưu trong MongoDB.
          </p>
        </div>
        <button
          type="button"
          onClick={startSession}
          disabled={loading}
          className="soft-shine inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 py-2 text-sm font-black text-white shadow-soft disabled:opacity-60"
        >
          <Play size={18} fill="currentColor" aria-hidden="true" />
          {loading ? 'Đang tạo buổi luyện...' : 'Bắt đầu luyện nói'}
        </button>
      </header>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">{error}</div>}

      <section className="glass-panel rounded-lg p-5">
        <div className="mx-auto mb-6 flex max-w-lg items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-5 py-3 text-sm font-black text-emerald-700">
            <CheckCircle2 size={17} aria-hidden="true" />
            Chủ đề
          </span>
          <span className="h-px flex-1 bg-zinc-200" />
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-5 py-3 text-sm font-black text-sky-700">
            <SlidersHorizontal size={17} aria-hidden="true" />
            Nhân vật
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {scenarios.map((scenario) => (
            <button
              key={scenario._id}
              type="button"
              onClick={() => setScenarioId(scenario._id)}
              className={`rounded-lg border px-4 py-2 text-sm font-black transition ${
                scenarioId === scenario._id
                  ? 'border-sky-300 bg-sky-50 text-sky-700'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-sky-200'
              }`}
            >
              {scenario.title}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="rounded-lg bg-zinc-50 p-5">
            <h3 className="text-lg font-black text-zinc-950">Thiết lập nhân vật đồng hành</h3>
            <p className="mt-1 text-sm font-semibold text-zinc-500">{selectedScenario?.description}</p>

            <div className="mt-5 grid grid-cols-4 gap-3 md:grid-cols-8 xl:grid-cols-4">
              {avatars.map((avatar, index) => (
                <button
                  key={`${avatar}-${index}`}
                  type="button"
                  onClick={() => setSelectedAvatar(index)}
                  className={`grid aspect-square place-items-center rounded-full text-3xl transition ${
                    selectedAvatar === index ? 'bg-sky-100 ring-4 ring-sky-300' : 'bg-white ring-1 ring-zinc-200 hover:ring-sky-200'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>

            {selectedScenario && (
              <div className="mt-5 rounded-lg bg-white p-4 shadow-sm">
                <p className="text-sm font-black text-zinc-500">Tình huống</p>
                <p className="mt-2 text-xl font-black text-zinc-950">{selectedScenario.title}</p>
                <p className="mt-1 text-sm font-semibold text-zinc-500">{selectedScenario.situation}</p>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-zinc-50 p-5">
            <h3 className="text-lg font-black text-zinc-950">Session đang luyện</h3>
            <div className="mt-4 h-72 space-y-3 overflow-y-auto rounded-lg bg-white p-4 shadow-sm">
              {(session?.messages || []).map((item, index) => (
                <div key={`${item.role}-${index}`} className={item.role === 'user' ? 'text-right' : 'text-left'}>
                  <span className={`inline-block max-w-[86%] rounded-lg px-3 py-2 text-sm font-semibold ${
                    item.role === 'user' ? 'bg-zinc-950 text-white' : 'bg-sky-50 text-sky-900'
                  }`}>
                    {item.text}
                  </span>
                  {item.feedbackVi && <p className="mt-1 text-xs font-bold text-emerald-700">{item.feedbackVi}</p>}
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
                className="min-h-12 flex-1 rounded-lg border border-zinc-200 px-4 font-semibold outline-none focus:border-sky-300"
                placeholder="Nói hoặc nhập câu trả lời tiếng Anh..."
              />
              <button type="button" onClick={sendMessage} className="grid h-12 w-12 place-items-center rounded-lg bg-sky-600 text-white">
                <Send size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {[
                ['Pronunciation', session?.metrics?.pronunciation || 0],
                ['Grammar', session?.metrics?.grammar || 0],
                ['Fluency', session?.metrics?.fluency || 0]
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-white p-3 shadow-sm">
                  <p className="text-xs font-black text-zinc-500">{label}</p>
                  <p className="mt-1 text-2xl font-black text-sky-700">{value}%</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
