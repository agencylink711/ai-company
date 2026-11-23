import { useState } from 'react';
import type { ThemeState } from './theme';

interface Message { role: 'user' | 'manager'; text: string }

interface Props {
  theme: ThemeState;
  onToggleFamily: () => void;
  onToggleMode: () => void;
  onAction?: () => void;
}

export function ManagerChat({ theme, onToggleFamily, onToggleMode, onAction }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'manager', text: 'Outreach Manager ready. Ask me to find leads, write copy, check status or build a demo.' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const body = (await res.json()) as { reply?: string; error?: string };
      setMessages((m) => [...m, { role: 'manager', text: body.reply ?? body.error ?? 'No reply' }]);
      onAction?.();
    } catch (error) {
      setMessages((m) => [...m, { role: 'manager', text: error instanceof Error ? error.message : String(error) }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="chat" aria-label="Outreach Manager chat">
      <div className="chat-top">
        <div className="chat-top-row">
          <strong>Outreach Manager</strong>
          <span className="badge" data-tone="green">live</span>
        </div>
        <div className="themebar" aria-label="Appearance">
          <button className="btn ghost" onClick={onToggleFamily} title="Switch between Hybrid and Screenshot clone">Look: {theme.family === 'hybrid' ? 'Hybrid' : 'Screenshot'}</button>
          <button className="btn ghost" onClick={onToggleMode} title="Switch dark and light mode">Mode: {theme.mode === 'dark' ? 'Dark' : 'Light'}</button>
        </div>
        <div className="chat-meta">Internal tool · RunKilo UG<br />Frankfurt + 50 km</div>
      </div>
      <form className="chat-form chat-form-top" onSubmit={submit}>
        <input aria-label="Message the manager" placeholder="find roofers in Frankfurt" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn" type="submit" disabled={busy}>Send</button>
      </form>
      <div className="chat-log" role="log" aria-live="polite">
        {messages.map((m, i) => <div className={`msg ${m.role}`} key={i}>{m.text}</div>)}
      </div>
    </aside>
  );
}
