import { fetchEvents, formatDate, EventItem } from '@/lib/api';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const categories = [
  { name: 'Koncerti', icon: '♫', href: '/categories' },
  { name: 'Festivali', icon: '✳', href: '/categories' },
  { name: 'Sport', icon: '⚽', href: '/categories' },
  { name: 'Teatar', icon: '🎭', href: '/categories' },
  { name: 'Ostalo', icon: '▦', href: '/categories' },
];

function dateParts(value: string, timezone = 'Europe/Sarajevo') {
  const date = new Date(value);
  return {
    day: new Intl.DateTimeFormat('bs-BA', { day: '2-digit', timeZone: timezone }).format(date),
    month: new Intl.DateTimeFormat('bs-BA', { month: 'short', timeZone: timezone }).format(date).replace('.', '').toUpperCase(),
  };
}

function EventTile({ event }: { event: EventItem }) {
  const date = dateParts(event.start_at, event.timezone);
  return (
    <Link href={`/events/${event.slug}`} className="event-tile">
      <div className="event-tile-image">
        {event.image_url ? <img src={event.image_url} alt={event.title} /> : <div className="image-placeholder">BALKAN EVENTS</div>}
        <span className="date-stamp"><b>{date.day}</b><small>{date.month}</small></span>
      </div>
      <div className="event-tile-info">
        <h3>{event.title}</h3>
        <p><span>⌖</span>{event.city || 'Balkan'}</p>
        <p><span>▦</span>{formatDate(event.start_at, event.timezone)}</p>
        <span className="tile-cta">Detalji događaja <b>→</b></span>
      </div>
    </Link>
  );
}

export default async function Home() {
  const [popular, upcoming] = await Promise.all([
    fetchEvents('/events/popular?limit=8'),
    fetchEvents('/events/upcoming?limit=8'),
  ]);
  const all = [...popular, ...upcoming]
    .filter((event, index, list) => list.findIndex(item => item.id === event.id) === index)
    .filter(event => !/\bdemo\b/i.test(event.title) && !/\bdemo\b/i.test(event.slug));
  const featured = all.find(event => /željko|joksimović/i.test(event.title)) || all.find(event => event.is_featured) || all[0];
  const remaining = all.filter(event => event.id !== featured?.id);
  return (
    <div className="home-shell">
      {featured && (
        <section className="feature-hero">
          {featured.image_url && <img className="hero-photo" src={featured.image_url} alt="" />}
          <div className="hero-shade" />
          <div className="hero-content">
            <span className="hero-kicker">★ TOP DOGAĐAJ</span>
            <p className="hero-eyebrow">DOŽIVI NAJBOLJE DOGAĐAJE</p>
            <h1>{featured.title.replace(/\s+-\s+.*/, '')}</h1>
            <div className="hero-meta"><span>▦</span>{formatDate(featured.start_at, featured.timezone)} <i>•</i> {featured.city}</div>
            {featured.venue_name && <div className="hero-meta"><span>⌖</span>{featured.venue_name}</div>}
            <Link className="primary-cta" href={`/events/${featured.slug}`}>Kupi ulaznice <b>→</b></Link>
          </div>
          <div className="hero-dots"><i/><i/><i/></div>
        </section>
      )}

      <form action="/search" className="search-bar">
        <span>⌕</span><input name="q" placeholder="Pretraži događaje, izvođače..." /><button type="submit" aria-label="Pretraži">→</button>
      </form>

      <section className="category-row" aria-label="Kategorije događaja">
        {categories.map(category => <Link href={category.href} className="category-card" key={category.name}><b>{category.icon}</b><span>{category.name}</span></Link>)}
      </section>

      {featured && <section className="upcoming-section">
        <div className="section-heading"><h2><i/>Nadolazeći događaji</h2><Link href="/search">Svi događaji <b>→</b></Link></div>
        <EventTile event={featured} />
      </section>}

      {remaining.length > 0 && <section className="popular-section">
        <div className="section-heading"><h2>Popularni događaji</h2><Link href="/search">Svi događaji <b>→</b></Link></div>
        <div className="event-grid">{remaining.slice(0, 6).map(event => <EventTile key={event.id} event={event} />)}</div>
      </section>}

      <Link href="/search" className="regional-banner">
        <span>Doživi emocije<br/><em>uživo!</em></span><b>OTKRIJ DOGAĐAJE NA BALKANU →</b>
      </Link>
      {all.length === 0 && <p className="empty-state">Trenutno nema objavljenih događaja. Provjerite kasnije.</p>}
    </div>
  );
}
