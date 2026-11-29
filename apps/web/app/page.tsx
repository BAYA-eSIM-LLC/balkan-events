import EventCard from '@/components/EventCard';
import HomeHeroCarousel from '@/components/HomeHeroCarousel';
import { fetchEvents, EventItem } from '@/lib/api';
import Link from 'next/link';

function isDemo(event: EventItem) {
  return /(^|[-_\s])demo([-_\s]|$)/i.test(`${event.title} ${event.slug}`) ||
    /ovaj događaj se ne održava|služi samo za prikaz/i.test(event.short_description || '');
}

const categories = [
  { label: 'Koncerti', icon: '♫', query: 'koncerti', tone: 'music' },
  { label: 'Festivali', icon: '✳', query: 'festivali', tone: 'festival' },
  { label: 'Sport', icon: '⚽', query: 'sport', tone: 'sport' },
  { label: 'Kultura', icon: '🎭', query: 'kultura', tone: 'culture' },
  { label: 'Porodica', icon: '♧', query: 'porodica', tone: 'family' },
  { label: 'Noćni život', icon: '✦', query: 'nightlife', tone: 'nightlife' },
  { label: 'Biznis', icon: '▣', query: 'biznis', tone: 'business' },
  { label: 'Ostalo', icon: '•••', query: 'ostalo', tone: 'other' },
];

const cities = [
  { name: 'Mostar', image: 'https://images.unsplash.com/photo-1637739436963-023a1e4fd0ec?w=900&q=85' },
  { name: 'Sarajevo', image: 'https://images.unsplash.com/photo-1625404669401-43fe454fe70c?w=900&q=85' },
  { name: 'Beograd', image: 'https://images.unsplash.com/photo-1632343084054-5b108ffb8be3?w=900&q=85' },
  { name: 'Zagreb', image: 'https://images.unsplash.com/photo-1730645612663-4c13badfc669?w=900&q=85' },
  { name: 'Split', image: 'https://images.unsplash.com/photo-1555990538-1149ac2dac44?w=900&q=85' },
];

