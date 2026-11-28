import HeroBanner from '@/components/HeroBanner';
import Link from 'next/link';
import { EventCard } from '@/components/ui';
import { fetchEvents, EventItem } from '@/lib/api';

const categories = [
  { name: 'Koncerti', href: '/search?category=koncerti', icon: '🎤' },
  { name: 'Festivali', href: '/search?category=festivali', icon: '🎪' },
  { name: 'Sport', href: '/search?category=sport', icon: '🏆' },
  { name: 'Teatar', href: '/search?category=pozoriste', icon: '🎭' },
  { name: 'Noćni život', href: '/search?category=nightlife', icon: '🍸' },
  { name: 'Stand-up', href: '/search?category=standup', icon: '🎤' },
  { name: 'Konferencije', href: '/search?category=konferencije', icon: '👥' },
  { name: 'Sve kategorije', href: '/categories', icon: '▦' },
];

function isClearlyDemo(event: EventItem) {
  return /(^|[-_\s])demo([-_\s]|$)/i.test(`${event.title} ${event.slug}`);
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function AppStoreBadge() {
  return <a href="#" className="inline-flex items-center gap-2 bg-black text-white px-4 py-2.5 rounded-lg hover:bg-zinc-900 transition border border-zinc-800 shadow-sm"><span className="text-sm font-semibold">App Store</span></a>;
}
function GooglePlayBadge() {
  return <a href="#" className="inline-flex items-center gap-2 bg-black text-white px-4 py-2.5 rounded-lg hover:bg-zinc-900 transition border border-zinc-800 shadow-sm"><span className="text-sm font-semibold">Google Play</span></a>;
}

export const dynamic = 'force-dynamic';

export default async function Home() {
  const fetchedEvents = await fetchEvents('/events/search?');
  const events = fetchedEvents.filter(event => !isClearlyDemo(event));
  const zeljko = events.find(event => normalize(event.title).includes('zeljko joksimovic'));
  const featuredEvent = zeljko || events.find(event => event.is_featured) || events[0] || null;
  const upcoming = events.filter(event => event.id !== featuredEvent?.id).slice(0, 4);

  return (
    <>
      <HeroBanner featuredEvent={featuredEvent} />
      <section className="bg-[#0a0a1a] border-t border-white/5 py-3">
        <div className="max-w-7xl mx-auto px-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-400">
          <span className="flex items-center gap-1.5"><span className="text-green-400">✓</span> Sigurna kupovina</span>
          <span className="flex items-center gap-1.5"><span className="text-green-400">✓</span> Digitalne QR ulaznice</span>
          <span className="flex items-center gap-1.5"><span className="text-green-400">✓</span> Kartice · Apple Pay · Google Pay</span>
          <span className="flex items-center gap-1.5"><span className="text-green-400">✓</span> Podrška 24/7</span>
        </div>
      </section>
      <section className="bg-[#0a0a1a] py-6">
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
            {categories.map(c => <Link key={c.name} href={c.href} className="flex-shrink-0 flex flex-col items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-500/40 rounded-2xl px-4 py-3 min-w-[84px] transition-all duration-200"><span className="text-2xl">{c.icon}</span><span className="text-[11px] text-white/70 whitespace-nowrap">{c.name}</span></Link>)}
          </div>
        </div>
      </section>
      <section className="py-10 md:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex items-end justify-between mb-5">
            <div><h2 className="text-2xl font-bold tracking-tight">Istaknuti događaji</h2><p className="text-sm text-zinc-500 mt-1">Najbolji događaji u regiji</p></div>
            <Link href="/search" className="text-sm text-purple-600 font-medium hover:underline">Pogledaj sve →</Link>
          </div>
          {featuredEvent ? <div className="grid grid-cols-1 md:grid-cols-3 gap-5"><div className="md:col-span-1"><EventCard event={featuredEvent} /></div></div> : <p className="text-sm text-zinc-500 py-6">Trenutno nema objavljenih događaja.</p>}
        </div>
      </section>
      <section className="py-10 md:py-12 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex items-end justify-between mb-5"><div><h2 className="text-2xl font-bold tracking-tight">Nadolazeći događaji</h2><p className="text-sm text-zinc-500 mt-1">Što dolazi uskoro</p></div><Link href="/search" className="text-sm text-purple-600 font-medium hover:underline">Svi događaji →</Link></div>
          {upcoming.length ? <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{upcoming.map(event => <EventCard key={event.id} event={event} />)}</div> : <p className="text-sm text-zinc-500 py-6">Nema dodatnih nadolazećih događaja.</p>}
        </div>
      </section>
      <section className="py-12 md:py-14 bg-gradient-to-br from-indigo-950 via-purple-950 to-indigo-900 text-white">
        <div className="max-w-5xl mx-auto px-5 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1"><h2 className="text-3xl md:text-4xl font-bold leading-tight">Organizuješ događaj?</h2><p className="mt-3 text-white/75 text-lg">Objavi svoj događaj, prodaj ulaznice i dođi do hiljada posjetilaca širom Balkana.</p><Link href="/organizer" className="inline-block mt-5 bg-white text-purple-900 hover:bg-zinc-100 px-7 py-3 rounded-xl font-semibold text-sm shadow-lg">Postani organizator →</Link></div>
          <div className="w-full md:w-96"><img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=700&q=80" alt="Organizatorska platforma" className="rounded-2xl border border-white/10 shadow-2xl" /></div>
        </div>
      </section>
      <section className="py-12 md:py-14 bg-white">
        <div className="max-w-4xl mx-auto px-5 text-center">
          <h2 className="text-3xl font-bold">Balkan Events aplikacija</h2><p className="mt-3 text-zinc-500 text-lg">Svi događaji u tvom džepu. Pretraži, kupi ulaznice i prati omiljene izvođače.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-6 text-sm text-zinc-600"><span>✓ Brza i sigurna kupovina</span><span>✓ Digitalne ulaznice (QR)</span><span>✓ Personalizovane preporuke</span><span>✓ Obavijesti o omiljenim događajima</span></div>
          <div className="mt-7 flex flex-wrap justify-center gap-3"><AppStoreBadge /><GooglePlayBadge /></div>
          <p className="mt-4 text-xs text-zinc-400">Aplikacija je u razvoju. Dostupna uskoro.</p>
        </div>
      </section>
    </>
  );
}
