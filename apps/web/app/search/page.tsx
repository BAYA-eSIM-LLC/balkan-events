'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import EventThumbnail from '@/components/EventThumbnail';
import BrandLogo from '@/components/BrandLogo';
import UserAccountLink from '@/components/UserAccountLink';
import { T, LanguageSwitcher, useI18n } from '@/lib/i18n';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';
type Category = { id: number; slug: string; name: string };

function SearchContent() {
  const { t, language } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [categoriesError, setCategoriesError] = useState(false);

  const queryParam = params.get('q') || '';
  const cityParam = params.get('city') || '';
  const categorySlug = params.get('category') || '';
  const pageParam = Math.max(1, Number(params.get('page') || '1') || 1);

  useEffect(() => {
    setQ(queryParam);
    setCity(cityParam);
  }, [queryParam, cityParam]);

  // Resolve category slugs through the existing public GET /categories endpoint.
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/categories`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Kategorije nisu dostupne.');
        return response.json();
      })
      .then(data => {
        setCategories(Array.isArray(data) ? data : []);
        setCategoriesLoaded(true);
      })
      .catch(error => {
        if (error instanceof Error && error.name === 'AbortError') return;
        setCategoriesError(true);
        setCategoriesLoaded(true);
      });
    return () => controller.abort();
  }, []);

  const updateUrl = useCallback((nextQ: string, nextCity: string, push = false) => {
    const next = new URLSearchParams(params.toString());
    if (nextQ.trim()) next.set('q', nextQ.trim()); else next.delete('q');
    if (nextCity.trim()) next.set('city', nextCity.trim()); else next.delete('city');
    next.delete('page');
    const query = next.toString();
    const href = query ? `${pathname}?${query}` : pathname;
    if (push) router.push(href, { scroll: false });
    else router.replace(href, { scroll: false });
  }, [params, pathname, router]);

  const resolvedCategory = categorySlug
    ? categories.find(category => category.slug === categorySlug)
    : undefined;
  const categoryUnknown = Boolean(categorySlug && categoriesLoaded && !resolvedCategory);

  useEffect(() => {
    if (!categoriesLoaded) return;
    if (categorySlug && (categoriesError || !resolvedCategory)) {
      setResults([]);
      setLoading(false);
      setError('');
      return;
    }
    if (categorySlug && !resolvedCategory) return;

    const controller = new AbortController();
    setLoading(true);
    setError('');

    const urlParams = new URLSearchParams({ page: String(pageParam), limit: '20' });
    if (queryParam.trim()) urlParams.set('q', queryParam.trim());
    if (cityParam.trim()) urlParams.set('city', cityParam.trim());
    if (resolvedCategory) urlParams.set('category_id', String(resolvedCategory.id));

    fetch(`${API}/events/search?${urlParams.toString()}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`Pretraga nije uspjela (${response.status}).`);
        return response.json();
      })
      .then(data => {
        if (!controller.signal.aborted) setResults(Array.isArray(data) ? data : data.results || []);
      })
      .catch(error => {
        if (error instanceof Error && error.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setResults([]);
          setError('Došlo je do greške pri pretrazi. Pokušaj ponovo.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [categoriesLoaded, categoriesError, categorySlug, resolvedCategory?.id, queryParam, cityParam, pageParam]);

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateUrl(q, city, true);
  };

  const categoryTitle = resolvedCategory?.name || (categorySlug ? 'Kategorija nije pronađena' : 'Pronađi svoj događaj');

  return (
    <div className="be-c be-c-search-page">
      <div className="be-c-search-container">
        <header className="be-c-search-header">
          <BrandLogo variant="home" />
          <strong><T k="search"/></strong>
          <div className="flex items-center gap-2"><LanguageSwitcher className="be-c-language" /><UserAccountLink /></div>
        </header>
        <section className="be-c-search-intro">
          <h1>{categoryTitle === "Pronađi svoj događaj" ? <T k="findEvent"/> : categoryTitle}</h1>
          <p><T k="searchDescription"/></p>
        </section>
        <form className="be-c-search-form" onSubmit={submitSearch}>
          <label className="be-c-search-field">
            <span><T k="whatSearch"/></span>
            <input value={q} onChange={event => { setQ(event.target.value); updateUrl(event.target.value, city); }} placeholder={t("eventArtist")} />
          </label>
          <label className="be-c-search-field">
            <span><T k="whichCity"/></span>
            <input value={city} onChange={event => { setCity(event.target.value); updateUrl(q, event.target.value); }} placeholder={t("enterCity")} />
          </label>
          <button type="submit" className="be-c-search-submit">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
            <T k="searchButton"/>
          </button>
        </form>
        <div className="be-c-search-results-heading">
          <h2><T k="results"/></h2>
          {(loading || (categorySlug && !categoriesLoaded)) && <span><T k="loading"/></span>}
        </div>
        {categoriesError && <p className="be-c-search-error">Nije moguće učitati kategorije. Pokušaj ponovo kasnije.</p>}
        {categoryUnknown && <p className="be-c-search-empty">Nepoznata kategorija: {categorySlug}</p>}
        {error && <p className="be-c-search-error">{error}</p>}
        <div className="be-c-search-results">
          {results.map(event => (
            <Link key={event.id} href={`/events/${event.slug}`} className="be-c-search-result">
              <EventThumbnail src={event.image_url} title={event.title} />
              <span className="be-c-search-result-copy">
                <strong>{event.title}</strong>
                <small>{[event.city, event.start_at ? new Date(event.start_at).toLocaleDateString(language === 'ENG' ? 'en-GB' : language === 'MKD' ? 'mk-MK' : language === 'SLO' ? 'sl-SI' : language === 'HR' ? 'hr-HR' : language === 'SRB' ? 'sr-Latn-RS' : 'bs-BA') : ''].filter(Boolean).join(' · ')}</small>
              </span>
              <span className="be-c-chevron" aria-hidden="true">›</span>
            </Link>
          ))}
          {!loading && !error && !categoryUnknown && !categoriesError && results.length === 0 && (
            <div className="be-c-search-empty">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
              <strong><T k="noEvents"/></strong>
              <span><T k="tryAnother"/></span>
            </div>
          )}
        </div>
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
