import EventCard from '@/components/EventCard';
import { fetchEvents, EventItem } from '@/lib/api';
import Link from 'next/link';

function isDemo(event: EventItem) {
  return /(^|[-_\\s])demo([-_\\s]|$)/i.test(`${event.title} ${event.slug}`) ||
    /ovaj događaj se ne održava|služi samo za prikaz/i.test(event.short_description || '');
}

const HERO_IMAGE = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1800&q=85';

const categories = [
  { label: 'Koncerti', icon: '♫', query: 'koncert' },
  { label: 'Festivali', icon: '✳', query: 'festival' },
  { label: 'Sport', icon: '♜', query: 'sport' },
  { label: 'Teatar', icon: '♧', query: 'teatar' },
];

export default async function Home() {
  const [popularRaw, upcomingRaw] = await Promise.all([
    fetchEvents('/events/popular?limit=20'),
    fetchEvents('/events/upcoming?limit=20'),
  ]);
  const popular = popularRaw.filter(e => !isDemo(e));
  const upcoming = upcomingRaw.filter(e => !isDemo(e));

  return (
    <div className="be-home pb-14">
      <section className="be-shell pt-5 sm:pt-8">
        <div className="be-hero">
          <img src={HERO_IMAGE} alt="" className="be-hero-image" />
          <div className="be-hero-shade" />
          <div className="be-hero-content">
            <span className="be-hero-kicker">✦ BALKAN EVENTS</span>
            <p className="be-hero-eyebrow">Doživi najbolje događaje na Balkanu</p>
            <h1>Uživaj u najboljim događajima na Balkanu</h1>
            <p className="be-hero-subtitle">Koncerti · Festivali · Sport · Kultura</p>
            <Link href="/search" className="be-hero-button">Pronađi događaje <span>→</span></Link>
          </div>
          <div className="be-hero-dots" aria-hidden="true"><span/><span/><span/></div>
        </div>
      </section>

      <section className="be-shell mt-7 sm:mt-8">
        <form action="/search" role="search" className="be-search">
          <span className="be-search-icon" aria-hidden="true">⌕</span>
          <input name="q" placeholder="Događaj, izvođač, grad" aria-label="Pretraži događaje" />
          <button type="submit">Pretraži</button>
        </form>
      </section>

      <section className="be-shell mt-5 sm:mt-7">
        <div className="be-categories">
          {categories.map(c => (
            <Link key={c.label} href={`/search?q=${encodeURIComponent(c.query)}`} className="be-category">
              <span className="be-category-icon" aria-hidden="true">{c.icon}</span>
              <span>{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="be-shell mt-9 sm:mt-14">
        <div className="be-tabs">
          <div className="be-tab-list"><span className="be-tab-active">Popularni</span><Link href="/search?date_preset=next30">Uskoro</Link></div>
          <Link href="/search" className="be-all-events">Svi događaji <span>→</span></Link>
        </div>
        <h2 className="be-section-title mt-6">Istraži događaje</h2>
        <p className="be-section-copy">Pronađi ulaznice za koncerte, festivale i sportske događaje.</p>
        {popular.length ? (
          <div className="be-events-grid">{popular.slice(0, 8).map(e => <EventCard key={e.id} event={e} />)}</div>
        ) : (
          <div className="be-empty">Trenutno nema objavljenih događaja. Provjerite ponovo uskoro.</div>
        )}
      </section>

      {upcoming.length > 0 && <section className="be-shell mt-12">
        <div className="mb-5 flex items-center justify-between"><h2 className="be-section-title">Nadolazeći događaji</h2><Link href="/search?date_preset=next30" className="be-all-events">Svi događaji →</Link></div>
        <div className="be-events-grid">{upcoming.slice(0, 8).map(e => <EventCard key={e.id} event={e} />)}</div>
      </section>}
    </div>
  );
}
