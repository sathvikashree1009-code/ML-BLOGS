import React, { useState, useRef, useEffect } from 'react';
import api from '../api';

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hi! I'm the ML Blogs assistant. Ask me anything about the platform, ML or developer topics. 👋" },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/chat', { message: text });
      setMessages((m) => [...m, { role: 'bot', text: data.reply || 'Sorry, I could not generate a reply.' }]);
    } catch {
      setMessages((m) => [...m, { role: 'bot', text: 'Network error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-wine-800 text-xl text-white shadow-wine ring-4 ring-blush-200/70 transition-all hover:-translate-y-0.5 hover:bg-wine-900 dark:ring-wine-950/70"
        aria-label={open ? 'Close ML Blogs assistant' : 'Open ML Blogs assistant'}
        aria-expanded={open}
      >
        {open ? '✕' : '💬'}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="ML Blogs assistant"
          className="card animate-fade-up fixed bottom-24 right-4 z-50 flex h-[27rem] w-[calc(100vw-2rem)] max-w-[22rem] flex-col overflow-hidden rounded-3xl shadow-lift sm:right-5"
        >
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-wine-800 to-wine-900 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blush-300/25 text-sm">🤖</span>
              <div>
                <div className="font-display text-sm font-bold tracking-tight">ML Blogs Assistant</div>
                <div className="flex items-center gap-1.5 text-[11px] text-blush-100/90">
                  <span className="h-1.5 w-1.5 rounded-full bg-kelly-400" />
                  Ask about features or dev topics
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg px-2 py-1 text-blush-100/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto bg-ivory/60 p-3.5 text-sm dark:bg-gray-950/60">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 leading-relaxed ${
                    m.role === 'user'
                      ? 'rounded-br-md bg-wine-800 text-white'
                      : 'rounded-bl-md border border-gray-200 bg-white text-charcoal dark:border-gray-800 dark:bg-gray-900 dark:text-gray-100'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md border border-gray-200 bg-white px-3.5 py-2 text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
                  typing…
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="flex gap-2 border-t border-gray-100 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
            <label htmlFor="chatbot-input" className="sr-only">Message</label>
            <input
              id="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Ask something..."
              className="input !py-2 !text-sm"
              autoComplete="off"
            />
            <button type="button" onClick={send} disabled={loading || !input.trim()} className="btn-primary !px-4 !py-2">
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
