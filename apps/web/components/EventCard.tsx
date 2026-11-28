import Link from 'next/link';
import { EventItem, formatDate } from '@/lib/api';

function isDemo(event: EventItem) {
  return /(^|[-_\\s])demo([-_\\s]|$)/i.test(`${event.title} ${event.slug}`);
}

export default function EventCard({ event }: { event: EventItem }) {
  // Demo records are explicitly named in the API; keep them off production cards.
  if (isDemo(event)) return null;

  return (
    <Link href={`/events/${event.slug}`} className="group block overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-950/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/20">
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-orange-100 to-amber-50 p-2">
        {event.image_url ? (
          <img src={event.image_url} alt={event.title} loading="lazy" decoding="async" className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.02]" />
        ) : (
          <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top_right,_rgba(249,115,22,.22),_transparent_45%),linear-gradient(135deg,#431407,#9a3412)] px-5 text-center">
            <span className="text-2xl font-black tracking-tight text-white/90">BALKAN<span className="text-orange-300">EVENTS</span></span>
          </div>
        )}
        {event.is_featured && <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-orange-700/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[.16em] text-white backdrop-blur">Izdvojeno</span>}
      </div>
      <div className="p-4 sm:p-5">
        <p className="text-xs font-bold text-orange-700">{formatDate(event.start_at, event.timezone)}</p>
        <h3 className="mt-2 line-clamp-2 min-h-[3.25rem] text-base font-extrabold leading-6 text-slate-950 transition group-hover:text-orange-700">{event.title}</h3>
        {(event.city || event.country) && <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500"><span aria-hidden="true">⌖</span><span className="line-clamp-1">{event.city}{event.country ? `, ${event.country}` : ''}</span></p>}
        {event.short_description && <p className="mt-3 line-clamp-2 text-sm leading-5 text-slate-500">{event.short_description}</p>}
        <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-orange-300 px-4 py-2 text-sm font-bold text-orange-700 transition group-hover:border-orange-600 group-hover:bg-orange-50">Detalji <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  );
}
