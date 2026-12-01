'use client';
import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-api';

type Ticket = {
  id: number; subject: string; body?: string; status: string;
  priority?: string; user_id?: number; assigned_to?: number | null;
  created_at?: string; updated_at?: string;
};

export default function SupportAdmin() {
  const [data, setData] = useState<Ticket[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);\n  const [assigneeIds, setAssigneeIds] = useState<Record<number,string>>({});

  async function load() {
    try {
      setError('');
      const result = await adminFetch('/admin/support/tickets?page=1&page_size=50');
      setData(result.items || []);
    } catch (e: any) { setError(e.message || 'Greška pri učitavanju zahtjeva.'); }
  }

  useEffect(() => { load(); }, []);

  async function status(id: number, next: 'IN_PROGRESS' | 'CLOSED') {
    setBusyId(id);
    try {
      await adminFetch('/admin/support/tickets/' + id + '/status?status=' + next, { method: 'POST' });
      await load();
    } catch (e: any) { setError(e.message || 'Promjena statusa nije uspjela.'); }
    finally { setBusyId(null); }
  }

  async function assign(id:number) {
    const value=Number(assigneeIds[id]);
    if(!Number.isInteger(value)||value<=0){setError('Unesite ispravan ID administratora.');return;}
    setBusyId(id);setError('');
    try {
      await adminFetch('/admin/support/tickets/'+id+'/assign?assignee_id='+value,{method:'POST'});
      await load();
    } catch(e:any) { setError(e.message||'Dodjela zahtjeva nije uspjela.'); }
    finally { setBusyId(null); }
  }

  return <div className="space-y-5">
    <div>
      <p className="text-xs font-bold tracking-widest text-amber-300">KORISNIČKA PODRŠKA</p>
      <h1 className="mt-2 text-3xl font-black">Support centar</h1>
      <p className="mt-1 text-sm text-slate-400">Pregled i obrada korisničkih zahtjeva.</p>
    </div>
    {error && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
    <div className="space-y-3">
      {data.map(t => <article key={t.id} className="rounded-2xl border border-white/10 bg-[#111c2e] p-4">
        <div className="flex flex-wrap justify-between gap-2">
          <b>{t.subject || 'Zahtjev #' + t.id}</b>
          <span className="text-xs text-amber-200">{t.status}</span>
        </div>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">{t.body || 'Tekst zahtjeva nije dostupan.'}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          <span>Korisnik #{t.user_id ?? '—'}</span>
          <span>Prioritet: {t.priority || 'NORMAL'}</span>
          <span>Dodijeljeno: {t.assigned_to ? '#' + t.assigned_to : 'Nije dodijeljeno'}</span>
          <span>{t.created_at ? new Date(t.created_at).toLocaleString('bs-BA') : 'Datum nije dostupan'}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button disabled={busyId === t.id || t.status === 'IN_PROGRESS' || t.status === 'CLOSED'} onClick={() => status(t.id, 'IN_PROGRESS')} className="rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-40">U obradi</button>
          <button disabled={busyId === t.id || t.status === 'CLOSED'} onClick={() => status(t.id, 'CLOSED')} className="rounded-lg bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200 disabled:opacity-40">Zatvori</button>
          <input value={assigneeIds[t.id]||''} onChange={e=>setAssigneeIds(v=>({...v,[t.id]:e.target.value}))} placeholder="ID administratora" inputMode="numeric" className="w-36 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs"/>
          <button disabled={busyId===t.id} onClick={()=>assign(t.id)} className="rounded-lg border border-amber-300/20 px-3 py-2 text-xs text-amber-200 disabled:opacity-40">Dodijeli</button>
        </div>
      </article>)}
      {!data.length && !error && <p className="rounded-xl border border-white/10 p-5 text-sm text-slate-400">Nema zahtjeva za podršku.</p>}
    </div>
  </div>;
}
