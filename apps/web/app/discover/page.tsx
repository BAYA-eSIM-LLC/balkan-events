'use client';

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function DiscoverPage() {
  const { t, language } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const sentinel = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const dateLocale: Record<string, string> = { BS: 'bs-BA', HR: 'hr-HR', SRB: 'sr-RS', CG: 'sr-ME', MKD: 'mk-MK', SLO: 'sl-SI', ENG: 'en-US' };
  const formatDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(dateLocale[language] || 'bs-BA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Sarajevo' }).format(date);
  };

  const load = async (p: number, append: boolean) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError('');
    try {
      const r = await fetch(`${API}/events/discover?page=${p}&limit=12`);
      if (!r.ok) throw new Error(t('error'));
      const d = await r.json();
      if (!append) setData(d);
      setUpcoming(prev => {
        const base = append ? prev : (d.upcoming || []);
        if (!append) return base;
        const ids = new Set(base.map((x: any) => x.id));
        return [...base, ...(d.upcoming || []).filter((x: any) => !ids.has(x.id))];
      });
      setHasMore(!!d.has_more);
      setPage(p);
    } catch (e: any) {
      setError(e.message || t('error'));
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  };

  useEffect(() => { load(1, false); }, [language]);

  useEffect(() => {
    if (!sentinel.current || !hasMore) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !loadingRef.current) load(page + 1, true);
    }, { rootMargin: '200px' });
    obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [page, hasMore]);

  if (!data && loading) return <div className="p-8">{t("loadingEnglish")}</div>;
  if (error && !data) return <div className="p-8 text-red-600">{error}</div>;

  const Section = ({ title, items }: { title: string; items: any[] }) => (
    <section className="mb-8">
      <h2 className="text-xl font-semibold mb-3">{title}</h2>
      {items?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {items.map((e: any) => (
            <a key={e.id} href={`/events/${e.slug}`} className="border rounded p-3 hover:shadow">
              <div className="font-medium">{e.title}</div>
              <div className="text-xs text-gray-500">{e.city} · {formatDate(e.start_at)}</div>
            </a>
          ))}
        </div>
      ) : <p className="text-sm text-gray-500">{t("noEventsYet")}</p>}
    </section>
  );

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">{t("discoverTitle")}</h1>
      <Section title={t("popular")} items={data?.popular || []} />
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-3">{t("upcoming")}</h2>
        {upcoming.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {upcoming.map(e => (
              <a key={e.id} href={`/events/${e.slug}`} className="border rounded p-3">
                <div className="font-medium">{e.title}</div>
                <div className="text-xs text-gray-500">{e.city}</div>
              </a>
            ))}
          </div>
        ) : <p className="text-sm text-gray-500">{t("noUpcoming")}</p>}
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        {hasMore && <div ref={sentinel} className="h-8" />}
        {loading && <p className="text-sm text-gray-500 mt-2">{t("loadingEnglish")}</p>}
        {!hasMore && upcoming.length > 0 && <p className="text-xs text-gray-400 mt-2">{t("endOfList")}</p>}
      </section>
      <Section title={t("thisWeekend")} items={data?.this_weekend || []} />
      <Section title={t("recentlyAdded")} items={data?.recently_added || []} />
    </div>
  );
}
