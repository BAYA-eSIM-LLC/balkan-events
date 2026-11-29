import EventCard from '@/components/EventCard';
import { fetchEvents, EventItem } from '@/lib/api';
import Link from 'next/link';

function isDemo(event: EventItem) {
  return /(^|[-_\\s])demo([-_\\s]|$)/i.test(`${event.title} ${event.slug}`) ||
    /ovaj događaj se ne održava|služi samo za prikaz/i.test(event.short_description || '');
}

const categories = [
  { label: 'Koncerti', icon: '♫', query: 'koncert', tone: 'music' },
  { label: 'Festivali', icon: '✳', query: 'festival', tone: 'festival' },
  { label: 'Sport', icon: '⚽', query: 'sport', tone: 'sport' },
  { label: 'Teatar', icon: '🎭', query: 'teatar', tone: 'theatre' },
  { label: 'Kultura', icon: '✦', query: 'kultura', tone: 'culture' },
];

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1400&q=85';

export default async function Home() {
  const [popularRaw, upcomingRaw] = await Promise.all([
    fetchEvents('/events/popular?limit=20'),
    fetchEvents('/events/upcoming?limit=20'),
  ]);
  const popular = popularRaw.filter(e => !isDemo(e));
  const upcoming = upcomingRaw.filter(e => !isDemo(e));
  // Avoid showing the same event again in the upcoming section when it is already popular.
  const upcomingDistinct = upcoming.filter(e => !popular.some(popularEvent => popularEvent.id === e.id));
  const featured = upcoming.find(e => e.is_featured) || popular[0] || upcoming[0];
  const heroImage = featured?.image_url || FALLBACK_IMAGE;

  return (
    <div className="be-home be-premium-home">
      <section className="be-premium-hero">
        <div className="be-premium-hero-glow" />
        <div className="be-premium-shell be-premium-hero-grid">
          <div className="be-premium-hero-copy">
            <span className="be-premium-eyebrow"><i /> DISCOVER · BOOK · EXPERIENCE</span>
            <h1>Balkan.<br />Tvoj ritam.<br /><em>Tvoj događaj.</em></h1>
            <p>Najbolji koncerti, festivali, sport i kultura. Pronađi svoje mjesto tamo gdje se stvaraju uspomene.</p>
            <div className="be-premium-actions">
              <Link href="/search" className="be-premium-primary">Istraži događaje <span>↗</span></Link>
              <Link href="/categories" className="be-premium-secondary">Otkrij kategorije <span>→</span></Link>
            </div>
            <div className="be-premium-trust"><span /> Događaji širom Balkana, na jednom mjestu</div>
          </div>
          <div className="be-premium-feature">
            <div className="be-premium-feature-image">
              <img src={heroImage} alt={featured?.title || 'Događaji uživo na Balkanu'} />
              <span className="be-premium-feature-label"><i /> IZDVOJENO</span>
              <span className="be-premium-feature-index">01 / BALKAN EVENTS</span>
            </div>
            {featured ? (
              <Link href={`/events/${featured.slug}`} className="be-premium-feature-info">
                <div><span>SLJEDEĆI DOŽIVLJAJ</span><strong>{featured.title}</strong><small>{[featured.city, featured.country].filter(Boolean).join(' · ') || 'Balkan'} · {formatHeroDate(featured)}</small></div>
                <b>↗</b>
              </Link>
            ) : (
              <div className="be-premium-feature-info"><div><span>USKORO</span><strong>Novi događaji stižu</strong><small>Prati ponudu BALKAN EVENTS platforme</small></div></div>
            )}
          </div>
        </div>
        <div className="be-premium-hero-bottom"><span>01</span><span className="be-premium-line" /><span>PRONAĐI SVOJ SLJEDEĆI DOŽIVLJAJ</span></div>
      </section>

      <section className="be-premium-shell be-premium-search-section">
        <form action="/search" role="search" className="be-premium-search">
          <label><span>ŠTA TRAŽIŠ?</span><input name="q" placeholder="Koncert, izvođač, festival..." aria-label="Naziv događaja ili izvođač" /></label>
          <label><span>GDJE?</span><input name="city" placeholder="Grad ili lokacija" aria-label="Grad ili lokacija" /></label>
          <button type="submit"><span>⌕</span> Pretraži događaje <b>↗</b></button>
        </form>
      </section>

      <section className="be-premium-shell be-premium-section">
        <div className="be-premium-section-head">
          <div><span className="be-premium-kicker">TVOJ IZLAZAK POČINJE OVDJE</span><h2>Šta te pokreće?</h2></div>
          <Link href="/categories">Sve kategorije <b>↗</b></Link>
        </div>
        <div className="be-premium-categories">
          {categories.map((c, index) => (
            <Link key={c.label} href={`/search?q=${encodeURIComponent(c.query)}`} className={`be-premium-category be-tone-${c.tone}`}>
              <span className="be-premium-category-number">0{index + 1}</span>
              <span className="be-premium-category-icon">{c.icon}</span>
              <strong>{c.label}</strong><b>↗</b>
            </Link>
          ))}
        </div>
      </section>

      <section className="be-premium-shell be-premium-section">
        <div className="be-premium-section-head">
          <div><span className="be-premium-kicker">DOGAĐAJI KOJI SE PAMTE</span><h2>Popularno ovog trenutka</h2><p>Odaberi svoj sljedeći nezaboravan izlazak.</p></div>
          <Link href="/search">Svi događaji <b>↗</b></Link>
        </div>
        {popular.length ? (
          <div className="be-premium-events">{popular.slice(0, 6).map(e => <EventCard key={e.id} event={e} />)}</div>
        ) : (
          <div className="be-premium-empty"><strong>Uskoro stižu novi događaji.</strong><span>Prati ponudu i pronađi svoj sljedeći doživljaj.</span><Link href="/search">Istraži događaje ↗</Link></div>
        )}
      </section>

      {upcomingDistinct.length > 0 && <section className="be-premium-shell be-premium-section be-premium-upcoming">
        <div className="be-premium-section-head"><div><span className="be-premium-kicker">STAVI U KALENDAR</span><h2>Uskoro na Balkanu</h2></div><Link href="/search?date_preset=next30">Pogledaj sve <b>↗</b></Link></div>
        <div className="be-premium-events">{upcomingDistinct.slice(0, 3).map(e => <EventCard key={e.id} event={e} />)}</div>
      </section>}

      <section className="be-premium-shell be-premium-cta-wrap">
        <div className="be-premium-cta"><span>TVOJ SLJEDEĆI IZLAZAK JE NA KLIK</span><h2>Vidimo se<br />ispred bine.</h2><Link href="/search">Pronađi ulaznice <b>↗</b></Link><div className="be-premium-cta-mark">B.</div></div>
      </section>
    </div>
  );
}

function formatHeroDate(event: EventItem) {
  try { return new Date(event.start_at).toLocaleDateString('bs-BA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: event.timezone || 'Europe/Sarajevo' }); }
  catch { return ''; }
}
