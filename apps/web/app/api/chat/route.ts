import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    if (!message) return NextResponse.json({ reply: 'Napiši šta te zanima.' }, { status: 400 });

    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      return NextResponse.json({ reply: 'AI asistent je postavljen, ali još nije aktiviran. Potrebno je konfigurirati OPENAI_API_KEY na serveru.' }, { status: 503 });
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

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_CHAT_MODEL || 'gpt-4.1-mini',
        instructions,
        input: [
          { role: 'user', content: `AKTUELNI PODACI SA BALKAN EVENTS WEBA (JSON):\n${JSON.stringify(events).slice(0, 45000)}\n\nRAZGOVOR:\n${history.map((item: { role?: string; content?: string }) => `${item.role === 'assistant' ? 'Asistent' : 'Korisnik'}: ${String(item.content || '').slice(0, 1200)}`).join('\n')}\nKorisnik: ${message}` },
        ],
        max_output_tokens: 500,
      }),
      cache: 'no-store',
    });
    if (!response.ok) {
      return NextResponse.json({ reply: 'Trenutno ne mogu dohvatiti odgovor. Pokušaj ponovo za trenutak.' }, { status: 502 });
    }
    const result = await response.json();
    const reply = result.output?.flatMap((item: { content?: Array<{ type?: string; text?: string }> }) => item.content || []).find((item: { type?: string }) => item.type === 'output_text')?.text;
    return NextResponse.json({ reply: reply || 'Nemam dovoljno informacija za odgovor. Možeš li postaviti konkretnije pitanje?' });
  } catch {
    return NextResponse.json({ reply: 'Došlo je do greške. Pokušaj ponovo.' }, { status: 500 });
  }
}
