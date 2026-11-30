'use client';

import { useEffect, useState } from 'react';
import { getAdminAccessToken, setAdminTokens } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

function tokenRole(token: string): string {
  try {
    const payload = token.split('.')[1];
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    return String(JSON.parse(atob(normalized)).role || '').toLowerCase();
  } catch {
    return '';
  }
}

function safeAdminDestination(): string {
  const next = new URLSearchParams(window.location.search).get('next') || '/admin';
  return next.startsWith('/admin') && !next.startsWith('//') && !next.includes('\\\\') ? next : '/admin';
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getAdminAccessToken()) window.location.replace('/admin');
  }, []);

  function finish(data: { access_token: string; refresh_token?: string }) {
    const role = tokenRole(data.access_token);
    if (!['admin', 'superadmin', 'super_admin'].includes(role)) {
      setError('Ovaj račun nema administratorske ovlasti. Koristi korisničku prijavu.');
      return;
    }
    setAdminTokens(data.access_token, data.refresh_token);
    window.location.replace(safeAdminDestination());
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.detail || 'Prijava nije uspjela. Provjeri administratorske podatke.');
        return;
      }
      if (data.mfa_required && data.mfa_token) {
        setMfaToken(data.mfa_token);
        return;
      }
      finish(data);
    } catch {
      setError('Server trenutno nije dostupan. Pokušaj ponovo.');
    } finally {
      setLoading(false);
    }
  }

  async function confirmMfa(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API}/auth/mfa/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mfa_token: mfaToken, code }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.detail || 'MFA kod nije ispravan ili je istekao.');
        return;
      }
      finish(data);
    } catch {
      setError('Server trenutno nije dostupan. Pokušaj ponovo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07071a] text-white flex items-center justify-center px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-[#101027] p-7 sm:p-9 shadow-2xl">
        <div className="flex items-center gap-3 mb-8">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#6d3df5] to-[#d4af77] text-sm font-black">BE</span>
          <div>
            <p className="text-xs font-bold tracking-[.18em]">BALKAN EVENTS</p>
            <p className="mt-1 text-[10px] font-bold tracking-[.2em] text-[#d4af77]">ODVOJENI ADMIN PORTAL</p>
          </div>
        </div>
        <p className="text-[11px] uppercase tracking-[.2em] text-[#d4af77]">{mfaToken ? 'Sigurnosna provjera' : 'Administratorski pristup'}</p>
        <h1 className="mt-2 text-3xl font-bold">{mfaToken ? 'MFA potvrda' : 'Admin prijava'}</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Ovaj portal koristi zasebnu administratorsku sesiju. Ne prijavljuje te na korisnički račun.</p>

        {!mfaToken ? (
          <form onSubmit={submit} className="mt-7 space-y-4">
            <label className="block text-sm text-zinc-300">Administratorski email
              <input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#08081b] px-4 py-3 text-white outline-none focus:border-[#d4af77]" />
            </label>
            <label className="block text-sm text-zinc-300">Lozinka
              <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#08081b] px-4 py-3 text-white outline-none focus:border-[#d4af77]" />
            </label>
            {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
            <button disabled={loading} className="w-full rounded-xl bg-[#d4af77] px-5 py-3.5 font-bold text-[#171321] transition hover:bg-[#e5c18b] disabled:opacity-60">{loading ? 'Provjera...' : 'Prijavi se u Admin'}</button>
          </form>
        ) : (
          <form onSubmit={confirmMfa} className="mt-7 space-y-4">
            <label className="block text-sm text-zinc-300">TOTP ili recovery kod
              <input required autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#08081b] px-4 py-3 text-white outline-none focus:border-[#d4af77]" />
            </label>
            {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
            <button disabled={loading} className="w-full rounded-xl bg-[#d4af77] px-5 py-3.5 font-bold text-[#171321] disabled:opacity-60">{loading ? 'Provjera...' : 'Potvrdi pristup'}</button>
          </form>
        )}
        <a href="https://balkanevents.org/" className="mt-7 inline-flex text-sm font-semibold text-zinc-400 hover:text-white">← Nazad na javni web</a>
      </section>
    </main>
  );
}
