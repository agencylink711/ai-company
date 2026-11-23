import { useState } from 'react';

interface Message { role: 'user' | 'manager'; text: string }

export function ManagerChat({ onAction }: { onAction?: () => void }) {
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
      <div className="chat-head">Outreach Manager</div>
      <div className="chat-log" role="log" aria-live="polite">
        {messages.map((m, i) => <div className={`msg ${m.role}`} key={i}>{m.text}</div>)}
      </div>
      <form className="chat-form" onSubmit={submit}>
        <input aria-label="Message the manager" placeholder="find roofers in Frankfurt" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn" type="submit" disabled={busy}>Send</button>
      </form>
    </aside>
  );
}
