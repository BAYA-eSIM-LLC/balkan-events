'use client';

import { useEffect, useMemo, useState } from 'react';

type VenueItem = {
  id: string;
  name: string;
  city: string;
  country: string;
  country_name: string;
  type: string;
  source_url: string;
  is_imported: boolean;
  capacity: number | null;
  seating_plan_status: string;
};

const API = process.env.NEXT_PUBLIC_API_URL || '/api';
const TYPE_LABELS: Record<string, string> = {
  arena: 'Arena / sportska dvorana',
  stadium: 'Stadion',
  theatre: 'Pozorište / kulturni centar',
  concert_hall: 'Koncertna dvorana',
  convention: 'Kongresni centar',
  open_air: 'Otvoreni prostor',
};

export default function AdminVenueCatalog() {
  const [items, setItems] = useState<VenueItem[]>([]);
  const [countries, setCountries] = useState<{code:string;name:string}[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadCatalog() {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/admin/venues/catalog`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store',
      });
      if (!response.ok) throw new Error(response.status === 401 || response.status === 403
        ? 'Prijavite se administratorskim računom za pristup katalogu.'
        : `Učitavanje kataloga nije uspjelo (HTTP ${response.status}).`);
      const data = await response.json();
      setItems(data.items || []);
      setCountries(data.countries || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Greška pri učitavanju kataloga.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCatalog(); }, []);

  const filtered = useMemo(() => items.filter(item => {
    const matchesQuery = `${item.name} ${item.city} ${item.country_name}`.toLocaleLowerCase().includes(query.toLocaleLowerCase());
    return matchesQuery && (country === 'ALL' || item.country === country) && (type === 'ALL' || item.type === type);
  }), [items, query, country, type]);

  function toggle(id: string) {
    setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  }

  function selectVisible() {
    setSelected(current => Array.from(new Set([...current, ...filtered.filter(item => !item.is_imported).map(item => item.id)])));
  }

  async function importSelected() {
    if (!selected.length) return;
    setImporting(true);
    setError('');
    setNotice('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/admin/venues/catalog/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ venue_ids: selected }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || `Uvoz nije uspio (HTTP ${response.status}).`);
      setNotice(`Uvezeno: ${data.created_count}. Već je postojalo: ${data.skipped_count}. Objekti su dodani u katalog, ali podatke i tlocrt treba provjeriti.`);
      setSelected([]);
      await loadCatalog();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Uvoz nije uspio.');
    } finally {
      setImporting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] text-slate-900">
      <header className="bg-[#0b1020] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <a href="/admin" className="text-sm text-white/65 hover:text-white">← Administracija</a>
          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-400">BALKAN EVENTS · SUPER ADMIN</p>
              <h1 className="mt-2 text-3xl font-semibold">Katalog dvorana i objekata</h1>
              <p className="mt-2 max-w-2xl text-sm text-white/65">Početni regionalni katalog za arene, stadione, pozorišta, koncertne i kongresne prostore.</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3">
              <div className="text-2xl font-semibold">{items.length}</div>
              <div className="text-xs text-white/60">objekata u početnom katalogu</div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <strong>Važno – provjera prije objave:</strong> ovo su početni zapisi za otkrivanje i unos objekata. Kapacitet, tačna adresa, aktivnost objekta i numerisani plan sjedišta nisu automatski potvrđeni. Uvezeni objekti se ne dodjeljuju automatski događajima.
        </section>

        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
        {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">{notice}</div>}

        <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_190px_210px]">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Pretraži objekat, grad ili državu..." className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400" />
          <select value={country} onChange={e => setCountry(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm">
            <option value="ALL">Sve države</option>
            {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
          <select value={type} onChange={e => setType(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm">
            <option value="ALL">Sve vrste objekata</option>
            {Object.entries(TYPE_LABELS).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </section>

        <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="text-sm text-slate-600">Prikazano <strong>{filtered.length}</strong> od {items.length} objekata · Odabrano: <strong>{selected.length}</strong></div>
          <div className="flex flex-wrap gap-2">
            <button onClick={selectVisible} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50">Odaberi prikazane</button>
            <button onClick={() => setSelected([])} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50">Poništi izbor</button>
            <button onClick={importSelected} disabled={!selected.length || importing} className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-45">{importing ? 'Uvoz u toku…' : `Uvezi odabrano (${selected.length})`}</button>
          </div>
        </section>

        {loading ? <div className="rounded-2xl bg-white p-10 text-center text-slate-500">Učitavam katalog…</div> : (
          <section className="grid gap-3 md:grid-cols-2">
            {filtered.map(item => (
              <article key={item.id} className={`rounded-2xl border bg-white p-4 shadow-sm transition ${selected.includes(item.id) ? 'border-orange-400 ring-2 ring-orange-100' : 'border-slate-200'}`}>
                <div className="flex items-start gap-3">
                  <input aria-label={`Odaberi ${item.name}`} type="checkbox" checked={selected.includes(item.id)} disabled={item.is_imported} onChange={() => toggle(item.id)} className="mt-1 h-5 w-5 accent-orange-500 disabled:opacity-40" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold leading-snug">{item.name}</h2>
                      {item.is_imported && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">Već u katalogu</span>}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{item.city}, {item.country_name}</p>
                    <p className="mt-3 text-xs font-medium text-slate-600">{TYPE_LABELS[item.type] || item.type}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-600">Kapacitet: nije potvrđen</span>
                      <span className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-amber-800">Tlocrt: nije unesen</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium">
                      <a href={item.source_url} target="_blank" rel="noreferrer" className="text-blue-700 underline">Izvor za provjeru</a>
                      <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(item.name + ', ' + item.city)}`} target="_blank" rel="noreferrer" className="text-slate-600 underline">Pronađi na mapi</a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            {!filtered.length && <div className="rounded-2xl bg-white p-10 text-center text-slate-500 md:col-span-2">Nema rezultata za odabrane filtere.</div>}
          </section>
        )}
        <p className="pb-6 text-xs leading-relaxed text-slate-500">Početni popis je kurirani discovery katalog, a ne potpuni registar svih prostora na Balkanu. Svaki zapis treba provjeriti prije upotrebe. Javni direktoriji mogu biti nepotpuni ili zastarjeli; kapaciteti i planovi sjedišta se zato ne izmišljaju.</p>
      </div>
    </main>
  );
}
