'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-api';

type Organization = {
  id:number; name:string; slug?:string|null; email?:string|null; phone?:string|null;
  legal_form?:string|null; registration_number?:string|null; vat_number?:string|null;
  address?:string|null; postal_code?:string|null; website?:string|null;
  description?:string|null; contact_person?:string|null; org_type?:string|null;
  verification_status:string; submitted_at?:string|null;
};

export default function OrganizationsAdmin() {
  const [data,setData]=useState<Organization[]>([]);
  const [error,setError]=useState('');
  const [busyId,setBusyId]=useState<number|null>(null);
  async function load() {
    try { setError(''); setData(await adminFetch('/admin/organizations/pending')); }
    catch(e:any) { setError(e.message||'Učitavanje organizacija nije uspjelo.'); }
  }
  useEffect(()=>{load();},[]);
  async function act(id:number,action:'approve'|'reject') {
    let reason='';
    if(action==='reject') { reason=window.prompt('Unesite razlog odbijanja:')||''; if(!reason.trim()) return; }
    if(action==='approve'&&!window.confirm('Potvrditi verifikaciju ove organizacije?')) return;
    setBusyId(id);setError('');
    try {
      await adminFetch('/admin/organizations/'+id+'/'+action+(action==='reject'?'?reason='+encodeURIComponent(reason):''),{method:'POST'});
      await load();
    } catch(e:any) { setError(e.message||'Promjena verifikacije nije uspjela.'); }
    finally { setBusyId(null); }
  }
  return <div className="space-y-5">
    <div><p className="text-xs font-bold tracking-widest text-amber-300">VERIFIKACIJA</p><h1 className="mt-2 text-3xl font-black">Organizacije</h1><p className="mt-1 text-sm text-slate-400">Provjera podataka prije odobravanja organizatora.</p></div>
    {error&&<p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
    <div className="space-y-3">
      {data.map(o=><article key={o.id} className="rounded-2xl border border-white/10 bg-[#111c2e] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{o.name}</h2><p className="mt-1 text-xs text-slate-500">Organizacija #{o.id} · {o.org_type||'Tip nije naveden'} · {o.verification_status}</p></div><span className="rounded-full bg-amber-300/10 px-3 py-1 text-xs text-amber-200">{o.submitted_at?new Date(o.submitted_at).toLocaleString('bs-BA'):'Datum nije dostupan'}</span></div>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div><span className="text-xs text-slate-500">Kontakt osoba</span><p>{o.contact_person||'—'}</p></div>
          <div><span className="text-xs text-slate-500">E-mail</span><p className="break-all">{o.email||'—'}</p></div>
          <div><span className="text-xs text-slate-500">Telefon</span><p>{o.phone||'—'}</p></div>
          <div><span className="text-xs text-slate-500">Pravni oblik</span><p>{o.legal_form||'—'}</p></div>
          <div><span className="text-xs text-slate-500">Registracijski broj</span><p>{o.registration_number||'—'}</p></div>
          <div><span className="text-xs text-slate-500">PDV broj</span><p>{o.vat_number||'—'}</p></div>
          <div><span className="text-xs text-slate-500">Adresa</span><p>{[o.address,o.postal_code].filter(Boolean).join(', ')||'—'}</p></div>
          <div><span className="text-xs text-slate-500">Web-stranica</span><p className="break-all">{o.website||'—'}</p></div>
        </div>
        {o.description&&<p className="mt-4 whitespace-pre-wrap border-t border-white/10 pt-3 text-sm text-slate-300">{o.description}</p>}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          <button disabled={busyId===o.id} onClick={()=>act(o.id,'approve')} className="rounded-lg bg-emerald-400/10 px-4 py-2 text-xs text-emerald-200 disabled:opacity-40">{busyId===o.id?'Obrada…':'Odobri organizaciju'}</button>
          <button disabled={busyId===o.id} onClick={()=>act(o.id,'reject')} className="rounded-lg bg-rose-400/10 px-4 py-2 text-xs text-rose-200 disabled:opacity-40">Odbij uz razlog</button>
        </div>
      </article>)}
      {!data.length&&!error&&<p className="rounded-xl border border-white/10 p-5 text-sm text-slate-400">Nema organizacija koje čekaju verifikaciju.</p>}
    </div>
  </div>;
}
