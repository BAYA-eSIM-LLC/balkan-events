import Link from 'next/link';
import { EventItem, formatDate } from '@/lib/api';

function dateParts(iso: string, tz = 'Europe/Sarajevo') {
  try {
    const date = new Date(iso);
    return {
      day: new Intl.DateTimeFormat('bs-BA', { day: '2-digit', timeZone: tz }).format(date),
      month: new Intl.DateTimeFormat('en', { month: 'short', timeZone: tz }).format(date).toUpperCase(),
    };
  } catch { return { day: '', month: '' }; }
}

export default function EventCard({ event }: { event: EventItem }) {
  const date = dateParts(event.start_at, event.timezone);
  const city = [event.city, event.country].filter(Boolean).join(', ');
  return (
    <Link href={`/events/${event.slug}`} className="be-event-card group">
      <div className="be-event-art">
        {event.image_url ? <img src={event.image_url} alt={event.title} loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }} /> : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/5" />
        <div className="be-event-date"><span className="text-2xl">{date.day}</span><small>{date.month}</small></div>
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-4 p-4 sm:p-5">
        <div>
          <h3 className="line-clamp-2 text-lg font-extrabold leading-snug tracking-tight text-[#171717] sm:text-xl">{event.title}</h3>
          {city && <p className="mt-3 flex items-center gap-2 text-sm text-[#687080]"><span className="text-[#c65322]">⌖</span>{city}</p>}
          <p className="mt-2 flex items-center gap-2 text-sm text-[#687080]"><span className="text-[#c65322]">▦</span>{formatDate(event.start_at, event.timezone)}</p>
          {event.short_description && <p className="mt-2 line-clamp-2 text-sm leading-5 text-[#687080]">{event.short_description}</p>}
        </div>
        <span className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c65322] px-4 py-3 text-center text-sm font-bold text-white transition group-hover:bg-[#a94018]">Detalji događaja <span>→</span></span>
      </div>
    </Link>
  );
}
