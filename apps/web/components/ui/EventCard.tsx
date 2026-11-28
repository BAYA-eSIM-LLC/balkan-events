import Link from 'next/link';
import { EventItem, formatDate } from '@/lib/api';

const FALLBACK = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80';

export function EventCard({ event, large = false }: { event: EventItem; large?: boolean }) {
  const img = event.image_url || FALLBACK;
  return (
    <Link href={`/events/${event.slug}`} className={`group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-black/5 ${large ? 'md:col-span-1' : ''}`}>
      <div className={`relative overflow-hidden bg-zinc-100 ${large ? 'aspect-[16/9]' : 'aspect-[16/9]'}`}>
        <img src={img} alt={event.title} className="absolute inset-0 w-full h-full object-contain group-hover:scale-[1.02] transition duration-500" />
      </div>
      <div className="p-3.5">
        {event.is_featured && <span className="inline-flex mb-2 bg-[#C7A76C]/15 text-[#8a6b35] text-[11px] font-semibold px-2.5 py-1 rounded-full">Istaknuto</span>}
        <h3 className="font-semibold text-base leading-snug line-clamp-2 text-[#0d0b1f]">{event.title}</h3>
        <p className="text-sm text-zinc-500 mt-1">{event.city || 'Lokacija'}</p>
        <p className="text-xs text-zinc-500 mt-1">{formatDate(event.start_at, event.timezone)}</p>
      </div>
    </Link>
  );
}
