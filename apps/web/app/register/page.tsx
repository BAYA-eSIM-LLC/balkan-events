'use client';
import { useState } from 'react';
import Link from 'next/link';
import { LanguageSwitcher, T } from '@/lib/i18n';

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
    <section className="be-c-auth-card"><span className="be-c-eyebrow">BALKAN EVENTS</span><h1><T k="createAccount"/></h1><p><T k="joinDiscover"/></p>
      <form onSubmit={submit}><label><T k="fullName"/><input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Full name" required autoComplete="name"/></label><label><T k="email"/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required autoComplete="email"/></label><label><T k="password"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" required autoComplete="new-password"/></label><button disabled={loading}>{loading?<T k="createProgress"/>:<T k="signUp"/>}</button></form>
      {error&&<p className="be-c-auth-error">{error}</p>}<p className="be-c-auth-switch"><T k="haveAccount"/> <Link href="/login"><T k="signIn"/></Link></p>
    </section>
  </div></div>;
}
