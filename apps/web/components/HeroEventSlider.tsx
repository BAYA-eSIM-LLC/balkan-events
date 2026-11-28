'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EventItem, formatDate } from '@/lib/api';

export default function HeroEventSlider({ events }: { events: EventItem[] }) {
  const [active, setActive] = useState(0);
  const count = events.length;
  useEffect(() => {
    if (count < 2) return;
    const timer = window.setInterval(() => setActive(index => (index + 1) % count), 6500);
    return () => window.clearInterval(timer);
  }, [count]);

  if (!count) {
    return <div className="rounded-3xl border border-white/15 bg-white/10 p-5 text-sm text-white/75 backdrop-blur">Novi događaji uskoro stižu.</div>;
  }

  const event = events[active];
  return (
    <div className="overflow-hidden rounded-3xl border border-white/20 bg-[#2b1b16]/85 shadow-2xl shadow-black/20 backdrop-blur">
      <div className="relative aspect-video bg-black/20 p-3">
        {event.image_url ? <img src={event.image_url} alt={event.title} className="h-full w-full rounded-2xl object-contain" /> : <div className="flex h-full items-center justify-center rounded-2xl bg-white/5 text-2xl font-black text-white/80">BALKAN EVENTS</div>}
        <span className="absolute left-7 top-7 rounded-full bg-orange-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Istaknuti događaj</span>
      </div>
      <div className="p-5">
        <p className="text-xs font-semibold text-orange-200">{formatDate(event.start_at, event.timezone)}{event.city ? ` · ${event.city}` : ''}</p>
        <h2 className="mt-2 line-clamp-2 text-xl font-extrabold leading-tight text-white">{event.title}</h2>
        <Link href={`/events/${event.slug}`} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-orange-600 px-5 text-sm font-bold text-white transition hover:bg-orange-500">Pogledaj događaj <span className="ml-2" aria-hidden="true">→</span></Link>
        {count > 1 && <div className="mt-4 flex items-center justify-between"><div className="flex gap-1.5">{events.map((item, index) => <button key={item.id} type="button" onClick={() => setActive(index)} aria-label={`Prikaži događaj ${index + 1}`} aria-current={active === index} className={`h-2 rounded-full transition-all ${active === index ? 'w-6 bg-orange-400' : 'w-2 bg-white/40'}`} />)}</div><div className="flex gap-2"><button type="button" onClick={() => setActive(index => (index - 1 + count) % count)} aria-label="Prethodni događaj" className="h-8 w-8 rounded-full border border-white/25 text-white">‹</button><button type="button" onClick={() => setActive(index => (index + 1) % count)} aria-label="Sljedeći događaj" className="h-8 w-8 rounded-full border border-white/25 text-white">›</button></div></div>}
      </div>
    </div>
  );
}
