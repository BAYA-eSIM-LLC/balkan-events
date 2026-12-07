'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-api';

type Stats = {
  users?: number; organizations?: number; events?: number; published_events?: number;
  pending_verifications?: number; open_support_tickets?: number; orders?: number;
};
type Overview = {
  orders_total?: number; orders_paid?: number; orders_reserved?: number;
  orders_cancelled?: number; orders_refunded?: number; gross_revenue?: number;
  pos_revenue?: number; web_revenue?: number; tickets_issued?: number; tickets_used?: number;
  note?: string;
};
type Day = { date: string; tickets: number; revenue: number };
type EventRow = { event_id?: number; title?: string; orders?: number; revenue?: number };
type EventListItem = { country?: string; city?: string };
type OrgRow = { organization_id?: number; name?: string; orders?: number; revenue?: number };
type Finance = {
  gross_revenue?: number; platform_fee?: number; stripe_fee?: number;
  stripe_fee_unavailable?: number; total_refunds?: number; net_revenue?: number;
  orders_paid?: number; payments_count?: number; note?: string;
};
type Audit = { id?: number; action?: string; event?: string; created_at?: string };

const ACTION_LABEL: Record<string, string> = {
  'payment.completed': 'Uspješno plaćanje',
  'payment.checkout_created': 'Kreirana naplata',
  'order.created': 'Nova narudžba',
  'event.media.upload': 'Učitana fotografija događaja',
  'event.published': 'Događaj objavljen',
  'event.created': 'Novi događaj',
  'org.approved': 'Organizacija odobrena',
  'org.rejected': 'Organizacija odbijena',
  'user.password_reset_by_admin': 'Reset lozinke korisnika',
};

const PERIODS = [
  { id: 'today', label: 'Danas' },
  { id: '7d', label: '7 dana' },
  { id: '30d', label: '30 dana' },
  { id: 'this_month', label: 'Ovaj mjesec' },
];

function money(n?: number) {
  if (n == null || Number.isNaN(n)) return 'Nije dostupno';
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n);
}
function labelAction(a: Audit) {
  const key = a.action || a.event || '';
  return ACTION_LABEL[key] || key.replace(/[._]/g, ' ');
}

