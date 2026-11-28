'use client';

import { FormEvent, useState } from 'react';

type Message = { role: 'user' | 'assistant'; content: string };

export default function EventChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Zdravo! 👋 Ja sam BALKAN EVENTS asistent. Mogu ti pomoći pronaći koncerte, događaje i dostupne ponude. Šta te zanima?' },
  ]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || busy) return;
    const next = [...messages, { role: 'user' as const, content: question }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const response = await fetch('/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, history: next.slice(-8) }),
      });
      const data = await response.json();
      setMessages([...next, { role: 'assistant', content: data.reply || 'Trenutno ne mogu odgovoriti. Pokušaj ponovo.' }]);
    } catch {
      setMessages([...next, { role: 'assistant', content: 'Trenutno imamo tehnički problem. Pokušaj ponovo za trenutak.' }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-[70] sm:right-6">
      {open && (
        <section className="mb-3 flex h-[min(560px,70vh)] max-h-[calc(100dvh-7rem)] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-2xl" aria-label="BALKAN EVENTS AI chat">
          <header className="flex items-center justify-between bg-orange-600 px-4 py-3 text-white">
            <div><p className="font-bold">BALKAN EVENTS</p><p className="text-xs text-orange-100">AI asistent • Dostupan 24/7</p></div>
            <button onClick={() => setOpen(false)} aria-label="Zatvori chat" className="rounded-full px-2 py-1 text-xl hover:bg-orange-700">×</button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto bg-orange-50/40 p-3" aria-live="polite">
            {messages.map((message, index) => (
              <div key={index} className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-5 ${message.role === 'user' ? 'ml-auto bg-orange-600 text-white' : 'mr-auto border border-orange-100 bg-white text-slate-800'}`}>
                {message.content}
              </div>
            ))}
            {busy && <p className="text-xs text-slate-500">Asistent priprema odgovor…</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-orange-100 bg-white p-3">
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Npr. Koji koncerti su uskoro?" aria-label="Vaša poruka" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            <button disabled={busy || !input.trim()} className="rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Pošalji</button>
          </form>
        </section>
      )}
      <button onClick={() => setOpen(!open)} aria-label={open ? 'Zatvori AI chat' : 'Otvori AI chat'} className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-600 text-2xl text-white shadow-lg ring-4 ring-white hover:bg-orange-700">
        {open ? '×' : '✦'}
      </button>
    </div>
  );
}
