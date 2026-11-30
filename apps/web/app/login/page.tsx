'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAccessToken } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function Login() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [code,setCode]=useState(''); const [mfaToken,setMfaToken]=useState<string|null>(null); const [err,setErr]=useState('');
  useEffect(()=>{ if(getAccessToken()) window.location.href='/profile'; },[]);
  function roleFromToken(token:string):string|undefined { try { const payload=token.split('.')[1]; return JSON.parse(atob(payload.replace(/-/g,'+').replace(/_/g,'/'))).role; } catch { return undefined; } }
  function finish(token:string,refresh?:string) {
    localStorage.setItem('token',token); if(refresh)localStorage.setItem('refresh_token',refresh);
    const next=new URLSearchParams(window.location.search).get('next');
    if(next&&next.startsWith('/')) { window.location.href=next; return; }
    const role=(roleFromToken(token)||'').toUpperCase();
    window.location.href=role==='ADMIN'||role==='SUPERADMIN'?'/admin':'/profile';
  }
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setErr('');
    try { const res=await fetch(`${API}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
      if(!res.ok){setErr('Prijava nije uspjela. Provjeri podatke.');return;}
      const data=await res.json(); if(data.mfa_required&&data.mfa_token){setMfaToken(data.mfa_token);return;} finish(data.access_token,data.refresh_token);
    } catch { setErr('Greška pri povezivanju. Pokušaj ponovo.'); }
  }
  async function confirm(e:React.FormEvent) {
    e.preventDefault(); setErr('');
    try { const res=await fetch(`${API}/auth/mfa/confirm`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mfa_token:mfaToken,code})});
      if(!res.ok){setErr('Kod nije ispravan ili je istekao.');return;} const data=await res.json(); finish(data.access_token,data.refresh_token);
    } catch { setErr('Greška pri potvrdi koda.'); }
  }
  return <div className="be-c be-c-auth-page"><div className="be-c-container">
    <header className="be-c-auth-header"><Link href="/" className="be-c-brand">Balkan Events</Link><Link href="/register" className="be-c-login">Registracija</Link></header>
    <section className="be-c-auth-card"><span className="be-c-eyebrow">BALKAN EVENTS</span><h1>{mfaToken?'Potvrda prijave':'Prijava'}</h1><p>{mfaToken?'Unesi sigurnosni kod za nastavak.':'Dobro došao nazad. Prijavi se i nastavi prema svojim događajima.'}</p>
      {!mfaToken?<form onSubmit={submit}><label>Email<input type="email" required autoComplete="email" placeholder="Email adresa" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Lozinka<input type="password" required autoComplete="current-password" placeholder="Lozinka" value={password} onChange={e=>setPassword(e.target.value)}/></label><button type="submit">Prijavi se</button></form>
      :<form onSubmit={confirm}><label>Sigurnosni kod<input required inputMode="numeric" placeholder="Unesi kod" value={code} onChange={e=>setCode(e.target.value)}/></label><button type="submit">Potvrdi</button></form>}
      {err&&<p className="be-c-auth-error">{err}</p>}<p className="be-c-auth-switch">Nemaš račun? <Link href="/register">Registruj se</Link></p>
    </section>
    <nav className="be-c-bottom-nav" aria-label="Brza navigacija"><Link href="/">⌂<small>Početna</small></Link><Link href="/search">⌕<small>Pretraga</small></Link><Link href="/cities">◎<small>Gradovi</small></Link></nav>
  </div></div>;
}
