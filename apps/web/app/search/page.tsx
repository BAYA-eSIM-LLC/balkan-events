'use client';

import { useState, useEffect, Suspense, FormEvent } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';
const CATEGORIES: Record<string, number> = {
  koncerti: 1, festivali: 2, sport: 3, teatar: 4, kultura: 5, nightlife: 6
};

function categoryId(value: string | null): number | undefined {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  if (CATEGORIES[normalized]) return CATEGORIES[normalized];
  const numeric = Number(normalized);
  return Number.isInteger(numeric) && numeric > 0 ? numeric : undefined;
}

function SearchContent() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const queryParam = params.get('q') || '';
  const cityParam = params.get('city') || '';
  const categoryParam = params.get('category') || '';

  // Keep the form in sync with URL changes, including browser back/forward.
  useEffect(() => {
    setQ(queryParam);
    setCity(cityParam);
  }, [queryParam, cityParam]);

  // Search only with filters supported by the existing public API.
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const urlParams = new URLSearchParams({ limit: '20', page: '1' });
        if (queryParam.trim()) urlParams.set('q', queryParam.trim());
        if (cityParam.trim()) urlParams.set('city', cityParam.trim());
        const catId = categoryId(categoryParam);
        if (catId) urlParams.set('category_id', String(catId));

        const response = await fetch(`${API}/events/search?${urlParams.toString()}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Pretraga nije uspjela (${response.status}).`);
        const data = await response.json();
        setResults(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setResults([]);
        setError('Došlo je do greške pri pretrazi. Pokušaj ponovo.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [queryParam, cityParam, categoryParam]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = new URLSearchParams(params.toString());
    if (q.trim()) next.set('q', q.trim()); else next.delete('q');
    if (city.trim()) next.set('city', city.trim()); else next.delete('city');
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const selectedCategory = categoryParam
    ? Object.keys(CATEGORIES).find(key => CATEGORIES[key] === categoryId(categoryParam)) || categoryParam
    : '';

  return (
    <div className="be-c be-c-search-page">
      <div className="be-c-search-container">
        <header className="be-c-search-header">
          <Link href="/" className="be-c-search-back" aria-label="Nazad na početnu">←</Link>
          <strong>Pretraga</strong>
          <span />
        </header>

        <section className="be-c-search-intro">
          <span className="be-c-eyebrow">BALKAN EVENTS</span>
          <h1>{selectedCategory ? selectedCategory.replace(/^\\w/, c => c.toUpperCase()) : 'Pronađi svoj događaj'}</h1>
          <p>Pretraži događaje po nazivu i gradu.</p>
        </section>

        <form className="be-c-search-form" onSubmit={submitSearch}>
          <label className="be-c-search-field">
            <span>Šta tražiš?</span>
            <input value={q} onChange={event => setQ(event.target.value)} placeholder="Događaj, izvođač..." />
          </label>
          <label className="be-c-search-field">
            <span>U kojem gradu?</span>
            <input value={city} onChange={event => setCity(event.target.value)} placeholder="Unesi grad..." />
          </label>
          <button type="submit" className="be-c-search-submit">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
            Pretraži
          </button>
        </form>

        <div className="be-c-search-results-heading">
          <h2>Rezultati</h2>
          {loading && <span>Učitavanje...</span>}
        </div>
        {error && <p className="be-c-search-error">{error}</p>}
        <div className="be-c-search-results">
          {results.map(event => (
            <Link key={event.id} href={`/events/${event.slug}`} className="be-c-search-result">
              {event.image_url
                ? <img src={event.image_url} alt="" />
                : <span className="be-c-search-result-placeholder" aria-hidden="true">BE</span>}
              <span className="be-c-search-result-copy">
                <strong>{event.title}</strong>
                <small>{[event.city, event.start_at ? new Date(event.start_at).toLocaleDateString('hr') : ''].filter(Boolean).join(' · ')}</small>
              </span>
              <span className="be-c-chevron" aria-hidden="true">›</span>
            </Link>
          ))}
          {!loading && !error && results.length === 0 && (
            <div className="be-c-search-empty">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
              <strong>Nema događaja</strong>
              <span>Pokušaj drugu pretragu ili grad.</span>
            </div>
          )}
        </div>
        <nav className="be-c-bottom-nav" aria-label="Brza navigacija">
          <Link href="/" ><span aria-hidden="true">⌂</span>Početna</Link>
          <Link href="/search" aria-current="page"><span aria-hidden="true">⌕</span>Pretraga</Link>
          <Link href="/cities"><span aria-hidden="true">◎</span>Gradovi</Link>
        </nav>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="be-c be-c-search-page"><div className="be-c-search-container">Učitavanje...</div></div>}>
      <SearchContent />
    </Suspense>
  );
}
