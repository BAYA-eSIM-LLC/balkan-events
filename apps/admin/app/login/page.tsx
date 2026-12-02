'use client';
import { useState } from 'react';
import { logoutAdmin } from '@/lib/auth';

export default function AdminLoginPage() {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [code,setCode]=useState('');
  const [recoveryCode,setRecoveryCode]=useState('');
  const [useRecovery,setUseRecovery]=useState(false);
  const [recoveryCodes,setRecoveryCodes]=useState<string[]>([]);
  const [enrollmentCompleted,setEnrollmentCompleted]=useState(false);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [enrollment,setEnrollment]=useState<{secret:string;uri:string}|null>(null);
  const [enrollmentMode,setEnrollmentMode]=useState(false);

  async function startEnrollment() {
    setBusy(true); setError('');
    try {
      const response=await fetch('/api/admin/auth/enroll/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email.trim().toLowerCase(),password})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(typeof data.detail==='string'?data.detail:'Nije moguće pokrenuti MFA aktivaciju.');
      setEnrollment({secret:data.secret,uri:data.otpauth_uri});
      setEnrollmentMode(true);
    } catch(err:any) { setError(err?.message || 'Greška pri aktivaciji MFA.'); }
    finally { setBusy(false); }
  }

  async function verifyEnrollment() {
    setBusy(true); setError('');
    try {
      const response=await fetch('/api/admin/auth/enroll/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email.trim().toLowerCase(),password,code})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(typeof data.detail==='string'?data.detail:'MFA potvrda nije uspjela.');
      setEnrollmentMode(false); setEnrollment(null); setCode('');
      setRecoveryCodes(Array.isArray(data.recovery_codes)?data.recovery_codes:[]);
      setEnrollmentCompleted(true);
      setError('');
    } catch(err:any) { setError(err?.message || 'Greška pri potvrdi MFA.'); }
    finally { setBusy(false); }
  }

  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const response=await fetch('/api/admin/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email.trim().toLowerCase(),password,...(useRecovery?{recovery_code:recoveryCode}:{code})})});
      const data=await response.json().catch(()=>({}));
      if(response.status===403 && data.detail==='Admin MFA enrollment is required') {
        setEnrollmentMode(true);
        setError('Ovaj administratorski račun još nema aktiviran MFA. Pokrenite aktivaciju.');
        return;
      }
      if(!response.ok) throw new Error(typeof data.detail==='string'?data.detail:'Prijava nije uspjela.');
      if(data.authenticated !== true) throw new Error('Server nije potvrdio administratorsku sesiju.');
      const me=await fetch('/api/admin/admin/me',{credentials:'same-origin',cache:'no-store'});
      if(!me.ok) { await logoutAdmin(); throw new Error('Ovaj račun nema administratorske ovlasti.'); }
      const requestedNext=new URLSearchParams(window.location.search).get('next');
      let destination='/admin';
      if(requestedNext) {
        try {
          const target=new URL(requestedNext,window.location.origin);
          if(target.origin===window.location.origin) destination=target.pathname+target.search+target.hash;
        } catch { /* Ignore malformed or external redirect targets. */ }
      }
      window.location.assign(destination);
    } catch(err:any) { setError(err?.message || 'Greška pri prijavi.'); }
    finally { setBusy(false); }
  }

  return <main className="grid min-h-screen place-items-center bg-[#0b1220] p-4">
    <form onSubmit={enrollmentMode ? (e)=>{e.preventDefault(); enrollment ? verifyEnrollment() : startEnrollment();} : submit} className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-[#111c2e] p-7 shadow-2xl">
      <div><p className="text-xs font-bold tracking-[.25em] text-amber-300">BALKAN EVENTS</p><h1 className="mt-2 text-2xl font-black">Admin Control Center</h1><p className="mt-2 text-sm text-slate-400">Sigurna prijava za ovlaštene administratore.</p></div>
      <label className="block text-sm text-slate-300">Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1220] p-3 text-white"/></label>
      <label className="block text-sm text-slate-300">Lozinka<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1220] p-3 text-white"/></label>
      {enrollmentMode && !enrollment && <div className="rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-amber-100">Za prvi pristup potrebno je aktivirati MFA. Pripremite aplikaciju za autentifikaciju.</div>}
      {enrollmentCompleted && <p role="status" className="rounded-xl border border-sky-300/30 bg-sky-300/10 p-3 text-sm text-sky-100">MFA je aktiviran. Kod koji ste upravo potvrdili već je iskorišten; pri prijavi pričekajte sljedeći novi šestocifreni kod iz aplikacije.</p>}
      {recoveryCodes.length>0 && <div className="space-y-2 rounded-xl border border-emerald-300/30 bg-emerald-300/10 p-3 text-sm text-emerald-100"><p className="font-semibold">Rezervni kodovi za oporavak — prikazani samo jednom</p><p>Sačuvajte ih na sigurnom mjestu izvan ovog uređaja. Svaki kod se može iskoristiti samo jednom.</p><div className="grid grid-cols-2 gap-2">{recoveryCodes.map(item=><code key={item} className="rounded bg-black/30 p-2 text-center">{item}</code>)}</div><button type="button" onClick={()=>setRecoveryCodes([])} className="text-xs underline">Sačuvao/la sam kodove</button></div>}
      {enrollment && <div className="space-y-2 rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-amber-100"><p className="font-semibold">Dodajte ovaj ključ u aplikaciju za autentifikaciju:</p><code className="block break-all rounded bg-black/30 p-2">{enrollment.secret}</code><a className="underline" href={enrollment.uri}>Otvori MFA URI</a><p>Sačuvajte ključ na sigurnom mjestu. Zatim unesite šestocifreni kod.</p></div>}
      {(enrollment || (!enrollmentMode && !useRecovery)) && <label className="block text-sm text-slate-300">Jednokratni kod<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1220] p-3 text-white tracking-[.4em]"/></label>}
      {!enrollmentMode && useRecovery && <label className="block text-sm text-slate-300">Rezervni kod<input autoComplete="off" value={recoveryCode} onChange={e=>setRecoveryCode(e.target.value.toUpperCase().replace(/[^A-F0-9]/g,'').slice(0,32).replace(/(.{4})(?=.)/g,'$1-'))} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1220] p-3 text-white tracking-widest"/></label>}
      {!enrollmentMode && <button type="button" onClick={()=>setUseRecovery(!useRecovery)} className="text-xs text-amber-200 underline">{useRecovery?'Koristi aplikaciju za autentifikaciju':'Nemam telefon — koristi rezervni kod'}</button>}
      {error&&<p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
      {enrollmentMode && !enrollment ? <button type="button" disabled={busy || !email || !password} onClick={startEnrollment} className="w-full rounded-xl bg-amber-300 p-3 font-bold text-slate-950 disabled:opacity-50">{busy?'Priprema…':'Aktiviraj MFA'}</button> : <button disabled={busy || recoveryCodes.length>0} className="w-full rounded-xl bg-amber-300 p-3 font-bold text-slate-950 disabled:opacity-50">{busy?'Provjera…':recoveryCodes.length>0?'Prvo sačuvajte rezervne kodove':enrollmentMode?'Potvrdi MFA':'Prijavi se'}</button>}
    </form>
  </main>;
}
