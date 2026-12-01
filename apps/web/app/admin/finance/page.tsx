'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-api';

type FinanceOverview = { ledger_entries?:number; note?:string };
export default function FinancePage() {
  const [data,setData]=useState<FinanceOverview|null>(null);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(true);
  useEffect(()=>{
    adminFetch('/admin/finance/overview')
      .then(setData)
      .catch((e:any)=>setError(e.message||'Finansijski pregled nije dostupan.'))
      .finally(()=>setBusy(false));
  },[]);
  return <div className="max-w-5xl space-y-6">
    <div><p className="text-xs font-bold tracking-widest text-amber-300">POSLOVANJE</p><h1 className="mt-2 text-3xl font-black">Finansijski pregled</h1><p className="mt-1 text-sm text-slate-400">Samo podaci koje trenutno potvrđuje postojeći finansijski API.</p></div>
    {error&&<p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
    {busy&&<p className="text-sm text-slate-400">Učitavanje finansijskih podataka…</p>}
    {data&&<div className="grid gap-4 sm:grid-cols-2">
      <section className="rounded-2xl border border-white/10 bg-[#111c2e] p-5">
        <p className="text-xs uppercase tracking-wider text-slate-500">Broj stavki u ledgeru</p>
        <p className="mt-3 text-4xl font-black tabular-nums">{(data.ledger_entries??0).toLocaleString('bs-BA')}</p>
        <p className="mt-2 text-xs text-slate-500">Broj evidencija, ne iznos novca.</p>
      </section>
      <section className="rounded-2xl border border-white/10 bg-[#111c2e] p-5">
        <p className="text-xs uppercase tracking-wider text-slate-500">Finansijske operacije u panelu</p>
        <p className="mt-3 text-xl font-bold">Samo pregled</p>
        <p className="mt-2 text-xs text-slate-500">Nema kontrola za povrat, isplatu ili promjenu naplate.</p>
      </section>
    </div>}
    <section className="rounded-2xl border border-amber-300/20 bg-amber-300/5 p-5">
      <h2 className="font-bold text-amber-100">Finansijske kontrole su zaključane</h2>
      <p className="mt-2 text-sm leading-6 text-amber-100/80">{data?.note||'U ovom trenutku nisu dostupne potvrđene operacije isplate ili povrata.'}</p>
      <p className="mt-2 text-sm leading-6 text-slate-300">Ovaj modul je informativan. Ne omogućava povrat novca, isplate organizatorima, promjene salda ni izmjene Stripe postavki.</p>
    </section>
  </div>;
}
