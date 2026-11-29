import EventCard from '@/components/EventCard';
import { fetchEvents, EventItem } from '@/lib/api';
import Link from 'next/link';

const categories = [
  { label: 'Koncerti', symbol: '♫', query: 'koncerti', tone: 'music' },
  { label: 'Festivali', symbol: '✳', query: 'festivali', tone: 'festival' },
  { label: 'Sport', symbol: '⚽', query: 'sport', tone: 'sport' },
  { label: 'Teatar', symbol: '🎭', query: 'teatar', tone: 'theatre' },
  { label: 'Kultura', symbol: '✦', query: 'kultura', tone: 'culture' },
  { label: 'Noćni život', symbol: '☾', query: 'nocni-zivot', tone: 'night' },
];

const cities = [
  { name: 'Mostar', image: 'https://images.unsplash.com/photo-1601042879364-f3947d3f9c16?w=900&q=85' },
  { name: 'Sarajevo', image: 'https://images.unsplash.com/photo-1580137189272-c9379f8864fd?w=900&q=85' },
  { name: 'Beograd', image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=900&q=85' },
  { name: 'Zagreb', image: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900&q=85' },
  { name: 'Split', image: 'https://images.unsplash.com/photo-1555990793-da11153b2473?w=900&q=85' },
];

function isDemo(event: EventItem) {
  return /(^|[-_\\s])demo([-_\\s]|$)/i.test(`${event.title} ${event.slug}`) ||
    /ovaj događaj se ne održava|služi samo za prikaz/i.test(event.short_description || '');
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
}

function HeroIllustration() {
  return (
    <svg className="be-illustration" viewBox="0 0 620 440" role="img" aria-label="Ilustracija muzičara i plesača na koncertu">
      <circle cx="310" cy="220" r="176" fill="#ffe6a6" />
      <circle cx="310" cy="220" r="132" fill="#ffd27b" opacity=".8" />
      <ellipse cx="310" cy="365" rx="245" ry="17" fill="#b7a68d" opacity=".55" />
      <g transform="translate(110 70)">
        <circle cx="112" cy="58" r="34" fill="#d99a6b" />
        <path d="M78 54 Q80 5 119 10 Q145 14 147 47 Q120 24 78 54" fill="#251b19" />
        <rect x="80" y="94" width="66" height="145" rx="31" fill="#259d8b" />
        <path d="M92 222 L72 334 L102 334 L124 239 L145 334 L174 334 L145 218" fill="#315b8d" />
        <path d="M92 120 L45 176 L63 193 L115 153" fill="none" stroke="#d99a6b" strokeWidth="20" strokeLinecap="round" />
        <path d="M140 124 L194 169" fill="none" stroke="#d99a6b" strokeWidth="20" strokeLinecap="round" />
        <path d="M70 332 L48 341 Q43 353 58 355 L95 355 Q107 350 100 337 L96 331" fill="#2c2425" />
        <path d="M146 332 L164 341 Q178 352 166 355 L132 355 Q119 352 127 338 L133 331" fill="#2c2425" />
        <g transform="translate(15 160) rotate(-18)">
          <ellipse cx="48" cy="67" rx="52" ry="39" fill="#b6532e" />
          <circle cx="48" cy="67" r="12" fill="#281b19" />
          <path d="M83 42 L164 -20" stroke="#57331f" strokeWidth="15" strokeLinecap="round" />
          <path d="M35 31 L103 -24" stroke="#57331f" strokeWidth="12" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(340 55)">
        <circle cx="95" cy="58" r="34" fill="#8d573b" />
        <path d="M62 52 Q64 7 99 10 Q130 12 131 48 Q100 25 62 52" fill="#241816" />
        <rect x="64" y="94" width="66" height="151" rx="32" fill="#ef7b3d" />
        <path d="M78 231 L42 309 L65 328 L103 264 L151 319 L177 299 L131 226" fill="#7251a1" />
        <path d="M79 120 L25 80 L13 27" fill="none" stroke="#8d573b" strokeWidth="20" strokeLinecap="round" />
        <path d="M118 120 L169 88 L181 26" fill="none" stroke="#8d573b" strokeWidth="20" strokeLinecap="round" />
        <circle cx="184" cy="20" r="17" fill="#f5bc48" />
        <path d="M51 318 L30 335 Q23 349 39 350 L70 350 Q83 345 73 332 L65 322" fill="#2b2426" />
        <path d="M157 310 L180 315 Q194 324 182 337 L157 351 Q142 355 142 339 L147 321" fill="#2b2426" />
      </g>
      <g fill="#e88b60" fontSize="32" fontWeight="700"><text x="48" y="165">♪</text><text x="530" y="200" fill="#80518b">♫</text><text x="310" y="40" fill="#d9e4d8">♫</text></g>
    </svg>
  );
}

export default async function Home() {
  const [popularRaw, upcomingRaw] = await Promise.all([
    fetchEvents('/events/popular?limit=12'),
    fetchEvents('/events/upcoming?limit=12'),
  ]);
  const popular = popularRaw.filter(event => !isDemo(event));
  const upcoming = upcomingRaw.filter(event => !isDemo(event));
  const allEvents = [...upcoming, ...popular].filter((event, index, list) =>
    list.findIndex(candidate => candidate.id === event.id) === index
  );
  const featured = allEvents.find(event => normalize(event.title).includes('zeljko joksimovic')) ||
    allEvents.find(event => event.is_featured) || allEvents[0] || null;
  const displayEvents = (popular.length ? popular : upcoming)
    .filter(event => event.id !== featured?.id)
    .slice(0, 4);

  return (
    <div className="be-premium-home">
      <section className="be-warm-hero">
        <div className="be-warm-hero-inner">
          <div className="be-warm-hero-copy">
            <span className="be-warm-eyebrow">BALKAN EVENTS · DOŽIVI UŽIVO</span>
            <HeroIllustration />
            <h1>Gdje idemo<br /><em>večeras?</em></h1>
            <p>Pronađi koncert, festival ili predstavu i pripremi se za sljedeći izlazak.</p>
            <Link href="/search" className="be-warm-primary">Istraži događaje <span>↗</span></Link>
            <div className="be-category-marquee">KONCERTI <i>✦</i> FESTIVALI <i>✦</i> SPORT <i>✦</i> KULTURA</div>
          </div>
        </div>
      </section>

      {featured && (
        <section className="be-shell be-featured-event-wrap">
          <div className="be-featured-event">
            <div className="be-featured-event-image">
              <img src={featured.image_url || 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1400&q=85'} alt={featured.title} />
            </div>
            <div className="be-featured-event-copy">
              <span>IZDVOJENI DOGAĐAJ</span>
              <h2>{featured.title}</h2>
              <p>{[featured.venue_name, featured.city].filter(Boolean).join(' · ')}</p>
              <p>{new Date(featured.start_at).toLocaleString('bs-BA', { dateStyle: 'medium', timeStyle: 'short', timeZone: featured.timezone || 'Europe/Sarajevo' })}</p>
              <Link href={`/events/${featured.slug}`}>Pogledaj događaj <b>↗</b></Link>
            </div>
          </div>
        </section>
      )}

      <section className="be-shell be-home-search-section">
        <form action="/search" role="search" className="be-home-search">
          <label><span>ŠTA TRAŽIŠ?</span><input name="q" placeholder="Koncert, izvođač, festival..." aria-label="Naziv događaja ili izvođač" /></label>
          <div className="be-home-search-bottom">
            <label><span>GDJE?</span><input name="city" placeholder="Grad ili lokacija" aria-label="Grad ili lokacija" /></label>
            <button type="submit">⌕ Pretraži <b>↗</b></button>
          </div>
        </form>
        <div className="be-popular-cities"><span>Popularno:</span>{cities.slice(0,4).map(city => <Link key={city.name} href={`/search?city=${encodeURIComponent(city.name)}`}>{city.name}</Link>)}</div>
      </section>

      <section className="be-shell be-home-section">
        <div className="be-home-section-heading"><div><span>TVOJ IZLAZAK POČINJE OVDJE</span><h2>Šta te radi?</h2></div><Link href="/categories">Sve kategorije ↗</Link></div>
        <div className="be-home-categories">
          {categories.map((category, index) => (
            <Link key={category.label} href={`/search?q=${encodeURIComponent(category.query)}`} className={`be-home-category be-home-tone-${category.tone}`}>
              <small>0{index + 1}</small><span>{category.symbol}</span><strong>{category.label}</strong><b>↗</b>
            </Link>
          ))}
        </div>
      </section>

      <div className="be-category-ribbon" aria-hidden="true">✦ KONCERTI　 ✦ FESTIVALI　 ✦ SPORT　 ✦ TEATAR　 ✦ KULTURA　 ✦ NOĆNI ŽIVOT　 ✦</div>

      <section className="be-shell be-home-section">
        <div className="be-home-section-heading"><div><span>DOGAĐAJI KOJI SE PAMTE</span><h2>Popularno ovog trenutka</h2><p>Odaberi svoj sljedeći nezaboravan izlazak.</p></div><Link href="/search">Svi događaji ↗</Link></div>
        {displayEvents.length ? <div className="be-premium-events">{displayEvents.map(event => <EventCard key={event.id} event={event} />)}</div> : (
          <div className="be-premium-empty"><strong>Uskoro stižu novi događaji.</strong><span>Prati ponudu i pronađi svoj sljedeći doživljaj.</span><Link href="/search">Istraži događaje ↗</Link></div>
        )}
      </section>

      <section className="be-shell be-home-section be-home-cities-section">
        <div className="be-home-section-heading"><div><span>DOŽIVI GRADOVE</span><h2>Izaberi grad</h2></div><Link href="/search">Svi gradovi ↗</Link></div>
        <div className="be-home-cities">
          {cities.map(city => <Link key={city.name} href={`/search?city=${encodeURIComponent(city.name)}`} style={{ backgroundImage: `linear-gradient(0deg,rgba(12,15,22,.78),rgba(12,15,22,.04)),url("${city.image}")` }}><strong>{city.name}</strong><span>Otkrij događaje ↗</span></Link>)}
        </div>
      </section>

      <section className="be-shell be-home-benefits">
        <div><span>♧</span><strong>Sigurna kupovina</strong><small>Jednostavno i pouzdano plaćanje</small></div>
        <div><span>▣</span><strong>E-ulaznica</strong><small>Ulaznica odmah nakon kupovine</small></div>
        <div><span>✦</span><strong>Podrška 24/7</strong><small>Uvijek smo uz tebe</small></div>
        <div><span>↗</span><strong>Sve na jednom mjestu</strong><small>Događaji širom Balkana</small></div>
      </section>

      <section className="be-shell be-home-esim">
        <div><span className="be-home-promo-icon">▣</span><h2>Putuješ na događaj? Budi online čim stigneš.</h2><p>Uzmi BAYA eSIM prije puta i koristi mobilni internet u inostranstvu bez fizičke SIM kartice.</p><a href="https://bayaesim.com" target="_blank" rel="noopener noreferrer">Pogledaj eSIM <b>↗</b></a></div>
      </section>

      <section className="be-shell be-home-organizer">
        <span>ZA ORGANIZATORE</span><h2>Organizuješ događaj?</h2><p>Objavi događaj, prodaj ulaznice i dođi do posjetilaca širom Balkana.</p><Link href="/support">Postani organizator <b>↗</b></Link>
      </section>

      <section className="be-shell be-home-final-cta">
        <span>TVOJ SLJEDEĆI IZLAZAK JE NA KLIK</span><h2>Vidimo se<br />ispred bine.</h2><Link href="/search">Pronađi ulaznice <b>↗</b></Link>
      </section>
    </div>
  );
}
