'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAccessToken } from '@/lib/auth';
import { LanguageSwitcher, T } from '@/lib/i18n';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function Login() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [code,setCode]=useState(''); const [mfaToken,setMfaToken]=useState<string|null>(null); const [err,setErr]=useState(''); const [loading,setLoading]=useState(false);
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
    e.preventDefault(); setErr(''); setLoading(true);
    try {
      const res=await fetch(`${API}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email.trim().toLowerCase(),password})});
      const data=await res.json().catch(()=>({}));
      if(!res.ok){
        if(res.status===401) setErr('Email ili lozinka nisu ispravni. Provjeri spremljenu lozinku.');
        else if(res.status===404) setErr('Prijavni API nije pronađen. Potrebna je provjera servera.');
        else setErr(typeof data.detail==='string' ? data.detail : 'Server trenutno ne može završiti prijavu. Pokušaj ponovo.');
        return;
      }
      if(!data.access_token){setErr('Server nije vratio pristupni token. Prijava nije završena.');return;}
      if(data.mfa_required&&data.mfa_token){setMfaToken(data.mfa_token);return;}
      finish(data.access_token,data.refresh_token);
    } catch { setErr('Ne mogu se povezati s prijavnim serverom. Provjeri internet i pokušaj ponovo.'); }
    finally { setLoading(false); }
  }
  async function confirm(e:React.FormEvent) {
    e.preventDefault(); setErr('');
    try { const res=await fetch(`${API}/auth/mfa/confirm`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mfa_token:mfaToken,code})});
      if(!res.ok){setErr('Kod nije ispravan ili je istekao.');return;} const data=await res.json(); finish(data.access_token,data.refresh_token);
    } catch { setErr('Greška pri potvrdi koda.'); }
  }
  return <div className="be-c be-c-auth-page"><div className="be-c-container">
    <header className="be-c-auth-header"><Link href="/" className="be-c-brand">Balkan Events</Link><LanguageSwitcher className="be-c-language" /><Link href="/register" className="be-c-login"><T k="register"/></Link></header>
    <section className="be-c-auth-card"><span className="be-c-eyebrow">BALKAN EVENTS</span><h1>{mfaToken?<T k="confirm"/>:<T k="login"/>}</h1><p>{mfaToken?<T k="mfaPrompt"/>:<T k="welcomeBack"/>}</p>
      {!mfaToken?<form onSubmit={submit}><label><T k="email"/><input type="email" required autoComplete="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label><T k="password"/><input type="password" required autoComplete="current-password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button type="submit" disabled={loading}>{loading?<T k="signInProgress"/>:<T k="signIn"/>}</button></form>
      :<form onSubmit={confirm}><label><T k="securityCode"/><input required inputMode="numeric" placeholder="Code" value={code} onChange={e=>setCode(e.target.value)}/></label><button type="submit"><T k="confirm"/></button></form>}
      {err&&<p className="be-c-auth-error">{err}</p>}<p className="be-c-auth-switch"><T k="noAccount"/> <Link href="/register"><T k="signUp"/></Link></p>
    </section>
    <nav className="be-c-bottom-nav" aria-label="Brza navigacija"><Link href="/">⌂<small><T k="home"/></small></Link><Link href="/search">⌕<small><T k="search"/></small></Link><Link href="/cities">◎<small>Gradovi</small></Link></nav>
  </div></div>;
}
