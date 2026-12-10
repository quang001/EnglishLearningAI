import { Bot, Mic2, Send, Sparkles, Volume2 } from 'lucide-react';
import { useState } from 'react';

const starters = [
  'Can you help me introduce myself?',
  'Ask me questions about my job.',
  'Correct my pronunciation gently.'
];

export function AiConversationPage() {
  const [messages, setMessages] = useState([
    { from: 'ai', text: 'Hi! I am Emma. Let us practice a natural self-introduction.' },
    { from: 'user', text: 'Hi Emma, I want to improve my speaking confidence.' },
    { from: 'ai', text: 'Great. Try: “I am currently learning English to communicate at work.”' }
  ]);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages((current) => [
      ...current,
      { from: 'user', text: input.trim() },
      { from: 'ai', text: 'Nice sentence. I would make it a little smoother and ask one follow-up question.' }
    ]);
    setInput('');
  };

  return (
    <div className="page-enter grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="glass-panel overflow-hidden rounded-lg">
        <header className="border-b border-zinc-200/80 p-5">
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">AI Conversation</p>
          <h2 className="mt-1 flex items-center gap-3 text-3xl font-black text-zinc-950">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <Bot size={24} aria-hidden="true" />
            </span>
            Hội thoại AI
          </h2>
        </header>

        <div className="h-[560px] space-y-4 overflow-y-auto bg-gradient-to-b from-white to-zinc-50 p-5">
          {messages.map((message, index) => (
            <div key={`${message.from}-${index}`} className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[78%] rounded-lg px-4 py-3 shadow-sm ${
                  message.from === 'user' ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-800 ring-1 ring-zinc-200'
                }`}
              >
                <p className="text-sm font-semibold leading-6">{message.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-zinc-200 bg-white p-4">
          <div className="flex gap-2">
            <button className="grid h-12 w-12 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Mic2 size={20} aria-hidden="true" />
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
              className="min-h-12 flex-1 rounded-lg border border-zinc-200 px-4 font-semibold outline-none focus:border-emerald-300"
              placeholder="Nhập câu trả lời tiếng Anh..."
            />
            <button onClick={sendMessage} className="grid h-12 w-12 place-items-center rounded-lg bg-emerald-600 text-white">
              <Send size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="glass-panel rounded-lg p-5">
          <h3 className="flex items-center gap-2 text-lg font-black text-zinc-950">
            <Sparkles className="text-amber-500" size={20} aria-hidden="true" />
            Gợi ý phản xạ
          </h3>
          <div className="mt-4 space-y-2">
            {starters.map((item) => (
              <button
                key={item}
                onClick={() => setInput(item)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-left text-sm font-bold text-zinc-700 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                {item}
              </button>
            ))}
          </div>
        </section>
        <section className="glass-panel rounded-lg p-5">
          <h3 className="text-lg font-black text-zinc-950">Chấm nhanh</h3>
          <div className="mt-4 space-y-3">
            {[
              ['Pronunciation', 82],
              ['Grammar', 76],
              ['Fluency', 68]
            ].map(([label, value]) => (
              <div key={label}>
                <div className="flex justify-between text-sm font-bold text-zinc-600">
                  <span>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-zinc-100">
                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
        <button className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 font-black text-white">
          <Volume2 size={18} aria-hidden="true" />
          Nghe lại hội thoại
        </button>
      </aside>
    </div>
  );
}