function Donut({ parts, center }: { parts: { value: number; color: string; label: string }[]; center: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  let offset = 0;
  const r = 36, c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0 -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="12" />
        {parts.map((p, i) => {
          const len = (p.value / total) * c;
          const el = <circle key={i} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="12" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} strokeLinecap="butt" />;
          offset += len;
          return el;
        })}
        <text x="50" y="50" textAnchor="middle" dominantBaseline="middle" className="fill-white text-[13px] font-black" transform="rotate(90 50 50)">{center}</text>
      </svg>
      <div className="space-y-1 text-[11px] text-slate-400">
        {parts.map(p => <div key={p.label} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: p.color }} />{p.label}: {p.value}</div>)}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [finance, setFinance] = useState<Finance | null>(null);
  const [days, setDays] = useState<Day[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [countries, setCountries] = useState<{ name: string; count: number }[]>([]);
  const [orgs, setOrgs] = useState<OrgRow[]>([]);
  const [period, setPeriod] = useState('30d');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let live = true;
    setBusy(true);
    Promise.allSettled([
      adminFetch('/dashboard'),
      adminFetch(`/analytics/overview?period=${period === "today" || period === "7d" || period === "30d" ? "this_month" : period}`),
      adminFetch(`/analytics/daily?period=${period}`),
      adminFetch('/analytics/by-event'),
      adminFetch('/audit?page=1&page_size=8'),
      adminFetch('/events?page=1&page_size=100'),
      adminFetch('/analytics/by-organizer'),
      adminFetch(`/finance/overview?period=${period === "this_month" ? "30d" : period}`),
    ]).then(r => {
      if (!live) return;
      if (r[0].status === 'fulfilled') setStats(r[0].value);
      else setError('Statistika nije dostupna.');
      if (r[1].status === 'fulfilled') setOverview(r[1].value);
      if (r[2].status === 'fulfilled') setDays(r[2].value?.days || []);
      if (r[3].status === 'fulfilled') setEvents(Array.isArray(r[3].value) ? r[3].value : (r[3].value?.items || []));
      if (r[4].status === 'fulfilled') setAudit(r[4].value?.items || r[4].value || []);
      if (r[5].status === 'fulfilled') {
        const items: EventListItem[] = r[5].value?.items || [];
        const map: Record<string, number> = {};
        items.forEach(e => { const c = (e.country || 'Nepoznato').trim() || 'Nepoznato'; map[c] = (map[c] || 0) + 1; });
        setCountries(Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count));
      }
      if (r[6].status === 'fulfilled') setOrgs(Array.isArray(r[6].value) ? r[6].value : []);
      if (r[7].status === 'fulfilled') setFinance(r[7].value);
    }).finally(() => { if (live) setBusy(false); });
    return () => { live = false; };
  }, [period]);

  const maxRev = useMemo(() => Math.max(1, ...days.map(d => d.revenue || 0)), [days]);
  const published = stats?.published_events ?? 0;
  const totalEvents = stats?.events ?? 0;
  const pendingEvents = Math.max(0, totalEvents - published);
  const paid = overview?.orders_paid ?? 0;
  const otherOrders = Math.max(0, (overview?.orders_total ?? 0) - paid);

  const tiles = [
    ['Korisnici', stats?.users, '/admin/users'],
    ['Organizacije', stats?.organizations, '/admin/organizations'],
    ['Događaji', stats?.events, '/admin/events'],
    ['Objavljeni', stats?.published_events, '/admin/events'],
    ['Na čekanju', pendingEvents, '/admin/events/moderation'],
    ['Narudžbe', stats?.orders, '/admin/orders'],
    ['Ulaznice', overview?.tickets_issued, '/admin/tickets'],
    ['Zahtjevi', stats?.open_support_tickets, '/admin/support'],
  ] as const;

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[.22em] text-amber-300/90">CONTROL CENTER</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-white md:text-3xl">Pregled platforme</h1>
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {PERIODS.map(p => (
            <button key={p.id} onClick={() => setPeriod(p.id)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs ${period === p.id ? 'bg-amber-300 text-slate-950 font-bold' : 'border border-white/10 text-slate-300'}`}>{p.label}</button>
          ))}
        </div>
      </div>
      {error && <p className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}

      <section className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {tiles.map(([label, value, href]) => (
          <Link key={label} href={href} className="rounded-xl border border-white/10 bg-[#111c2e] px-3 py-3 transition hover:border-amber-300/30">
            <p className="text-[11px] text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-black text-white">{busy ? '…' : (value ?? '—')}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
          <h2 className="text-sm font-bold">Status događaja</h2>
          <div className="mt-3">
            <Donut center={`${totalEvents ? Math.round((published / totalEvents) * 100) : 0}%`} parts={[{ value: published, color: '#E5AD54', label: 'Objavljeni' }, { value: pendingEvents, color: '#64748b', label: 'Ostali' }]} />
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
          <h2 className="text-sm font-bold">Status narudžbi</h2>
          <div className="mt-3">
            <Donut center={String(overview?.orders_total ?? '—')} parts={[{ value: paid, color: '#34d399', label: 'Plaćene' }, { value: otherOrders, color: '#fbbf24', label: 'Ostale' }]} />
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Finansije</h2>
            <Link href="/admin/finance" className="text-xs text-amber-300">Detalji →</Link>
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Bruto promet</span><span className="font-bold">{money(finance?.gross_revenue ?? overview?.gross_revenue)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Provizija platforme</span><span>{money(finance?.platform_fee)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Stripe naknade</span><span>{finance?.stripe_fee_unavailable ? `${money(finance.stripe_fee)} (${finance.stripe_fee_unavailable} nedostupno)` : money(finance?.stripe_fee)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Povrati</span><span>{money(finance?.total_refunds)}</span></div>
            <div className="flex justify-between border-t border-white/10 pt-2"><span className="text-slate-300">Neto</span><span className="font-bold text-amber-200">{money(finance?.net_revenue)}</span></div>
          </div>
          <p className="mt-3 text-[10px] text-slate-500">{finance?.note || 'Samo stvarni podaci iz baze. Nedostupne Stripe naknade nisu prikazane kao nula.'}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
        <h2 className="text-sm font-bold">Prodaja po danu</h2>
        {days.length ? (
          <div className="mt-4 flex h-28 items-end gap-1 overflow-x-auto">
            {days.slice(-30).map(d => (
              <div key={d.date} className="flex min-w-[14px] flex-1 flex-col items-center gap-1" title={`${d.date}: ${d.revenue} EUR / ${d.tickets} ulaznica`}>
                <div className="w-full rounded-t bg-amber-300/80" style={{ height: `${Math.max(4, (d.revenue / maxRev) * 96)}px` }} />
                <span className="hidden text-[9px] text-slate-500 md:block">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        ) : <p className="mt-3 text-sm text-slate-500">Nema dnevnih podataka za odabrano razdoblje.</p>}
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
          <h2 className="text-sm font-bold">Događaji po državi</h2>
          <div className="mt-3 space-y-2">
            {countries.slice(0, 8).map(c => (
              <div key={c.name} className="flex items-center justify-between text-sm">
                <span>{c.name}</span>
                <span className="font-bold text-amber-200">{c.count}</span>
              </div>
            ))}
            {!countries.length && <p className="text-sm text-slate-500">Nema podataka o državama.</p>}
          </div>
          <p className="mt-3 text-[10px] text-slate-500">Broj događaja iz stvarne liste. Karta nije dostupna jer nema geo-agregata.</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
          <h2 className="text-sm font-bold">Top organizatori</h2>
          <div className="mt-3 space-y-2">
            {orgs.slice(0, 6).map((o, i) => (
              <div key={o.organization_id ?? i} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate">{o.name || `Org #${o.organization_id}`}</span>
                <span className="shrink-0 font-bold text-amber-200">{money(o.revenue)}</span>
              </div>
            ))}
            {!orgs.length && <p className="text-sm text-slate-500">Nema podataka o organizatorima.</p>}
          </div>
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
          <h2 className="text-sm font-bold">Top događaji po prometu</h2>
          <div className="mt-3 space-y-2">
            {events.slice(0, 8).map((e, i) => (
              <div key={e.event_id ?? i} className="flex items-center justify-between gap-3 rounded-lg border border-white/5 px-3 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{e.title || `Događaj #${e.event_id ?? i + 1}`}</p>
                  <p className="text-[11px] text-slate-500">{e.orders ?? 0} narudžbi</p>
                </div>
                <span className="shrink-0 font-bold text-amber-200">{money(e.revenue)}</span>
              </div>
            ))}
            {!events.length && <p className="text-sm text-slate-500">Nema podataka o prodaji po događajima.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Aktivnosti</h2>
            <Link href="/admin/audit" className="text-xs text-amber-300">Sve →</Link>
          </div>
          <div className="mt-3 divide-y divide-white/5">
            {audit.slice(0, 8).map((a, i) => (
              <div key={a.id ?? i} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                <span>{labelAction(a)}</span>
                <span className="text-[11px] text-slate-500">{a.created_at ? new Date(a.created_at).toLocaleString('bs-BA', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</span>
              </div>
            ))}
            {!audit.length && <p className="py-4 text-sm text-slate-500">Nema zapisa.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
