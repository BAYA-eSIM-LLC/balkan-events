import { fetchEventBySlug, formatDate } from '@/lib/api';
import { notFound } from 'next/navigation';

function isClearlyDemo(event: { title: string; slug: string }) {
  return /(^|[-_\\s])demo([-_\\s]|$)/i.test(`${event.title} ${event.slug}`);
}

function getEventLocation(venue?: string, city?: string, country?: string) {
  const parts = [venue, city, country].filter(Boolean) as string[];
  const result: string[] = [];
  for (const part of parts) {
    const normalized = part.trim().toLocaleLowerCase();
    if (!normalized || result.some(existing => existing.toLocaleLowerCase() === normalized || existing.toLocaleLowerCase().includes(normalized))) continue;
    result.push(part.trim());
  }
  return result.join(', ');
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await fetchEventBySlug(slug);
  return { title: event?.title || 'Događaj', description: event?.short_description };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await fetchEventBySlug(slug);
  if (!event || isClearlyDemo(event)) notFound();
  const location = getEventLocation(event.venue_name, event.city, event.country);
  return (
    <article className="mx-auto max-w-5xl pb-10">
      <div className="mb-6 aspect-video overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-100 to-amber-50 p-3">
        {event.image_url ? <img src={event.image_url} alt={event.title} className="h-full w-full rounded-xl object-contain" /> : <div className="flex h-full items-center justify-center text-gray-500">Nema slike</div>}
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{event.title}</h1>
      <p className="mt-2 text-sm text-slate-600">{[location, formatDate(event.start_at, event.timezone)].filter(Boolean).join(' · ')}</p>
      {event.short_description && <p className="mt-5 max-w-3xl text-base leading-7 text-slate-700">{event.short_description}</p>}
      <div className="mt-7 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">Kupovina karata će biti dostupna uskoro. Trenutno se ne vrši naplata.</p>
      </div>
    </article>
  );
}
