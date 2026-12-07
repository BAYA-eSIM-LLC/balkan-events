'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-api';

type Overview = {
  gross_revenue?: number; platform_fee?: number; stripe_fee?: number;
  stripe_fee_unavailable?: number; total_refunds?: number; net_revenue?: number;
  orders_paid?: number; orders_refunded?: number; payments_count?: number;
  ledger_entries?: number; payouts_count?: number; note?: string; period?: string;
};
type Month = { month: string; orders: number; revenue: number };
type Ledger = { id?: number; entry_type?: string; amount?: number; currency?: string; description?: string; created_at?: string };
type Payout = { id?: number; organization?: string; amount?: number; currency?: string; status?: string; created_at?: string };

const PERIODS = [
  { id: 'today', label: 'Danas' },
  { id: '7d', label: '7 dana' },
  { id: '30d', label: '30 dana' },
  { id: 'all', label: 'Sve' },
];

function money(n?: number, c = 'EUR') {
  if (n == null || Number.isNaN(n)) return 'Nije dostupno';
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: c }).format(n);
}

export default function FinancePage() {
  const [period, setPeriod] = useState('all');
  const [data, setData] = useState<Overview | null>(null);
  const [months, setMonths] = useState<Month[]>([]);
  const [ledger, setLedger] = useState<Ledger[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let live = true;
    setBusy(true);
    Promise.allSettled([
      adminFetch(`/finance/overview?period=${period}`),
      adminFetch('/finance/monthly'),
      adminFetch('/finance/ledger?page=1&page_size=8'),
      adminFetch('/finance/payouts?page=1&page_size=8'),
    ]).then(r => {
      if (!live) return;
      if (r[0].status === 'fulfilled') setData(r[0].value);
      else setError('Finansijski pregled nije dostupan.');
      if (r[1].status === 'fulfilled') setMonths(r[1].value?.months || []);
      if (r[2].status === 'fulfilled') setLedger(r[2].value?.items || []);
      if (r[3].status === 'fulfilled') setPayouts(r[3].value?.items || []);
    }).finally(() => { if (live) setBusy(false); });
    return () => { live = false; };
  }, [period]);

  const max = Math.max(1, ...months.map(m => m.revenue || 0));
  const cards = [
    ['Bruto promet', money(data?.gross_revenue)],
    ['Provizija platforme', money(data?.platform_fee)],
    ['Stripe naknade', data?.stripe_fee_unavailable ? `${money(data.stripe_fee)} · ${data.stripe_fee_unavailable} nedostupno` : money(data?.stripe_fee)],
    ['Povrati', money(data?.total_refunds)],
    ['Neto', money(data?.net_revenue)],
    ['Plaćene narudžbe', String(data?.orders_paid ?? '—')],
  ] as const;

  return (
    <div className="max-w-5xl space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-amber-300">POSLOVANJE</p>
          <h1 className="mt-2 text-3xl font-black">Finansijski pregled</h1>
          <p className="mt-1 text-sm text-slate-400">Stvarni podaci iz baze. Pregled, bez isplata i povrata.</p>
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {PERIODS.map(p => (
            <button key={p.id} onClick={() => setPeriod(p.id)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs ${period === p.id ? 'bg-amber-300 font-bold text-slate-950' : 'border border-white/10 text-slate-300'}`}>{p.label}</button>
          ))}
        </div>
      </div>
      {error && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
      {busy && <p className="text-sm text-slate-400">Učitavanje finansijskih podataka…</p>}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-black tabular-nums text-white">{busy ? '…' : value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#111c2e] p-5">
        <h2 className="text-sm font-bold">Promet po mjesecu</h2>
        {months.length ? (
          <div className="mt-4 flex h-28 items-end gap-2 overflow-x-auto">
            {months.map(m => (
              <div key={m.month} className="flex min-w-[48px] flex-1 flex-col items-center gap-1" title={`${m.month}: ${m.revenue} EUR / ${m.orders} narudžbi`}>
                <div className="w-full rounded-t bg-amber-300/80" style={{ height: `${Math.max(6, (m.revenue / max) * 96)}px` }} />
                <span className="text-[10px] text-slate-500">{m.month.slice(5)}</span>
              </div>
            ))}
          </div>
        ) : <p className="mt-3 text-sm text-slate-500">Nema mjesečnih podataka.</p>}
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Ledger</h2>
            <span className="text-xs text-slate-500">{data?.ledger_entries ?? 0} stavki</span>
          </div>
          <div className="mt-3 divide-y divide-white/5">
            {ledger.map(e => (
              <div key={e.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate">{e.entry_type || 'stavka'}</p>
                  <p className="truncate text-[11px] text-slate-500">{e.description || '—'}</p>
                </div>
                <span className="shrink-0 font-bold">{money(e.amount, e.currency || 'EUR')}</span>
              </div>
            ))}
            {!ledger.length && <p className="py-3 text-sm text-slate-500">Nema ledger zapisa.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Isplate</h2>
            <span className="text-xs text-slate-500">{data?.payouts_count ?? 0} zahtjeva</span>
          </div>
          <div className="mt-3 divide-y divide-white/5">
            {payouts.map(p => (
              <div key={p.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate">{p.organization || `Isplata #${p.id}`}</p>
                  <p className="text-[11px] text-slate-500">{p.status}</p>
                </div>
                <span className="shrink-0 font-bold">{money(p.amount, p.currency || 'EUR')}</span>
              </div>
            ))}
            {!payouts.length && <p className="py-3 text-sm text-slate-500">Nema zahtjeva za isplatu.</p>}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-amber-300/20 bg-amber-300/5 p-5">
        <h2 className="font-bold text-amber-100">Finansijske kontrole su zaključane</h2>
        <p className="mt-2 text-sm leading-6 text-amber-100/80">Bruto uključuje plaćene i refundirane narudžbe. Neto = bruto − povrati − provizija − Stripe naknade. Nema dvostrukog obračuna.</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">Ovaj modul je informativan. Ne omogućava povrat novca, isplate organizatorima, promjene salda ni izmjene Stripe postavki.</p>
      </section>
    </div>
  );
}
