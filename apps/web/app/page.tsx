import EventCard from '@/components/EventCard';
import HomeHeroCarousel from '@/components/HomeHeroCarousel';
import MobileBottomNav from '@/components/MobileBottomNav';
import FeaturedCountdown from '@/components/FeaturedCountdown';
import { fetchEvents, EventItem, formatDate } from '@/lib/api';
import Link from 'next/link';

function isDemo(event: EventItem) {
  return /(^|[-_\\s])demo([-_\\s]|$)/i.test(`${event.title} ${event.slug}`) ||
    /ovaj događaj se ne održava|služi samo za prikaz/i.test(event.short_description || '');
}

const categories = [
  { label: 'Koncerti', icon: '♫', query: 'koncerti' },
  { label: 'Festivali', icon: '✳', query: 'festivali' },
  { label: 'Sport', icon: '⚽', query: 'sport' },
  { label: 'Teatar', icon: '🎭', query: 'teatar' },
  { label: 'Kultura', icon: '✦', query: 'kultura' },
  { label: 'Noćni život', icon: '☾', query: 'nightlife' },
];

const cities = ['Mostar', 'Sarajevo', 'Beograd', 'Zagreb', 'Split'];

function ConcertIllustration() {
  return (
    <svg className="v5-art" viewBox="0 0 400 320" role="img" aria-label="Ilustracija ljudi koji sviraju i plešu na koncertu">
      <circle className="v5-sun" cx="200" cy="190" r="135" fill="#fbe3a6" />
      <circle className="v5-sun v5-sun-two" cx="200" cy="205" r="95" fill="#f8cd75" />
      <ellipse cx="200" cy="292" rx="180" ry="10" fill="#cdbfa8" />
      <g className="v5-person">
        <path d="M112 205L98 282M132 205L152 282" stroke="#34537a" strokeWidth="22" fill="none" strokeLinecap="round"/>
        <path d="M95 286h-14M155 286h14" stroke="#3b2c2a" strokeWidth="15" fill="none" strokeLinecap="round"/>
        <path d="M122 135L122 205" stroke="#2f8f83" strokeWidth="46" fill="none" strokeLinecap="round"/>
        <circle cx="122" cy="90" r="25" fill="#d99a6c"/><path d="M97 85Q114 56 147 81Q136 52 114 56Q95 62 97 85Z" fill="#33211c"/>
        <g className="v5-guitar"><circle cx="112" cy="190" r="30" fill="#b8562a"/><circle cx="137" cy="173" r="22" fill="#b8562a"/><circle cx="120" cy="184" r="9" fill="#3b1c12"/><path d="M138 172L192 130" stroke="#6b3a20" strokeWidth="10" fill="none" strokeLinecap="round"/></g>
        <path d="M142 140L180 166L174 144" stroke="#d99a6c" strokeWidth="13" fill="none" strokeLinecap="round"/>
      </g>
      <g className="v5-person v5-dancer">
        <path d="M268 205L252 250L262 282M290 205L322 248L348 258" stroke="#85508c" strokeWidth="22" fill="none" strokeLinecap="round"/>
        <path d="M260 287h-15M351 259l10 -9" stroke="#2f2830" strokeWidth="15" fill="none" strokeLinecap="round"/>
        <path d="M278 135L280 202" stroke="#ee7f3a" strokeWidth="46" fill="none" strokeLinecap="round"/>
        <circle cx="278" cy="90" r="25" fill="#8a5536"/><path d="M253 85Q270 56 303 81Q292 52 270 56Q251 62 253 85Z" fill="#17110f"/>
        <path className="v5-wave" d="M262 130L226 112L214 70M296 130L332 112L340 68" stroke="#8a5536" strokeWidth="13" fill="none" strokeLinecap="round"/>
        <circle cx="341" cy="60" r="12" fill="#f4b73e"/>
      </g>
      <text className="v5-note" x="40" y="150" fill="#ee7f3a">♪</text>
      <text className="v5-note v5-note-two" x="196" y="80" fill="#2f8f83">♫</text>
      <text className="v5-note v5-note-three" x="365" y="160" fill="#6d3f73">♪</text>
    </svg>
  );
}

