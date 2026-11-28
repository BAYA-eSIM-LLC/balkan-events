import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

type ChatMessage = { role?: string; content?: string };

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';
    const history: ChatMessage[] = Array.isArray(body.history) ? body.history.slice(-8) : [];
    if (!message) return NextResponse.json({ reply: 'Napiši šta te zanima.' }, { status: 400 });

    const key = process.env.GROQ_API_KEY;
    if (!key) {
      return NextResponse.json(
        { reply: 'AI asistent još nije aktiviran. Potrebno je sigurno postaviti GROQ_API_KEY na serveru.' },
        { status: 503 },
      );
    }

    let events: unknown[] = [];
    try {
      const response = await fetch(`${API}/events/search?`, { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        events = (Array.isArray(data) ? data : data.results || []).slice(0, 60);
      }
    } catch {
      // The assistant can still explain that live event data is temporarily unavailable.
    }

    const instructions = [
      'Ti si BALKAN EVENTS AI asistent za posjetioce ticketing platforme.',
      'Odgovaraj na jeziku korisnika, ljubazno, kratko i konkretno.',
      'Koristi isključivo dostavljene podatke o događajima za tvrdnje o nazivima, datumima, lokacijama, cijenama, dostupnosti i ponudama.',
      'Preporučuj relevantne događaje iz dostavljene liste i navedi naziv, grad, datum i cijenu samo ako su ti podaci izričito dostupni.',
      'Nikada ne izmišljaj cijene, popuste, raspoloživost ulaznica, linkove ili događaje.',
      'Ako traženi podatak nije u podacima, jasno reci da nije prikazan na web stranici i uputi korisnika na stranicu događaja ili podršku.',
      'Ne tvrdi da si kupio ili rezervisao ulaznice. Za kupovinu uputi korisnika na stranicu konkretnog događaja.',
    ].join(' ');

    const conversation = history
      .filter((item) => (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string')
      .map((item) => ({
        role: item.role as 'user' | 'assistant',
        content: String(item.content).slice(0, 1200),
      }));

    // The latest question is already included in the chat history sent by the client.
    // Add it only when a caller did not include it there.
    if (conversation.at(-1)?.role !== 'user' || conversation.at(-1)?.content !== message) {
      conversation.push({ role: 'user', content: message });
    }

    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_CHAT_MODEL || 'openai/gpt-oss-20b',
        messages: [
          {
            role: 'system',
            content: `${instructions}\n\nAKTUELNI PODACI SA BALKAN EVENTS WEBA (JSON):\n${JSON.stringify(events).slice(0, 45000)}`,
          },
          ...conversation,
        ],
        max_tokens: 500,
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { reply: 'Trenutno ne mogu dohvatiti odgovor. Pokušaj ponovo za trenutak.' },
        { status: 502 },
      );
    }

    const result = await response.json();
    const reply = result.choices?.[0]?.message?.content;
    return NextResponse.json({
      reply: typeof reply === 'string' && reply.trim()
        ? reply.trim()
        : 'Nemam dovoljno informacija za odgovor. Možeš li postaviti konkretnije pitanje?',
    });
  } catch {
    return NextResponse.json({ reply: 'Došlo je do greške. Pokušaj ponovo.' }, { status: 500 });
  }
}
