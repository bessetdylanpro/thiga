'use client';
// Chat de l'assistant du PO, intégré au hub.
import { useEffect, useRef, useState } from 'react';
import Markdown from './Markdown';

type Msg = { role: 'user' | 'assistant'; text: string };

// La conversation est gardée dans le navigateur : on peut quitter la page et revenir.
const STORAGE_KEY = 'hub-po-assistant';
const WELCOME: Msg = { role: 'assistant', text: 'Bonjour, je suis ton assistant backlog. Pose-moi une question sur tes priorités.' };
const newSession = () => `po-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function AssistantChat({ suggestions }: { suggestions: string[] }) {
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const end = useRef<HTMLDivElement>(null);

  // Au chargement : reprendre la dernière conversation (même session côté agent)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (saved?.sessionId && Array.isArray(saved.messages)) {
        setSessionId(saved.sessionId);
        setMessages(saved.messages);
        return;
      }
    } catch {
      // stockage indisponible : on démarre une conversation neuve
    }
    setSessionId(newSession());
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessionId, messages })); } catch { /* ignoré */ }
  }, [sessionId, messages]);

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  function reset() {
    setMessages([WELCOME]);
    setSessionId(newSession());
  }

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading || !sessionId) return;
    setMessages((m) => [...m, { role: 'user', text: message }]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: 'assistant', text: data.answer ?? `Erreur : ${data.error}` }]);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', text: 'Erreur : impossible de joindre l’assistant.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid2" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)' }}>
      <div className="panel chat">
        <div className="chat-log">
          {messages.map((m, i) => (
            <div key={i} className={`bubble ${m.role}`}>{m.role === 'assistant' ? <Markdown text={m.text} /> : m.text}</div>
          ))}
          {loading && <div className="bubble assistant muted">L’assistant consulte le backlog…</div>}
          <div ref={end} />
        </div>
        <form className="row" onSubmit={(e: { preventDefault: () => void }) => { e.preventDefault(); send(input); }}>
          <input value={input} onChange={(e: { target: { value: string } }) => setInput(e.target.value)} placeholder="Pose ta question…" style={{ flex: 1, padding: '8px 10px', fontSize: 14 }} />
          <button className="primary" disabled={loading} style={{ padding: '7px 14px' }}>Envoyer</button>
        </form>
      </div>
      <div className="panel">
        <button type="button" onClick={reset} disabled={loading} style={{ width: '100%', marginBottom: 16 }}>Nouvelle conversation</button>
        <h3>Idées de questions</h3>
        {suggestions.map((q) => (
          <button key={q} type="button" onClick={() => send(q)} disabled={loading} className="suggestion">{q}</button>
        ))}
      </div>
    </div>
  );
}
