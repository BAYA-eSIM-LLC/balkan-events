import EventCard from '@/components/EventCard';
import { fetchEvents, EventItem } from '@/lib/api';
import Link from 'next/link';

function isDemo(event: EventItem) {
  return /(^|[-_\\s])demo([-_\\s]|$)/i.test(`${event.title} ${event.slug}`) ||
    /ovaj događaj se ne održava|služi samo za prikaz/i.test(event.short_description || '');
}

const categories = [
  { label: 'Koncerti', icon: '♫', query: 'koncert' },
  { label: 'Festivali', icon: '✳', query: 'festival' },
  { label: 'Sport', icon: '⚽', query: 'sport' },
  { label: 'Teatar', icon: '🎭', query: 'teatar' },
  { label: 'Kultura', icon: '✦', query: 'kultura' },
];

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1400&q=85';

export default async function Home() {
  const [popularRaw, upcomingRaw] = await Promise.all([
    fetchEvents('/events/popular?limit=20'),
    fetchEvents('/events/upcoming?limit=20'),
  ]);
  const popular = popularRaw.filter(e => !isDemo(e));
  const upcoming = upcomingRaw.filter(e => !isDemo(e));
  const featured = upcoming.find(e => e.is_featured) || popular[0] || upcoming[0];

  return (
    <div className="be-home pb-16">
      <section className="be-shell pt-5 sm:pt-8">
        <div className="be-hero-v2">
          <div className="be-hero-copy">
            <span className="be-eyebrow"><i /> BALKAN EVENTS · DOŽIVLJAJI UŽIVO</span>
            <h1>Pronađi događaj koji ćeš <em>pamtiti.</em></h1>
            <p>Najbolji koncerti, festivali, sport i kultura — sve ulaznice na jednom mjestu.</p>
            <div className="be-hero-actions">
              <Link href="/search" className="be-primary-button">Istraži događaje <span>↗</span></Link>
              <Link href="/categories" className="be-text-link">Pregled kategorija</Link>
            </div>
            <div className="be-hero-proof"><span className="be-proof-dot" /> Otkrij događaje širom Balkana</div>
          </div>
          <div className="be-hero-visual">
            <img src={featured?.image_url || FALLBACK_IMAGE} alt={featured?.title || 'Publika na koncertu'} />
            <div className="be-image-overlay" />
            <div className="be-image-tag">IZDVOJENO</div>
            {featured ? (
              <Link href={`/events/${featured.slug}`} className="be-feature-caption">
                <span>{[featured.city, featured.country].filter(Boolean).join(', ') || 'Balkan'} · {formatHeroDate(featured)}</span>
                <strong>{featured.title}</strong>
                <b>Detalji događaja <i>↗</i></b>
              </Link>
            ) : (
              <div className="be-feature-caption"><span>MUZIKA · SPORT · KULTURA</span><strong>Doživi najbolje trenutke uživo</strong></div>
            )}
          </div>
        </div>
      </section>

      <section className="be-shell be-search-wrap">
        <form action="/search" role="search" className="be-search-v2">
          <label><span>ŠTA TE ZANIMA?</span><input name="q" placeholder="Naziv događaja, izvođač..." aria-label="Naziv događaja ili izvođač" /></label>
          <div className="be-search-divider" />
          <label><span>GDJE?</span><input name="city" placeholder="Grad ili lokacija" aria-label="Grad ili lokacija" /></label>
          <button type="submit"><span>⌕</span> Pretraži</button>
        </form>
      </section>

      <section className="be-shell mt-12 sm:mt-16">
        <div className="be-section-heading">
          <div><span className="be-section-kicker">PRONAĐI SVOJ DOŽIVLJAJ</span><h2>Istraži po kategoriji</h2></div>
          <Link href="/categories" className="be-heading-link">Sve kategorije <span>↗</span></Link>
        </div>
        <div className="be-category-row">
          {categories.map(c => (
            <Link key={c.label} href={`/search?q=${encodeURIComponent(c.query)}`} className="be-category-v2">
              <span>{c.icon}</span><strong>{c.label}</strong><i>↗</i>
            </Link>
          ))}
        </div>
      </section>

      <section className="be-shell mt-14 sm:mt-20">
        <div className="be-section-heading be-events-heading">
          <div><span className="be-section-kicker">NE PROPUSTI</span><h2>Popularni događaji</h2><p>Odaberi svoj sljedeći nezaboravan izlazak.</p></div>
          <Link href="/search" className="be-heading-link">Svi događaji <span>↗</span></Link>
        </div>
        {popular.length ? (
          <div className="be-events-grid-v2">{popular.slice(0, 8).map(e => <EventCard key={e.id} event={e} />)}</div>
        ) : (
          <div className="be-empty-v2"><strong>Uskoro stižu novi događaji.</strong><span>Prati ponudu i pronađi svoj sljedeći doživljaj.</span><Link href="/search">Istraži događaje ↗</Link></div>
        )}
      </section>

      {upcoming.length > 0 && <section className="be-shell mt-14 sm:mt-20">
        <div className="be-section-heading"><div><span className="be-section-kicker">REZERVIŠI DATUM</span><h2>Uskoro na Balkanu</h2></div><Link href="/search?date_preset=next30" className="be-heading-link">Pogledaj sve <span>↗</span></Link></div>
        <div className="be-events-grid-v2">{upcoming.slice(0, 4).map(e => <EventCard key={e.id} event={e} />)}</div>
      </section>}

      <section className="be-shell mt-16 sm:mt-24">
        <div className="be-bottom-cta"><div><span>SPREMAN ZA DOBAR PROVOD?</span><h2>Vidimo se na događaju.</h2></div><Link href="/search">Pronađi ulaznice <b>↗</b></Link></div>
      </section>
    </div>
  );
}

function formatHeroDate(event: EventItem) {
  try { return new Date(event.start_at).toLocaleDateString('bs-BA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: event.timezone || 'Europe/Sarajevo' }); }
  catch { return ''; }
}
