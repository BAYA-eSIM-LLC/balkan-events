'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-api';

type AuditEntry = { id:number; user_id?:number|null; action:string; entity_type?:string|null; entity_id?:number|null; details?:Record<string,unknown>|null; created_at?:string|null };
export default function AuditPage() {
  const [data,setData]=useState<AuditEntry[]>([]);
  const [total,setTotal]=useState(0);
  const [page,setPage]=useState(1);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function load(nextPage=page) {
    setBusy(true);setError('');
    try {
      const result=await adminFetch('/admin/audit?page='+nextPage+'&page_size=25');
      setData(result.items||[]);setTotal(result.total||0);
    } catch(e:any) { setError(e.message||'Audit evidencija nije dostupna.'); }
    finally { setBusy(false); }
  }
  useEffect(()=>{load(1);},[]);
  return <div className="space-y-5">
    <div><p className="text-xs font-bold tracking-widest text-amber-300">SIGURNOST</p><h1 className="mt-2 text-3xl font-black">Audit log</h1><p className="mt-1 text-sm text-slate-400">Evidencija administratorskih aktivnosti i promjena na platformi.</p></div>
    {error&&<p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#111c2e]">
      <div className="flex justify-between border-b border-white/10 p-4 text-sm"><b>Ukupno zapisa: {total}</b><span className="text-slate-500">Stranica {page}</span></div>
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-white/5 text-xs text-slate-400"><tr>{['Vrijeme','Administrator','Akcija','Tip zapisa','ID zapisa','Detalji'].map(x=><th key={x} className="p-4">{x}</th>)}</tr></thead>
        <tbody className="divide-y divide-white/5">{data.map(a=><tr key={a.id}>
          <td className="p-4 text-xs text-slate-400">{a.created_at?new Date(a.created_at).toLocaleString('bs-BA'):'—'}</td>
          <td className="p-4 text-slate-400">{a.user_id??'—'}</td>
          <td className="p-4 font-semibold">{a.action}</td>
          <td className="p-4 text-slate-400">{a.entity_type||'—'}</td>
          <td className="p-4 text-slate-500">{a.entity_id??'—'}</td>
          <td className="max-w-[280px] p-4 text-xs text-slate-400"><pre className="whitespace-pre-wrap break-words font-sans">{a.details?JSON.stringify(a.details):'—'}</pre></td>
        </tr>)}</tbody>
      </table>
      {busy&&<p className="p-5 text-sm text-slate-400">Učitavanje evidencije…</p>}
      {!busy&&!data.length&&!error&&<p className="p-5 text-sm text-slate-400">Nema dostupnih zapisa.</p>}
      <div className="flex justify-end gap-2 border-t border-white/10 p-4">
        <button disabled={page<=1||busy} onClick={()=>{const p=page-1;setPage(p);load(p)}} className="rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-40">Prethodna</button>
        <button disabled={page*25>=total||busy} onClick={()=>{const p=page+1;setPage(p);load(p)}} className="rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-40">Sljedeća</button>
      </div>
    </div>
  </div>;
}
