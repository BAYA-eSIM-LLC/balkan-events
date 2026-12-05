'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-api';

type Stats = {
  users?: number; organizations?: number; events?: number; published_events?: number;
  pending_verifications?: number; open_support_tickets?: number; orders?: number;
  issued_tickets?: number; note?: string;
};
type AuditItem = { id?: number; action?: string; event?: string; created_at?: string; entity_type?: string; entity_id?: number };

const metrics: { label: string; key: keyof Stats; href: string; tone: string; glyph: string }[] = [
  { label: 'Korisnici', key: 'users', href: '/admin/users', tone: 'sky', glyph: '♙' },
  { label: 'Organizacije', key: 'organizations', href: '/admin/organizations', tone: 'violet', glyph: '▣' },
  { label: 'Svi događaji', key: 'events', href: '/admin/events', tone: 'gold', glyph: '✦' },
  { label: 'Objavljeni događaji', key: 'published_events', href: '/admin/events', tone: 'emerald', glyph: '◉' },
  { label: 'Narudžbe', key: 'orders', href: '/admin/orders', tone: 'blue', glyph: '▤' },
  { label: 'Izdate ulaznice', key: 'issued_tickets', href: '/admin/tickets', tone: 'orange', glyph: '▧' },
  { label: 'Otvoreni zahtjevi', key: 'open_support_tickets', href: '/admin/support', tone: 'rose', glyph: '♡' },
];
const toneClasses: Record<string, string> = {
  sky: 'text-sky-300 bg-sky-400/10 border-sky-300/20',
  violet: 'text-violet-300 bg-violet-400/10 border-violet-300/20',
  gold: 'text-amber-200 bg-amber-300/10 border-amber-300/20',
  emerald: 'text-emerald-300 bg-emerald-400/10 border-emerald-300/20',
  blue: 'text-blue-300 bg-blue-400/10 border-blue-300/20',
  orange: 'text-orange-300 bg-orange-400/10 border-orange-300/20',
  rose: 'text-rose-300 bg-rose-400/10 border-rose-300/20',
};
function number(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value.toLocaleString('bs-BA') : '—';
}
function Donut({ value, total, label, color }: { value: number; total: number; label: string; color: string }) {
  const safeTotal = Math.max(total, 0);
  const pct = safeTotal > 0 ? Math.min(100, Math.max(0, (value / safeTotal) * 100)) : 0;
  const circumference = 2 * Math.PI * 43;
  return <div className="flex items-center gap-5">
    <div className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label={label}>
        <circle cx="50" cy="50" r="43" fill="none" stroke="rgba(148,163,184,.13)" strokeWidth="10" />
        <circle cx="50" cy="50" r="43" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={(pct / 100) * circumference + ' ' + circumference} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black tracking-tight">{Math.round(pct)}%</span>
        <span className="text-[10px] text-slate-500">objavljeno</span>
      </div>
    </div>
    <div className="min-w-0 space-y-3">
      <div><p className="text-xs text-slate-500">Objavljeni događaji</p><p className="mt-1 text-2xl font-bold text-emerald-300">{number(value)}</p></div>
      <div><p className="text-xs text-slate-500">Ukupno događaja</p><p className="mt-1 text-lg font-semibold">{number(total)}</p></div>
      <p className="text-[11px] leading-relaxed text-slate-500">{safeTotal > 0 ? number(Math.max(0, safeTotal - value)) + ' događaja nije objavljeno' : 'Nema podataka za prikaz'}</p>
    </div>
  </div>;
}
function VolumeChart({ stats }: { stats: Stats }) {
  const items = [
    { label: 'Korisnici', value: stats.users ?? 0, color: '#38bdf8' },
    { label: 'Organizacije', value: stats.organizations ?? 0, color: '#a78bfa' },
    { label: 'Događaji', value: stats.events ?? 0, color: '#fbbf24' },
    { label: 'Narudžbe', value: stats.orders ?? 0, color: '#60a5fa' },
    { label: 'Ulaznice', value: stats.issued_tickets ?? 0, color: '#fb923c' },
  ];
  const max = Math.max(...items.map((x) => x.value), 1);
  return <div className="space-y-5">{items.map((item) => <div key={item.label}>
    <div className="mb-2 flex items-center justify-between gap-3 text-xs"><span className="text-slate-400">{item.label}</span><span className="font-semibold tabular-nums text-slate-200">{number(item.value)}</span></div>
    <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full transition-all duration-700" style={{ width: ((item.value / max) * 100) + '%', background: item.color, minWidth: item.value > 0 ? '5px' : '0' }} /></div>
  </div>)}</div>;
}
function actionLabel(action?: string) {
  const labels: Record<string, string> = {
    'payment.completed': 'Plaćanje uspješno završeno',
    'payment.checkout_created': 'Kreirana naplata',
    'order.created': 'Kreirana nova narudžba',
    'event.media.upload': 'Dodana medijska datoteka događaja',
    event_created: 'Kreiran događaj',
    event_submitted: 'Događaj poslan na odobrenje',
    'org.approved': 'Odobrena organizacija',
    'user.role_changed': 'Promijenjena uloga korisnika',
  };
  return action ? (labels[action] || action.replace(/[._]/g, ' ')) : 'Sistemska aktivnost';
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [finance, setFinance] = useState<any>(null);
  const [audit, setAudit] = useState<AuditItem[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const load = useCallback(async () => {
    setBusy(true); setError('');
    const results = await Promise.allSettled([
      adminFetch('/admin/dashboard'), adminFetch('/admin/finance/overview'), adminFetch('/admin/audit?page=1&page_size=8'),
    ]);
    if (results[0].status === 'fulfilled') setStats(results[0].value);
    else setError('Statistika nije dostupna: ' + String(results[0].reason));
    if (results[1].status === 'fulfilled') setFinance(results[1].value);
    if (results[2].status === 'fulfilled') {
      const payload = results[2].value;
      setAudit(Array.isArray(payload) ? payload : payload?.items || []);
    }
    setLastUpdated(new Date()); setBusy(false);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const published = stats?.published_events ?? 0;
  const allEvents = stats?.events ?? 0;
  const pendingShare = useMemo(() => !stats || !allEvents ? 0 : Math.max(0, allEvents - published), [stats, allEvents, published]);

  return <div className="space-y-6 pb-8">
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_top_right,rgba(245,190,65,.16),transparent_42%),linear-gradient(135deg,#17243a,#101a2b_65%,#111827)] p-5 md:p-8">
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-amber-300/10" />
      <div className="pointer-events-none absolute -right-7 -top-10 h-44 w-44 rounded-full border border-amber-300/10" />
      <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[.28em] text-amber-300 md:text-xs">BALKAN EVENTS · CONTROL CENTER</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">Pregled platforme</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">Centralna kontrola poslovanja, događaja, korisnika i aktivnosti sistema.</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-300"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> Sistemski podaci povezani</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right text-[11px] text-slate-500"><p>Posljednje osvježavanje</p><p className="mt-1 text-xs text-slate-300">{lastUpdated ? lastUpdated.toLocaleTimeString('bs-BA') : '—'}</p></div>
          <button onClick={() => void load()} disabled={busy} className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-amber-300/30 hover:bg-white/10 disabled:opacity-50">{busy ? 'Učitavanje…' : '↻ Osvježi'}</button>
        </div>
      </div>
    </section>

    {error && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">{error}</div>}

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => <Link href={metric.href} key={metric.key} className="group rounded-2xl border border-white/[0.09] bg-[#121d30] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-amber-300/30 hover:bg-[#17243a]">
        <div className="flex items-center justify-between"><span className="text-xs font-medium text-slate-400">{metric.label}</span><span className={'grid h-10 w-10 place-items-center rounded-xl border text-lg ' + toneClasses[metric.tone]}>{metric.glyph}</span></div>
        <div className="mt-4 flex items-end justify-between"><span className="text-3xl font-black tracking-tight tabular-nums">{busy && !stats ? '…' : number(stats?.[metric.key])}</span><span className="pb-1 text-xs text-slate-600 transition group-hover:text-amber-200">Pregled →</span></div>
      </Link>)}
    </section>

    <section className="grid gap-4 xl:grid-cols-5">
      <div className="rounded-2xl border border-white/[0.09] bg-[#121d30] p-5 xl:col-span-2">
        <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.2em] text-slate-500">STRUKTURA DOGAĐAJA</p><h2 className="mt-2 text-lg font-bold">Status objava</h2></div><span className="rounded-lg border border-emerald-300/15 bg-emerald-300/10 px-2.5 py-1.5 text-[10px] text-emerald-300">Udio objavljenih</span></div>
        <div className="mt-6"><Donut value={published} total={allEvents} label="Udio objavljenih događaja" color="#34d399" /></div>
        <div className="mt-6 flex flex-wrap gap-4 border-t border-white/[0.07] pt-4 text-xs"><span className="inline-flex items-center gap-2 text-slate-400"><i className="h-2 w-2 rounded-full bg-emerald-400" /> Objavljeni: {number(published)}</span><span className="inline-flex items-center gap-2 text-slate-400"><i className="h-2 w-2 rounded-full bg-slate-600" /> Ostali: {number(pendingShare)}</span></div>
      </div>
      <div className="rounded-2xl border border-white/[0.09] bg-[#121d30] p-5 xl:col-span-3">
        <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.2em] text-slate-500">PLATFORMA</p><h2 className="mt-2 text-lg font-bold">Pregled obima</h2><p className="mt-1 text-xs text-slate-500">Poređenje stvarnih brojača iz baze</p></div><span className="rounded-lg border border-sky-300/15 bg-sky-300/10 px-2.5 py-1.5 text-[10px] text-sky-300">Ukupno evidencija</span></div>
        <div className="mt-7">{stats ? <VolumeChart stats={stats} /> : <p className="py-10 text-center text-sm text-slate-500">Graf se prikazuje kada API dostavi podatke.</p>}</div>
      </div>
    </section>

    <section className="grid gap-4 xl:grid-cols-3">
      <div className="rounded-2xl border border-white/[0.09] bg-[#121d30] p-5 xl:col-span-2">
        <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.2em] text-slate-500">SISTEMSKI TOK</p><h2 className="mt-2 text-lg font-bold">Nedavne aktivnosti</h2><p className="mt-1 text-xs text-slate-500">Posljednji zapisi iz audit evidencije</p></div><Link href="/admin/audit" className="text-xs font-semibold text-amber-300 hover:text-amber-200">Cijela evidencija →</Link></div>
        <div className="mt-5">{audit.length ? audit.slice(0, 8).map((item, index) => <div key={item.id ?? index} className="flex gap-3 border-t border-white/[0.06] py-3 first:border-0">
          <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-amber-300/15 bg-amber-300/10 text-xs text-amber-200">•</div>
          <div className="min-w-0 flex-1"><p className="break-words text-sm font-medium text-slate-200">{actionLabel(item.action || item.event)}</p><p className="mt-1 text-[11px] text-slate-500">{item.entity_type ? item.entity_type + (item.entity_id ? ' #' + item.entity_id : '') + ' · ' : ''}{item.created_at ? new Date(item.created_at).toLocaleString('bs-BA') : 'Vrijeme nije dostupno'}</p></div>
        </div>) : <p className="py-8 text-sm text-slate-500">Nema dostupnih aktivnosti za prikaz.</p>}</div>
      </div>
      <div className="space-y-4">
        <div className="rounded-2xl border border-amber-300/20 bg-[linear-gradient(145deg,rgba(245,190,65,.12),rgba(18,29,48,.95)_65%)] p-5">
          <p className="text-[10px] font-bold tracking-[.2em] text-amber-200/70">ZAHTJEVI</p><h2 className="mt-2 text-lg font-bold">Organizacije na provjeri</h2>
          <div className="mt-4 flex items-end justify-between"><span className="text-5xl font-black tabular-nums text-amber-200">{number(stats?.pending_verifications)}</span><span className="mb-1 rounded-full bg-amber-200/10 px-3 py-1 text-[10px] text-amber-100">Čeka obradu</span></div>
          <Link href="/admin/organizations" className="mt-5 inline-flex rounded-xl bg-amber-300 px-4 py-3 text-xs font-bold text-slate-950 transition hover:bg-amber-200">Pregledaj zahtjeve →</Link>
        </div>
        <div className="rounded-2xl border border-white/[0.09] bg-[#121d30] p-5">
          <div className="flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.2em] text-slate-500">FINANSIJE</p><h2 className="mt-2 text-lg font-bold">Finansijski pregled</h2></div><Link href="/admin/finance" className="text-xs font-semibold text-amber-300">Detalji →</Link></div>
          <div className="mt-5 flex items-end justify-between"><div><p className="text-xs text-slate-500">Stavke u ledgeru</p><p className="mt-1 text-3xl font-black tabular-nums">{number(finance?.ledger_entries)}</p></div><div className="grid h-12 w-12 place-items-center rounded-full border-4 border-amber-300/30 text-lg text-amber-200">◈</div></div>
          <p className="mt-4 border-t border-white/[0.07] pt-3 text-[11px] leading-relaxed text-slate-500">Promet i isplate prikazuju se samo kada ih finansijski API stvarno dostavi. Nema izmišljenih iznosa.</p>
        </div>
      </div>
    </section>
    <p className="px-1 text-center text-[10px] text-slate-600">BALKAN EVENTS · Administratorski pregled · Podaci se učitavaju iz postojećeg API-ja</p>
  </div>;
}