export default async function Home() {
  const [popularRaw, upcomingRaw] = await Promise.all([
    fetchEvents('/events/popular?limit=20'),
    fetchEvents('/events/upcoming?limit=20'),
  ]);
  const popular = popularRaw.filter(e => !isDemo(e));
  const upcoming = upcomingRaw.filter(e => !isDemo(e));
  const allEvents = [...popular, ...upcoming.filter(e => !popular.some(p => p.id === e.id))];
  const featured = allEvents.find(e => e.is_featured) ||
    allEvents.find(e => /Željko Joksimović/i.test(e.title)) || allEvents[0] || null;

  return (
    <div className="be-v5-home">
      <section className="v5-hero">
        <div className="v5-hero-inner">
          <span className="v5-eyebrow">BALKAN EVENTS · DOŽIVI UŽIVO</span>
          <ConcertIllustration />
          <h1>Gdje idemo <span>večeras?</span></h1>
          <p>Pronađi koncert, festival ili predstavu i pripremi se za sljedeći izlazak.</p>
          <Link className="v5-button" href="/search">Istraži događaje <b>↗</b></Link>
          <div className="v5-hero-foot">KONCERTI <i>✦</i> FESTIVALI <i>✦</i> SPORT <i>✦</i> KULTURA</div>
        </div>
      </section>

      {featured && <section className="v5-featured v5-shell">
        <div className="v5-featured-copy">
          <span>IZDVOJENI DOGAĐAJ</span>
          <h2>{featured.title}</h2>
          <p>{[featured.city, featured.venue_name].filter(Boolean).join(' · ')}</p>
          <p>{formatDate(featured.start_at, featured.timezone)}</p>
          <FeaturedCountdown date={featured.start_at} />
          <Link href={`/events/${featured.slug}`}>Pogledaj događaj <b>↗</b></Link>
        </div>
        {featured.image_url && <div className="v5-featured-image"><img src={featured.image_url} alt={featured.title} /></div>}
      </section>}

      <main className="v5-shell">
        <form action="/search" role="search" className="v5-search">
          <label><span>ŠTA TRAŽIŠ?</span><input name="q" placeholder="Koncert, izvođač, festival..." aria-label="Naziv događaja ili izvođač" /></label>
          <label><span>GDJE?</span><input name="city" placeholder="Grad ili lokacija" aria-label="Grad ili lokacija" /></label>
          <button type="submit">⌕ Pretraži <b>↗</b></button>
        </form>
        <nav className="v5-city-chips" aria-label="Popularni gradovi"><span>Popularno:</span>{cities.map(city => <Link key={city} href={`/search?q=${encodeURIComponent(city)}`}>{city}</Link>)}</nav>

        <section className="v5-section">
          <div className="v5-heading"><div><span className="v5-kicker">TVOJ IZLAZAK POČINJE OVDJE</span><h2>Šta ti se radi?</h2></div><Link href="/categories">Sve kategorije <b>↗</b></Link></div>
          <div className="v5-categories">{categories.map((category, i) => <Link key={category.label} href={`/search?category=${encodeURIComponent(category.query)}`}><small>0{i + 1}</small><span>{category.icon}</span><strong>{category.label}</strong><b>↗</b></Link>)}</div>
        </section>

        <div className="v5-marquee" aria-hidden="true"><div>Koncerti <i>✦</i> Festivali <i>✦</i> Sport <i>✦</i> Teatar <i>✦</i> Kultura <i>✦</i> Noćni život <i>✦</i> Koncerti <i>✦</i> Festivali <i>✦</i> Sport <i>✦</i> Teatar <i>✦</i> Kultura <i>✦</i> Noćni život <i>✦</i></div></div>

        <section className="v5-section" id="dogadjaji">
          <div className="v5-heading"><div><span className="v5-kicker">DOGAĐAJI KOJI SE PAMTE</span><h2>Popularno ovog trenutka</h2><p>Odaberi svoj sljedeći nezaboravan izlazak.</p></div><Link href="/search">Svi događaji <b>↗</b></Link></div>
          {popular.length ? <div className="v5-events">{popular.slice(0, 6).map(event => <EventCard key={event.id} event={event} />)}</div> : <div className="v5-empty"><strong>Uskoro stižu novi događaji.</strong><span>Prati ponudu i pronađi svoj sljedeći doživljaj.</span><Link href="/search">Istraži događaje ↗</Link></div>}
        </section>

        <section className="v5-section">
          <div className="v5-heading"><div><span className="v5-kicker">DOŽIVI GRADOVE</span><h2>Izaberi grad</h2></div><Link href="/search">Svi gradovi <b>↗</b></Link></div>
          <div className="v5-cities">{cities.map((city, i) => <Link key={city} href={`/search?city=${encodeURIComponent(city)}`}><small>0{i + 1}</small><strong>{city}</strong><span>Otkrij događaje ↗</span></Link>)}</div>
        </section>

        <section className="v5-trust"><div><b>♧</b><span><strong>Sigurna kupovina</strong>Jednostavno i pouzdano plaćanje</span></div><div><b>▣</b><span><strong>E-ulaznica</strong>Ulaznica odmah nakon kupovine</span></div><div><b>✦</b><span><strong>Podrška 24/7</strong>Uvijek smo uz tebe</span></div><div><b>↗</b><span><strong>Sve na jednom mjestu</strong>Događaji širom Balkana</span></div></section>

        <section className="v5-esim"><div className="v5-esim-icon">▣</div><h2>Putuješ na događaj? Budi online čim stigneš.</h2><p>Uzmi BAYA eSIM prije puta i koristi mobilni internet u inostranstvu bez fizičke SIM kartice.</p><a href="https://bayaesim.com" target="_blank" rel="noopener noreferrer">Pogledaj eSIM <b>↗</b></a></section>

        <section className="v5-organizer"><span>ZA ORGANIZATORE</span><h2>Organizuješ događaj?</h2><p>Objavi događaj, prodaj ulaznice i dođi do posjetilaca širom Balkana.</p><Link href="/organizer">Postani organizator <b>↗</b></Link></section>

        <section className="v5-final"><span>TVOJ SLJEDEĆI IZLAZAK JE NA KLIK</span><h2>Vidimo se<br/>ispred bine.</h2><Link href="/search">Pronađi ulaznice <b>↗</b></Link></section>
      </main>
      <MobileBottomNav />
    </div>
  );
}
