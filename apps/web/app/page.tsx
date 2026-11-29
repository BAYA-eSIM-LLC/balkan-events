import EventCard from '@/components/EventCard';
import { fetchEvents, EventItem } from '@/lib/api';
import Link from 'next/link';

function isDemo(event: EventItem) {
  return /(^|[-_\s])demo([-_\s]|$)/i.test(`${event.title} ${event.slug}`) ||
    /ovaj događaj se ne održava|služi samo za prikaz/i.test(event.short_description || '');
}

const categories = [
  { label: 'Koncerti', icon: '♫', query: 'koncert' },
  { label: 'Festivali', icon: '✳', query: 'festival' },
  { label: 'Sport', icon: '⚽', query: 'sport' },
  { label: 'Teatar', icon: '🎭', query: 'teatar' },
  { label: 'Ostalo', icon: '▦', query: 'kultura' },
];

export default async function Home() {
  const [popularRaw, upcomingRaw] = await Promise.all([
    fetchEvents('/events/popular?limit=20'),
    fetchEvents('/events/upcoming?limit=20'),
  ]);
  const popular = popularRaw.filter(e => !isDemo(e));
  const upcoming = upcomingRaw.filter(e => !isDemo(e));
  const featured = upcoming.find(e => e.is_featured) || popular[0] || upcoming[0];

  return (
    <div className="pb-12">
      <section className="be-shell pt-5 sm:pt-8">
        <div className="relative isolate min-h-[340px] overflow-hidden rounded-[30px] bg-[#241a1d] text-white shadow-xl sm:min-h-[390px]">
          {featured?.image_url && <img src={featured.image_url} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-60" />}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#211517]/95 via-[#542717]/80 to-[#9c431d]/65" />
          <div className="absolute -right-10 -top-12 -z-10 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="flex min-h-[340px] max-w-2xl flex-col justify-center p-7 sm:min-h-[390px] sm:p-12">
            <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#c65322] px-4 py-2 text-xs font-extrabold uppercase tracking-wider">✦ BALKAN EVENTS</span>
            <p className="text-xs font-bold uppercase tracking-[.24em] text-orange-200 sm:text-sm">Doživi najbolje događaje</p>
            <h1 className="mt-3 text-4xl font-black leading-[1.04] tracking-tight sm:text-6xl">{featured ? featured.title : 'Uživaj u najboljim događajima na Balkanu'}</h1>
            <p className="mt-4 max-w-xl text-base text-white/85 sm:text-xl">Koncerti · Festivali · Sport · Kultura</p>
            {featured && <p className="mt-4 text-sm text-white/80">{[featured.city, formatHeroDate(featured)].filter(Boolean).join(' · ')}</p>}
            <Link href="/search" className="mt-7 inline-flex w-fit items-center gap-3 rounded-full bg-[#c65322] px-7 py-4 text-base font-extrabold text-white shadow-lg shadow-black/20 hover:bg-[#a94018]">Pronađi događaje <span className="text-xl">→</span></Link>
          </div>
          <div className="absolute bottom-5 right-7 flex gap-2"><span className="h-2.5 w-8 rounded-full bg-orange-500"/><span className="h-2.5 w-2.5 rounded-full bg-white/50"/><span className="h-2.5 w-2.5 rounded-full bg-white/50"/></div>
        </div>
      </section>

      <section className="be-shell mt-7">
        <form action="/search" className="be-search">
          <span className="text-2xl text-[#20232a]">⌕</span>
          <input name="q" placeholder="Događaj, izvođač, grad" aria-label="Pretraži događaje" />
          <button type="submit">Pretraži</button>
        </form>
      </section>

      <section className="be-shell mt-6 grid grid-cols-5 gap-2 sm:gap-4">
        {categories.map(c => <Link key={c.label} href={`/search?q=${encodeURIComponent(c.query)}`} className="be-category px-1 py-3 text-center">
          <span className="text-3xl text-[#c65322] sm:text-4xl">{c.icon}</span><span className="text-[11px] sm:text-sm">{c.label}</span>
        </Link>)}
      </section>

      <section className="be-shell mt-10">
        <div className="mb-5 flex items-end justify-between border-b border-[#ded3ca]">
          <div className="flex gap-6 text-base font-bold sm:text-lg"><span className="border-b-[3px] border-[#c65322] pb-3 text-[#c65322]">Popularni</span><Link href="/search?date_preset=next30" className="pb-3 text-[#777] hover:text-[#c65322]">Uskoro</Link></div>
          <Link href="/search" className="pb-3 text-sm font-bold text-[#c65322] sm:text-base">Svi događaji →</Link>
        </div>
        <h2 className="be-section-title mb-3">Istraži događaje</h2>
        <p className="mb-6 max-w-2xl text-sm leading-6 text-[#626b78] sm:text-base">Pronađi ulaznice za koncerte, festivale i sportske događaje širom Balkana.</p>
        {popular.length ? <div className="grid gap-5 lg:grid-cols-2">{popular.slice(0, 8).map(e => <EventCard key={e.id} event={e} />)}</div> : <div className="rounded-3xl border border-[#e8d9cd] bg-white/70 p-8 text-center text-[#626b78]">Trenutno nema objavljenih događaja. Provjerite ponovo uskoro.</div>}
      </section>

      {upcoming.length > 0 && <section className="be-shell mt-12">
        <div className="mb-5 flex items-center justify-between"><h2 className="be-section-title">Nadolazeći događaji</h2><Link href="/search?date_preset=next30" className="text-sm font-bold text-[#c65322]">Svi događaji →</Link></div>
        <div className="grid gap-5 lg:grid-cols-2">{upcoming.slice(0, 8).map(e => <EventCard key={e.id} event={e} />)}</div>
      </section>}

      <section className="be-shell mt-12">
        <div className="rounded-[28px] bg-gradient-to-r from-[#17213d] to-[#4a3470] p-8 text-white shadow-xl sm:p-10">
          <h2 className="text-3xl font-black sm:text-4xl">Doživi emocije <span className="text-orange-400">uživo!</span></h2>
          <Link href="/search" className="mt-5 inline-block text-sm font-extrabold uppercase tracking-widest text-orange-300">Otkrij događaje na Balkanu →</Link>
        </div>
      </section>
    </div>
  );
}

function formatHeroDate(event: EventItem) {
  try { return new Date(event.start_at).toLocaleDateString('bs-BA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: event.timezone || 'Europe/Sarajevo' }); }
  catch { return ''; }
}
