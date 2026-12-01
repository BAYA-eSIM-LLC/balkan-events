'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-api';

type AdminUser = { id:number; email:string; full_name?:string|null; role:string; is_active:boolean; created_at?:string|null };
export default function UsersPage() {
  const [data,setData]=useState<{items:AdminUser[];total:number}>({items:[],total:0});
  const [q,setQ]=useState(''),[page,setPage]=useState(1),[busy,setBusy]=useState(false),[busyId,setBusyId]=useState<number|null>(null),[error,setError]=useState(''),[currentRole,setCurrentRole]=useState('');
  async function load(p=page,term=q) {
    setBusy(true);setError('');
    try { setData(await adminFetch('/admin/users?page='+p+'&page_size=25'+(term?'&q='+encodeURIComponent(term):''))); }
    catch(e:any) { setError(e.message||'Učitavanje korisnika nije uspjelo.'); }
    finally { setBusy(false); }
  }
  useEffect(()=>{load(1,'');adminFetch('/admin/me').then(d=>setCurrentRole(String(d.role||'').toLowerCase())).catch(()=>setCurrentRole(''));},[]);
  async function toggleActive(u:AdminUser) {
    const next=!u.is_active;
    if(!window.confirm((next?'Aktivirati':'Deaktivirati')+' korisnički račun '+u.email+'?')) return;
    setBusyId(u.id);setError('');
    try {
      await adminFetch('/admin/users/'+u.id+'/active?active='+String(next),{method:'PATCH'});
      await load(page,q);
    } catch(e:any) { setError(e.message||'Promjena statusa nije uspjela.'); }
    finally { setBusyId(null); }
  }
  async function changeRole(u:AdminUser,next:string) {
    if(next===u.role) return;
    if(!window.confirm('Promijeniti ulogu korisnika '+u.email+' u '+next+'?')) return;
    setBusyId(u.id);setError('');
    try {
      await adminFetch('/admin/users/'+u.id+'/role?new_role='+encodeURIComponent(next),{method:'PATCH'});
      await load(page,q);
    } catch(e:any) { setError(e.message||'Promjena uloge nije uspjela.'); }
    finally { setBusyId(null); }
  }
  return <div className="space-y-6">
    <div><p className="text-xs font-bold tracking-widest text-amber-300">UPRAVLJANJE</p><h1 className="mt-2 text-3xl font-black">Korisnici</h1><p className="mt-1 text-sm text-slate-400">Pretraga, statusi i pregled korisničkih računa.</p></div>
    <div className="flex flex-wrap gap-2">
      <input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load(1,q)} placeholder="Pretraži ime, email ili ID…" className="min-w-[220px] flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-amber-300/50"/>
      <button onClick={()=>{setPage(1);load(1,q)}} className="rounded-xl bg-amber-300 px-5 py-3 text-sm font-bold text-slate-950">Pretraži</button>
    </div>
    {error&&<p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111c2e]">
      <div className="flex justify-between border-b border-white/10 p-4 text-sm"><b>Ukupno: {data.total??0}</b><span className="text-slate-500">Stranica {page}</span></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-white/5 text-xs text-slate-400"><tr>{['ID','Korisnik','Uloga','Status','Registracija','Akcija'].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead>
        <tbody className="divide-y divide-white/5">{data.items?.map(u=><tr key={u.id}>
          <td className="px-4 py-4 text-slate-500">#{u.id}</td>
          <td className="px-4 py-4"><div className="font-semibold">{u.full_name||'—'}</div><div className="text-xs text-slate-500">{u.email}</div></td>
          <td className="px-4 py-4">{currentRole==='superadmin'?<select aria-label={'Uloga korisnika '+u.email} disabled={busyId===u.id} value={u.role} onChange={e=>changeRole(u,e.target.value)} className="rounded-lg border border-white/10 bg-[#111c2e] px-2 py-2 text-xs">{['user','organizer','admin','superadmin','event_moderator','organizer_reviewer','finance_admin','support_admin','security_admin'].map(r=><option key={r} value={r}>{r}</option>)}</select>:u.role}</td>
          <td className="px-4 py-4"><span className={u.is_active?'text-emerald-300':'text-rose-300'}>{u.is_active?'Aktivan':'Neaktivan'}</span></td>
          <td className="px-4 py-4 text-xs text-slate-400">{u.created_at?new Date(u.created_at).toLocaleDateString('bs-BA'):'—'}</td>
          <td className="px-4 py-4"><button disabled={busyId===u.id} onClick={()=>toggleActive(u)} className="rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-40">{busyId===u.id?'Čekaj…':u.is_active?'Deaktiviraj':'Aktiviraj'}</button></td>
        </tr>)}</tbody></table>
        {busy&&<p className="p-5 text-sm text-slate-400">Učitavanje…</p>}
        {!busy&&!data.items?.length&&<p className="p-5 text-sm text-slate-400">Nema pronađenih korisnika.</p>}
      </div>
      <div className="flex justify-end gap-2 border-t border-white/10 p-4">
        <button disabled={page<=1||busy} onClick={()=>{const p=page-1;setPage(p);load(p)}} className="rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-40">Prethodna</button>
        <button disabled={page*25>=data.total||busy} onClick={()=>{const p=page+1;setPage(p);load(p)}} className="rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-40">Sljedeća</button>
      </div>
    </div>
  </div>;
}
