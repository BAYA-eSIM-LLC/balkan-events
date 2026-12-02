'use client';
import { useState } from 'react';
import { setTokens, logoutAdmin } from '@/lib/auth';

export default function AdminLoginPage() {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const api=process.env.NEXT_PUBLIC_API_URL || 'https://balkanevents.org/api';

  async function submit(e:React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response=await fetch(api+'/auth/login',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:email.trim().toLowerCase(),password})
      });
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(typeof data.detail==='string'?data.detail:'Prijava nije uspjela.');
      if(!data.access_token || !data.refresh_token) throw new Error('Server nije vratio valjane pristupne podatke.');
      setTokens(data.access_token,data.refresh_token);
      const me=await fetch(api+'/admin/me',{headers:{Authorization:'Bearer '+data.access_token}});
      if(!me.ok) {
        await logoutAdmin();
        throw new Error('Ovaj račun nema administratorske ovlasti.');
      }
      const requestedNext=new URLSearchParams(window.location.search).get('next');
      let destination='/admin';
      if(requestedNext) {
        try {
          const target=new URL(requestedNext,window.location.origin);
          if(target.origin===window.location.origin) {
            destination=target.pathname+target.search+target.hash;
          }
        } catch {
          // Ignore malformed or external redirect targets.
        }
      }
      window.location.assign(destination);
    } catch(err:any) {
      setError(err?.message || 'Greška pri prijavi.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="grid min-h-screen place-items-center bg-[#0b1220] p-4">
    <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#111c2e] p-7 shadow-2xl">
      <div><p className="text-xs font-bold tracking-[.25em] text-amber-300">BALKAN EVENTS</p><h1 className="mt-2 text-2xl font-black">Admin Control Center</h1><p className="mt-2 text-sm text-slate-400">Prijava za ovlaštene administratore.</p></div>
      <label className="block text-sm text-slate-300">Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1220] p-3 text-white"/></label>
      <label className="block text-sm text-slate-300">Lozinka<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1220] p-3 text-white"/></label>
      {error&&<p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-amber-300 p-3 font-bold text-slate-950 disabled:opacity-50">{busy?'Provjera…':'Prijavi se'}</button>
    </form>
  </main>;
}
