'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAccessToken, setTokens } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      window.location.href = '/profile';
    }
  }, []);

  function roleFromToken(token: string): string | undefined {
    try {
      const payload = token.split('.')[1];
      const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
      return json.role;
    } catch {
      return undefined;
    }
  }

  function finish(token: string, refresh?: string) {
    if (refresh) setTokens(token, refresh);
    else localStorage.setItem('token', token);
    const params = new URLSearchParams(window.location.search);
    const next = params.get('next');
    if (next && next.startsWith('/')) {
      window.location.href = next;
      return;
    }
    const role = roleFromToken(token);
    const r = (role || '').toUpperCase();
    if (r === 'ADMIN' || r === 'SUPERADMIN') {
      window.location.href = '/admin';
      return;
    }
    window.location.href = '/profile';
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) { const d = await res.json().catch(() => ({})); setErr(d.detail || 'Prijava nije uspjela. Provjeri podatke.'); return; }
    const data = await res.json();
    if (data.mfa_required && data.mfa_token) {
      setMfaToken(data.mfa_token);
      return;
    }
    finish(data.access_token, data.refresh_token);
    } catch { setErr('Trenutno nije moguće povezati se sa serverom. Pokušaj ponovo.'); }
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    try {
    const res = await fetch(`${API}/auth/mfa/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mfa_token: mfaToken, code }),
    });
    if (!res.ok) { setErr('Kod nije ispravan ili je istekao.'); return; }
    const data = await res.json();
    finish(data.access_token, data.refresh_token);
    } catch { setErr('Trenutno nije moguće povezati se sa serverom. Pokušaj ponovo.'); }
  }

  return (
    <div className="min-h-screen bg-[#f2ebe4] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-8">
          <Link href="/" aria-label="BALKAN EVENTS početna" className="be-site-brand">
            <span className="be-site-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
            <span className="be-site-brand-name"><b>BALKAN</b><strong>EVENTS</strong></span>
          </Link>
          {process.env.NEXT_PUBLIC_ENV === "test" && <span className="text-[10px] font-bold bg-amber-400 text-black px-1.5 py-0.5 rounded">TEST</span>}
        </div>
        <h1 className="text-2xl font-display font-extrabold text-[#0d0b1f]">{mfaToken ? 'MFA potvrda' : 'Prijava'}</h1>
        <p className="text-gray-500 text-sm mt-1">{mfaToken ? 'Unesi TOTP ili recovery kod' : 'Dobrodošao nazad'}</p>
        {!mfaToken ? (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <input type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#e98e4f] outline-none" />
            <input type="password" required placeholder="Lozinka" value={password} onChange={e => setPassword(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#e98e4f] outline-none" />
            {err && <p className="text-red-500 text-sm">{err}</p>}
            <button type="submit" className="w-full bg-[#e98e4f] hover:bg-[#df8042] text-white py-3 rounded-xl font-medium transition">Prijavi se</button>
          </form>
        ) : (
          <form onSubmit={confirm} className="mt-6 space-y-4">
            <input required placeholder="Kod" value={code} onChange={e => setCode(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#e98e4f] outline-none" />
            {err && <p className="text-red-500 text-sm">{err}</p>}
            <button type="submit" className="w-full bg-[#e98e4f] hover:bg-[#df8042] text-[#191923] py-3 rounded-xl font-medium transition">Potvrdi</button>
          </form>
        )}
        <p className="text-center text-sm text-gray-500 mt-6">
          Nemaš račun? <Link href="/register" className="text-[#a45c34] font-medium">Registruj se</Link>
        </p>
      </div>
    </div>
  );
}
