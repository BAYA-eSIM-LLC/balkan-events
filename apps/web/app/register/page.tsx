'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [fullName,setFullName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [error,setError]=useState(''); const [loading,setLoading]=useState(false);
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const res=await fetch(`${process.env.NEXT_PUBLIC_API_URL||'/api'}/auth/register`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({full_name:fullName,email,password})});
      if(!res.ok){setError('Registracija nije uspjela. Provjeri podatke.');setLoading(false);return;}
      const data=await res.json(); localStorage.setItem('token',data.access_token); if(data.refresh_token)localStorage.setItem('refresh_token',data.refresh_token); window.location.href='/profile';
    } catch {setError('Greška pri registraciji. Pokušaj ponovo.');setLoading(false);}
  }
  return <div className="be-c be-c-auth-page"><div className="be-c-container">
    <header className="be-c-auth-header"><Link href="/" className="be-c-brand">Balkan Events</Link><Link href="/login" className="be-c-login">Prijava</Link></header>
    <section className="be-c-auth-card"><span className="be-c-eyebrow">BALKAN EVENTS</span><h1>Kreiraj račun</h1><p>Pridruži se i otkrij događaje širom regije.</p>
      <form onSubmit={submit}><label>Ime i prezime<input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Ime i prezime" required autoComplete="name"/></label><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email adresa" required autoComplete="email"/></label><label>Lozinka<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Lozinka" required autoComplete="new-password"/></label><button disabled={loading}>{loading?'Kreiranje...':'Registruj se'}</button></form>
      {error&&<p className="be-c-auth-error">{error}</p>}<p className="be-c-auth-switch">Već imaš račun? <Link href="/login">Prijavi se</Link></p>
    </section><nav className="be-c-bottom-nav" aria-label="Brza navigacija"><Link href="/">⌂<small>Početna</small></Link><Link href="/search">⌕<small>Pretraga</small></Link><Link href="/cities">◎<small>Gradovi</small></Link></nav>
  </div></div>;
}