export default async function Home() {
  const [popularRaw, upcomingRaw] = await Promise.all([
    fetchEvents('/events/popular?limit=20'),
    fetchEvents('/events/upcoming?limit=20'),
  ]);
  const popular = popularRaw.filter(e => !isDemo(e));
  const upcoming = upcomingRaw.filter(e => !isDemo(e));
  const upcomingDistinct = upcoming.filter(e => !popular.some(popularEvent => popularEvent.id === e.id));

  return (
    <div className="be-v22-home">
      <HomeHeroCarousel />

      <section className="be-v22-wrap be-v22-search-section">
        <form action="/search" role="search" className="be-v22-search">
          <label><span>ŠTA TRAŽIŠ?</span><input name="q" placeholder="Koncert, izvođač, festival..." aria-label="Naziv događaja ili izvođač" /></label>
          <label><span>GDJE?</span><input name="city" placeholder="Grad ili lokacija" aria-label="Grad ili lokacija" /></label>
          <button type="submit"><span>⌕</span> Pretraži događaje <b>↗</b></button>
        </form>
        <nav className="be-v22-popular-searches" aria-label="Popularne pretrage">
          <span>Popularno:</span>
          {cities.map(city => <Link key={city.name} href={`/search?q=${encodeURIComponent(city.name)}`}>{city.name}</Link>)}
        </nav>
      </section>

      <section className="be-v22-wrap be-v22-section">
        <div className="be-v22-section-heading">
          <div><span className="be-v22-kicker">TVOJ IZLAZAK POČINJE OVDJE</span><h2>Šta te pokreće?</h2></div>
          <Link href="/categories" className="be-v22-heading-link">Sve kategorije <b>↗</b></Link>
        </div>
        <div className="be-v22-categories">
          {categories.map((category, index) => (
            <Link key={category.label} href={`/search?category=${encodeURIComponent(category.query)}`} className={`be-v22-category be-v22-${category.tone}`}>
              <small>0{index + 1}</small><span>{category.icon}</span><strong>{category.label}</strong><b>↗</b>
            </Link>
          ))}
        </div>
      </section>

      <section className="be-v22-wrap be-v22-section">
        <div className="be-v22-section-heading be-v22-events-heading">
          <div><span className="be-v22-kicker">DOGAĐAJI KOJI SE PAMTE</span><h2>Popularno ovog trenutka</h2><p>Odaberi svoj sljedeći nezaboravan izlazak.</p></div>
          <Link href="/search" className="be-v22-heading-link">Svi događaji <b>↗</b></Link>
        </div>
        {popular.length ? <div className="be-v22-events">{popular.slice(0, 6).map(event => <EventCard key={event.id} event={event} />)}</div> : (
          <div className="be-v22-empty"><strong>Uskoro stižu novi događaji.</strong><span>Prati ponudu i pronađi svoj sljedeći doživljaj.</span><Link href="/search">Istraži događaje ↗</Link></div>
        )}
      </section>

      {upcomingDistinct.length > 0 && <section className="be-v22-wrap be-v22-section">
        <div className="be-v22-section-heading"><div><span className="be-v22-kicker">STAVI U KALENDAR</span><h2>Uskoro na Balkanu</h2></div><Link href="/search?date_preset=next30" className="be-v22-heading-link">Pogledaj sve <b>↗</b></Link></div>
        <div className="be-v22-events">{upcomingDistinct.slice(0, 3).map(event => <EventCard key={event.id} event={event} />)}</div>
      </section>}

      <section className="be-v22-wrap be-v22-section">
        <div className="be-v22-section-heading"><div><span className="be-v22-kicker">DOŽIVI GRADOVE</span><h2>Izdvojeni gradovi</h2></div><Link href="/cities" className="be-v22-heading-link">Svi gradovi <b>↗</b></Link></div>
        <div className="be-v22-cities">
          {cities.map(city => <Link key={city.name} href={`/search?q=${encodeURIComponent(city.name)}`} className="be-v22-city" style={{ backgroundImage: `linear-gradient(180deg,rgba(0,0,0,.02) 15%,rgba(0,0,0,.72) 100%),url("${city.image}")` }}><strong>{city.name}</strong><span>Otkrij događaje ↗</span></Link>)}
        </div>
      </section>

      <section className="be-v22-wrap be-v22-trust">
        <div><b>♧</b><span><strong>Sigurna kupovina</strong>Jednostavno i pouzdano plaćanje</span></div>
        <div><b>▣</b><span><strong>E-ulaznica</strong>Ulaznica odmah nakon kupovine</span></div>
        <div><b>✦</b><span><strong>Podrška 24/7</strong>Uvijek smo uz tebe</span></div>
        <div><b>↗</b><span><strong>Sve na jednom mjestu</strong>Događaji širom Balkana</span></div>
      </section>

      <section className="be-v22-wrap be-v22-esim">
        <div className="be-v22-esim-icon">▣</div>
        <div><h2>Putuješ na događaj? Budi online čim stigneš.</h2><p>Uzmi BAYA eSIM prije puta i koristi mobilni internet u inostranstvu bez fizičke SIM kartice.</p></div>
        <a href="https://bayaesim.com/?utm_source=balkanevents&utm_medium=web&utm_campaign=home_strip" target="_blank" rel="noopener noreferrer">Pogledaj eSIM <b>↗</b></a>
      </section>

      <section className="be-v22-wrap be-v22-organizer">
        <div><span>ZA ORGANIZATORE</span><h2>Organizuješ događaj?</h2><p>Objavi događaj, prodaj ulaznice i dođi do posjetilaca širom Balkana.</p></div>
        <Link href="/organizer">Postani organizator <b>↗</b></Link>
      </section>

      <section className="be-v22-wrap be-v22-final-cta">
        <span>TVOJ SLJEDEĆI IZLAZAK JE NA KLIK</span><h2>Vidimo se<br />ispred bine.</h2><Link href="/search">Pronađi ulaznice <b>↗</b></Link>
      </section>
    </div>
  );
}
